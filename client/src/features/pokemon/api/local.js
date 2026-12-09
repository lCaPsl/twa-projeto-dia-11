// In-memory Pokémon created by the form. One array: list and get both read it.
// Lost on reload. M2 replaces this with POST to the group API.
import { heightFromMeters, weightFromKg } from './format.js'
import { blankStats } from './parse.js'
import { isSafeName, parseKey } from './parse-key.js'

const local = []

export function findLocal(key) {
  const id = Number(key)
  if (!Number.isSafeInteger(id)) return null
  return local.find((pokemon) => pokemon.id === id) ?? null
}

export function localSummaries() {
  return local.map((pokemon) => ({ id: pokemon.id, name: pokemon.name, local: true }))
}

/**
 * @param {{ name: string, height?: number, weight?: number, type?: string, description?: string }} draft
 * @returns {number} id
 */
export function createPokemon(draft) {
  const name = parseKey(draft?.name)
  const type = String(draft?.type ?? '').trim().toLowerCase()
  const types = type && isSafeName(type) && !/^\d+$/.test(type) ? [type] : []
  const { rows, total } = blankStats()
  const id = Date.now()
  const record = {
    id,
    local: true,
    name,
    height: heightFromMeters(draft?.height),
    weight: weightFromKg(draft?.weight),
    types,
    sprite: null,
    spriteShiny: null,
    stats: rows,
    statsTotal: total,
    description: String(draft?.description ?? '').replace(/\s+/g, ' ').trim(),
    captureRate: null,
    catchPercent: null,
    gender: { genderless: true, male: null, female: null },
    evolutions: [
      {
        name,
        sprite: null,
        id,
        minLevel: null,
        item: null,
        evolvesFrom: null,
        forms: [],
      },
    ],
    weaknesses: [],
  }
  local.unshift(record)
  return id
}
