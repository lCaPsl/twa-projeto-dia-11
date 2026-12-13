// @ts-check
// Action: validate / clean a Pokémon name or numeric ID.
import { DOCUMENT_ID_PATTERN, NAME_PATTERN, POKEDEX_PATTERN } from '../../../../../server/src/entities/pokemon/schema.js'

/**
 * True when `raw` is a Pokémon name slug (not a path, query, or scheme).
 * @param {unknown} raw
 * @returns {boolean}
 */
export function isSafeName(raw) {
  return NAME_PATTERN.test(String(raw ?? '').trim().toLowerCase())
}

/**
 * @param {unknown} raw
 * @returns {string}
 * @throws {Error} short message for the UI
 */
export function parseKey(raw) {
  const value = String(raw ?? '').trim().toLowerCase()
  if (!value) throw new Error('Enter a Pokémon name or ID')
  if (DOCUMENT_ID_PATTERN.test(value)) return value
  if (/^\d+$/.test(value)) {
    if (!POKEDEX_PATTERN.test(value)) throw new Error('Use a positive numeric ID')
    return value
  }
  if (NAME_PATTERN.test(value)) return value
  throw new Error('Use a valid name (letters, numbers, hyphens) or a positive ID')
}
