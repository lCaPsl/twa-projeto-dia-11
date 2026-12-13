// @ts-check
import { DOCUMENT_ID_PATTERN, parseMoveDocument, parseMoveList } from './schema.js'

/**
 * @typedef {object} MoveRow
 * @property {string | { toString(): string }} [_id]
 * @property {string} name
 * @property {string} [type]
 * @property {string} [damageClass]
 * @property {number | null} [power]
 * @property {number | null} [accuracy]
 * @property {number | null} [pp]
 * @property {number} [priority]
 * @property {string} [effect]
 * @property {Array<{ _id?: string | { toString(): string }, id?: string, name: string }>} [pokemons]
 * @property {number} [moveNumber]
 * @property {() => MoveRow} [toObject]
 */

/** @param {unknown} value */
export function isDocumentId(value) {
  return DOCUMENT_ID_PATTERN.test(String(value ?? ''))
}

/**
 * @param {unknown} id
 * @returns {{ _id: string } | { moveNumber: number } | { name: string }}
 */
export function moveFilter(id) {
  const key = String(id ?? '').trim()
  if (isDocumentId(key)) return { _id: key }
  if (/^[1-9]\d*$/.test(key)) return { moveNumber: Number(key) }
  return { name: key.toLowerCase() }
}

/**
 * @param {string} query
 * @returns {{ $or: Array<Record<string, unknown>> }}
 */
export function moveSearchFilter(query) {
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  /** @type {Array<Record<string, unknown>>} */
  const alternatives = [{ name: new RegExp(escaped, 'i') }]
  if (/^[1-9]\d*$/.test(query)) alternatives.push({ moveNumber: Number(query) })
  if (isDocumentId(query)) alternatives.push({ _id: query })
  return { $or: alternatives }
}

/** @param {{ _id?: string | { toString(): string }, id?: string, name: string }} pokemon */
function toPokemonItem(pokemon) {
  const id = pokemon._id ?? pokemon.id
  return { id: String(id), name: pokemon.name }
}

/** @param {MoveRow} doc */
function toListItem(doc) {
  const row = doc.toObject ? doc.toObject() : doc
  return {
    id: String(row._id),
    name: row.name,
    pokemons: (row.pokemons ?? []).map(toPokemonItem),
  }
}

/**
 * @param {{ count: number, page: number, pages: number, results: MoveRow[] }} page
 */
export function toMoveList(page) {
  return parseMoveList({
    count: page.count,
    page: page.page,
    pages: page.pages,
    results: page.results.map(toListItem),
  })
}

/** @param {MoveRow} doc */
export function toMove(doc) {
  const row = doc.toObject ? doc.toObject() : doc
  return parseMoveDocument({
    id: String(row._id),
    name: row.name,
    type: row.type,
    damageClass: row.damageClass,
    power: row.power ?? null,
    accuracy: row.accuracy ?? null,
    pp: row.pp ?? null,
    priority: row.priority ?? 0,
    effect: row.effect ?? '',
    pokemons: (row.pokemons ?? []).map(toPokemonItem),
  })
}
