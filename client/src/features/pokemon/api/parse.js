// Parse / normalise PokeAPI JSON into UI-safe shapes.
import { STAT_ORDER } from './config.js'
import { isSafeName } from './parse-key.js'
import { httpsSprite, pokeUrl, spriteForSpeciesUrl, spriteForPokemonUrl, pokemonIdFromUrl } from './safe.js'

const MAX_EVO_DEPTH = 20

function nonNegative(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
}

function pageCount(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

export function parsePage({ limit, offset, maxLimit }) {
  const lim = Number(limit)
  const off = Number(offset)
  if (!Number.isInteger(lim) || lim < 1 || lim > maxLimit) {
    throw new Error(`limit must be an integer from 1 to ${maxLimit}`)
  }
  if (!Number.isInteger(off) || off < 0) {
    throw new Error('offset must be a non-negative integer')
  }
  return { limit: lim, offset: off }
}

export function parseList(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.results)) {
    throw new Error('Unexpected list response from API')
  }
  return {
    count: pageCount(data.count),
    next: pokeUrl(data.next),
    previous: pokeUrl(data.previous),
    results: data.results
      .filter((r) => r && isSafeName(r.name))
      .map((r) => ({
        id: pokemonIdFromUrl(r.url),
        name: r.name,
        url: pokeUrl(r.url) ?? '',
      })),
  }
}

function statRows(byName) {
  const rows = STAT_ORDER.map((meta) => ({
    key: meta.key,
    label: meta.label,
    color: meta.color,
    value: byName.has(meta.key) ? byName.get(meta.key) : null,
  }))
  const total = rows.reduce((sum, r) => sum + (typeof r.value === 'number' ? r.value : 0), 0)
  return { rows, total }
}

function parseStats(stats) {
  const byName = new Map()
  if (Array.isArray(stats)) {
    for (const row of stats) {
      const name = row?.stat?.name
      const value = row?.base_stat
      if (typeof name === 'string' && typeof value === 'number' && Number.isFinite(value)) {
        byName.set(name, value)
      }
    }
  }
  return statRows(byName)
}

/** Same six stats as the API, with no values. Used by a locally created Pokémon. */
export function blankStats() {
  return statRows(new Map())
}

export function parsePokemon(data) {
  if (!data || typeof data !== 'object') throw new Error('Unexpected Pokémon response from API')
  if (!Number.isInteger(data.id) || data.id < 1 || typeof data.name !== 'string' || !data.name) {
    throw new Error('Incomplete Pokémon response from API')
  }
  const types = Array.isArray(data.types)
    ? data.types
        .map((t) => t?.type?.name)
        .filter((n) => typeof n === 'string' && n)
    : []
  const { rows: stats, total: statsTotal } = parseStats(data.stats)

  return {
    id: data.id,
    name: data.name,
    height: nonNegative(data.height),
    weight: nonNegative(data.weight),
    types,
    sprite: httpsSprite(data.sprites?.front_default),
    spriteShiny: httpsSprite(data.sprites?.front_shiny),
    stats,
    statsTotal,
    speciesUrl: pokeUrl(data.species?.url),
  }
}

export function englishFlavor(entries) {
  if (!Array.isArray(entries)) return ''
  const en = entries.filter((e) => e?.language?.name === 'en' && typeof e.flavor_text === 'string')
  if (!en.length) return ''
  return en[en.length - 1].flavor_text.replace(/\f/g, ' ').replace(/\s+/g, ' ').trim()
}

export function parseGender(rate) {
  if (!Number.isInteger(rate) || rate < 0 || rate > 8) {
    return { genderless: true, male: null, female: null }
  }
  const female = Math.round((rate / 8) * 1000) / 10
  const male = Math.round((100 - female) * 10) / 10
  return { genderless: false, male, female }
}

