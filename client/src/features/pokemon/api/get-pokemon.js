// Action: one Pokémon (+ species / evolution / weaknesses for detail).
import { getJSON } from '../../../shared/api/get-json.js'
import { createLogger } from '../../../app/development/index.js'
import { findLocal } from './local.js'
import { isSafeName, parseKey } from './parse-key.js'
import {
  attachVarietyForms,
  englishFlavor,
  parseCapture,
  parseGender,
  parsePokemon,
  parseWeaknesses,
  walkEvolution,
} from './parse.js'
import { pokeUrl, pokemonDetailUrl, speciesDetailUrl, spriteForSpeciesUrl, typeUrl } from './safe.js'

const log = createLogger('get', { core: true })

function throwIfAborted(signal) {
  if (!signal?.aborted) return
  const reason = signal.reason
  const message = reason instanceof Error && reason.message ? reason.message : 'Request aborted'
  const err = new Error(message)
  err.name = 'AbortError'
  throw err
}

function stageFromPokemon(base) {
  return {
    name: base.name,
    sprite: base.sprite,
    id: base.id,
    minLevel: null,
    item: null,
    evolvesFrom: null,
    forms: [],
  }
}

async function loadWeaknesses(types, signal) {
  const safeTypes = types.filter((typeName) => isSafeName(typeName))
  log.log('weaknesses:start', { types: safeTypes })
  if (!safeTypes.length) return []
  throwIfAborted(signal)
  const settled = await Promise.allSettled(
    safeTypes.map((typeName) => getJSON(typeUrl(typeName), { signal })),
  )
  if (signal?.aborted) throwIfAborted(signal)
  const payloads = []
  for (const item of settled) {
    if (item.status === 'fulfilled') payloads.push(item.value)
    else log.warn('weaknesses:type-fail', item.reason?.message || item.reason)
  }
  const weaknesses = parseWeaknesses(payloads)
  log.log('weaknesses:ok', weaknesses)
  return weaknesses
}

/**
 * Attach Mega/alternate forms for each stage (species.varieties).
 * Reuses species already loaded for the current Pokémon when possible.
 */
async function enrichEvolutionsWithForms(evolutions, currentSpecies, currentSpeciesId, signal) {
  let result = evolutions.map((stage) => ({ ...stage, forms: [...(stage.forms || [])] }))
  const seen = new Set()

  for (const evo of evolutions) {
    throwIfAborted(signal)
    if (!evo?.id || seen.has(evo.id)) continue
    seen.add(evo.id)

    let species = currentSpeciesId === evo.id ? currentSpecies : null
    if (!species) {
      log.log('evolution:species', { id: evo.id, name: evo.name })
      try {
        throwIfAborted(signal)
        species = await getJSON(speciesDetailUrl(evo.id), { signal })
      } catch (err) {
        if (signal?.aborted) throw err
        log.warn('evolution:species-fail', { id: evo.id, message: err?.message })
        continue
      }
    }
    const before = new Set(result.flatMap((stage) => stage.forms.map((form) => form.name)))
    result = attachVarietyForms(result, species?.varieties)
    const added = result
      .flatMap((stage) => stage.forms.map((form) => form.name))
      .filter((name) => !before.has(name))
    if (added.length) log.log('evolution:forms', { base: evo.name, added })
  }
  return result
}

export async function getPokemon(key, { signal } = {}) {
  const pathKey = parseKey(key)
  const saved = findLocal(pathKey)
  if (saved) {
    log.log('get:local', { id: saved.id, name: saved.name, from: 'local' })
    return saved
  }
  log.log('get:start', { key: pathKey })

  try {
    const raw = await getJSON(pokemonDetailUrl(pathKey), { signal })
    const base = parsePokemon(raw)
    log.log('get:pokemon', { id: base.id, name: base.name, types: base.types })

    let description = ''
    let captureRate = null
    let catchPercent = null
    let gender = { genderless: true, male: null, female: null }
    let evolutions = [stageFromPokemon(base)]
    let currentSpecies = null
    let currentSpeciesId = null

    if (base.speciesUrl) {
      log.log('get:species', base.speciesUrl)
      throwIfAborted(signal)
      try {
        currentSpecies = await getJSON(base.speciesUrl, { signal })
      } catch (err) {
        if (signal?.aborted) throw err
        log.warn('get:species-fail', { message: err?.message })
        currentSpecies = null
      }
    }

    if (currentSpecies) {
      const idMatch = String(base.speciesUrl).match(/\/pokemon-species\/(\d+)\/?$/)
      currentSpeciesId = idMatch ? Number(idMatch[1]) : null
      description = englishFlavor(currentSpecies.flavor_text_entries)
      const capture = parseCapture(currentSpecies.capture_rate)
      captureRate = capture.captureRate
      catchPercent = capture.catchPercent
      gender = parseGender(currentSpecies.gender_rate)

      const chainUrl = pokeUrl(currentSpecies.evolution_chain?.url)
      if (chainUrl) {
        log.log('get:evolution-chain', chainUrl)
        throwIfAborted(signal)
        try {
          const chain = await getJSON(chainUrl, { signal })
          const walked = walkEvolution(chain?.chain)
          if (walked.length) evolutions = walked
          log.log(
            'get:evolution-line',
            evolutions.map((e) => e.name),
          )
        } catch (err) {
          if (signal?.aborted) throw err
          log.warn('get:chain-fail', { message: err?.message })
        }
      }

      // Chain missing or failed: anchor forms to the species, not to a mega name.
      const speciesName = currentSpecies.name
      const stillBaseOnly =
        evolutions.length === 1 && evolutions[0].name === base.name && evolutions[0].evolvesFrom == null
      if (
        stillBaseOnly &&
        typeof speciesName === 'string' &&
        speciesName &&
        speciesName !== base.name
      ) {
        evolutions = [
          {
            name: speciesName,
            sprite: spriteForSpeciesUrl(base.speciesUrl) || base.sprite,
            id: currentSpeciesId ?? base.id,
            minLevel: null,
            item: null,
            evolvesFrom: null,
            forms: [],
          },
        ]
      }

      evolutions = attachVarietyForms(evolutions, currentSpecies.varieties)
      evolutions = await enrichEvolutionsWithForms(
        evolutions,
        currentSpecies,
        currentSpeciesId,
        signal,
      )
      log.log(
        'get:evolutions',
        evolutions.map((e) =>
          e.forms?.length ? `${e.name}+${e.forms.map((f) => f.name).join(',')}` : e.name,
        ),
      )
    }

    const weaknesses = base.types.length ? await loadWeaknesses(base.types, signal) : []

    log.log('get:ok', { name: base.name, id: base.id, evolutions: evolutions.length, from: 'online' })
    return {
      ...base,
      description,
      captureRate,
      catchPercent,
      gender,
      evolutions,
      weaknesses,
    }
  } catch (err) {
    if (err?.name !== 'AbortError') log.error('get:fail', { key: pathKey, message: err?.message })
    throw err
  }
}
