// @ts-check
import { DOCUMENT_ID_PATTERN, POKEDEX_PATTERN, parsePokemonDocument, parsePokemonList, storedFromForm } from './schema.js'

/**
 * @typedef {import('./schema.js').PokemonDocument} PokemonDocument
 * @typedef {import('./schema.js').PokemonList} PokemonList
 * @typedef {import('./schema.js').PokemonWriteBody} PokemonWriteBody
 */

/**
 * Stored row before it becomes the public document.
 * @typedef {object} PokemonRow
 * @property {string | { toString(): string }} [_id]
 * @property {string} name
 * @property {number | null} [pokeNumber]
 * @property {string[]} [types]
 * @property {number | null} [height]
 * @property {number | null} [weight]
 * @property {string | null} [sprite]
 * @property {string | null} [spriteShiny]
 * @property {PokemonDocument['stats']} [stats]
 * @property {number} [statsTotal]
 * @property {() => PokemonRow} [toObject]
 */

const STAT_ORDER = [
  { key: 'hp', label: 'HP' },
  { key: 'attack', label: 'Attack' },
  { key: 'defense', label: 'Defense' },
  { key: 'special-attack', label: 'Sp. Atk' },
  { key: 'special-defense', label: 'Sp. Def' },
  { key: 'speed', label: 'Speed' },
]

/** @returns {{ rows: PokemonDocument['stats'], total: number }} */
export function blankStats() {
  const rows = STAT_ORDER.map((meta) => ({ key: meta.key, label: meta.label, value: null }))
  return { rows, total: 0 }
}

/** @param {unknown} meters @returns {number | null} */
export function heightFromMeters(meters) {
  return storedFromForm(meters) // form metres to stored decimetres
}

/** @param {unknown} kg @returns {number | null} */
export function weightFromKg(kg) {
  return storedFromForm(kg) // form kilograms to stored hectograms
}

/** @param {unknown} value @returns {boolean} */
export function isObjectId(value) {
  return DOCUMENT_ID_PATTERN.test(String(value ?? ''))
}

/**
 * Document id, Pokédex number, or name.
 * @param {unknown} id
 * @returns {{ _id: string } | { pokeNumber: number } | { name: string }}
 */
export function pokemonFilter(id) {
  const key = String(id ?? '').trim()
  if (isObjectId(key)) return { _id: key }
  if (POKEDEX_PATTERN.test(key)) return { pokeNumber: Number(key) }
  return { name: key.toLowerCase() }
}

/** @param {PokemonRow} doc @returns {PokemonList['results'][number]} */
export function toListItem(doc) {
  const row = doc.toObject ? doc.toObject() : doc
  return {
    id: String(row._id),
    name: row.name,
  }
}

/**
 * @param {{ count: number, page: number, pages: number, results: PokemonRow[] }} page
 * @returns {PokemonList}
 */
export function toPokemonList({ count, page, pages, results }) {
  return parsePokemonList({
    count,
    page,
    pages,
    results: results.map(toListItem),
  })
}

/** @param {PokemonRow} doc @returns {PokemonDocument} */
export function toPokemon(doc) {
  const row = doc.toObject ? doc.toObject() : doc
  return parsePokemonDocument({
    id: String(row._id),
    pokeNumber: row.pokeNumber ?? null,
    name: row.name,
    types: row.types ?? [],
    height: row.height ?? null,
    weight: row.weight ?? null,
    sprite: row.sprite ?? null,
    spriteShiny: row.spriteShiny ?? null,
    stats: row.stats ?? [],
    statsTotal: row.statsTotal ?? 0,
  })
}

/**
 * @param {PokemonWriteBody} body
 * @param {{ resetStats?: boolean }} [options]
 */
export function fieldsFromBody(body, { resetStats = false } = {}) {
  const type = typeof body.type === 'string' ? body.type : ''
  /** @type {{ name: string, types: string[], height: number | null, weight: number | null, stats?: PokemonDocument['stats'], statsTotal?: number }} */
  const next = {
    name: body.name,
    types: type ? [type] : [],
    height: heightFromMeters(body.height),
    weight: weightFromKg(body.weight),
  }
  if (resetStats) {
    const { rows, total } = blankStats()
    next.stats = rows
    next.statsTotal = total
  }
  return next
}