export function parseCapture(rate) {
  if (!Number.isInteger(rate) || rate < 0 || rate > 255) {
    return { captureRate: null, catchPercent: null }
  }
  return {
    captureRate: rate,
    catchPercent: Math.round((rate / 255) * 1000) / 10,
  }
}

/**
 * Combine type damage relations. A weakness is any type whose product is above 1
 * after immunities (×0) and resistances (×0.5) are applied.
 */
export function parseWeaknesses(typePayloads) {
  const mult = new Map()
  const apply = (list, factor) => {
    if (!Array.isArray(list)) return
    for (const t of list) {
      if (typeof t?.name !== 'string' || !t.name) continue
      mult.set(t.name, (mult.get(t.name) ?? 1) * factor)
    }
  }
  for (const data of typePayloads) {
    const rel = data?.damage_relations
    if (!rel) continue
    apply(rel.double_damage_from, 2)
    apply(rel.half_damage_from, 0.5)
    apply(rel.no_damage_from, 0)
  }
  return [...mult.entries()]
    .filter(([, factor]) => factor > 1)
    .map(([name]) => name)
    .sort()
}

function evolutionMethod(details) {
  const list = Array.isArray(details) ? details : []
  let minLevel = null
  for (const row of list) {
    if (typeof row?.min_level === 'number' && Number.isFinite(row.min_level)) {
      minLevel = row.min_level
      break
    }
  }
  if (minLevel != null) return { minLevel, item: null }
  for (const row of list) {
    const name = row?.item?.name || row?.held_item?.name
    if (typeof name === 'string' && name) return { minLevel: null, item: name }
  }
  return { minLevel: null, item: null }
}

export function walkEvolution(node, into = [], seen = new Set(), depth = 0, parentName = null) {
  if (!node?.species?.name || depth >= MAX_EVO_DEPTH) return into
  const name = node.species.name
  if (seen.has(name)) return into
  seen.add(name)
  const { minLevel, item } = evolutionMethod(node.evolution_details)
  const idMatch = String(node.species.url || '').match(/\/pokemon-species\/(\d+)\/?$/)
  into.push({
    name,
    sprite: spriteForSpeciesUrl(node.species.url),
    minLevel,
    item,
    id: idMatch ? Number(idMatch[1]) : null,
    evolvesFrom: parentName,
    forms: [],
  })
  const children = Array.isArray(node.evolves_to) ? node.evolves_to : []
  for (const child of children) walkEvolution(child, into, seen, depth + 1, name)
  return into
}

/**
 * Mega / alternate forms live on species.varieties (not the evolution chain).
 * Example: baxcalibur → baxcalibur-mega
 */
export function parseVarieties(varieties) {
  if (!Array.isArray(varieties)) return []
  const forms = []
  for (const row of varieties) {
    if (!row || row.is_default) continue
    const name = row.pokemon?.name
    if (typeof name !== 'string' || !name) continue
    const id = pokemonIdFromUrl(row.pokemon.url)
    forms.push({
      name,
      sprite: spriteForPokemonUrl(row.pokemon.url),
      id,
      form: name.includes('-mega') ? 'mega' : 'form',
    })
  }
  return forms
}

/** Attach each variety once to the longest matching evolution stage. */
export function attachVarietyForms(stages, varieties) {
  const forms = parseVarieties(varieties)
  if (!forms.length) return stages
  const next = stages.map((stage) => ({ ...stage, forms: [...(stage.forms || [])] }))
  for (const form of forms) {
    let best = -1
    let bestLen = -1
    for (let i = 0; i < next.length; i++) {
      const stageName = next[i].name
      const matches = form.name === stageName || form.name.startsWith(`${stageName}-`)
      if (matches && stageName.length > bestLen) {
        best = i
        bestLen = stageName.length
      }
    }
    if (best < 0) continue
    // The stage link already is this Pokémon. A shorter prefix must not claim it.
    if (form.name === next[best].name) continue
    if (next[best].forms.some((row) => row.name === form.name)) continue
    next[best].forms.push(form)
  }
  return next
}
