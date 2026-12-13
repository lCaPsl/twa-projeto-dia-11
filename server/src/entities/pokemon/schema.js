// @ts-check
import { z } from 'zod'

/** Rows returned when a list query omits `limit`. */
export const LIST_PAGE_SIZE = 20
/** Largest `limit` the list query accepts. */
export const LIST_PAGE_SIZE_MAX = 50
/** Largest page number the list query accepts. */
export const MAX_PAGE = 10_000
/** PokéAPI height is decimetres and weight is hectograms. The form uses metres and kilograms. */
export const STORED_PER_FORM_UNIT = 10

export const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const TYPE_PATTERN = /^[a-z]+$/
export const DOCUMENT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
export const POKEDEX_PATTERN = /^[1-9]\d*$/

/**
 * A list page in range, or null when the value is not one.
 * @param {unknown} value
 * @returns {number | null}
 */
export function pageNumber(value) {
  const n = Number(value)
  if (!Number.isSafeInteger(n) || n < 1 || n > MAX_PAGE) return null
  return n
}

/**
 * Metres or kilograms to the stored unit.
 * @param {unknown} value
 * @returns {number | null}
 */
export function storedFromForm(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null
  return Math.round(value * STORED_PER_FORM_UNIT) // form unit to the stored ×10 unit
}

/**
 * Stored decimetres or hectograms to the form unit.
 * @param {unknown} value
 * @returns {number | null}
 */
export function formFromStored(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return value / STORED_PER_FORM_UNIT // stored ×10 unit back to metres or kilograms
}

/** @param {unknown} value */
const emptyToUndef = (value) => (value === '' || value == null ? undefined : value)

/** @param {string} message */
const slug = (message) =>
  z
    .string()
    .trim()
    .toLowerCase()
    .regex(NAME_PATTERN, message)

export const pokemonSchema = z.object({
  name: slug('Use a valid name (letters, numbers, hyphens)').min(1, 'Enter a Pokémon name'),
  type: z.preprocess(
    emptyToUndef,
    z
      .string()
      .trim()
      .toLowerCase()
      .regex(TYPE_PATTERN, 'Use a type name such as fire, or leave it empty')
      .optional(),
  ),
  height: z.preprocess(
    emptyToUndef,
    z.coerce.number('Height must be a number of metres, 0 or more').min(0, 'Height must be a number of metres, 0 or more').optional(),
  ),
  weight: z.preprocess(
    emptyToUndef,
    z.coerce.number('Weight must be a number of kilograms, 0 or more').min(0, 'Weight must be a number of kilograms, 0 or more').optional(),
  ),
})

export const pokemonPutSchema = pokemonSchema

const documentId = z.string().regex(DOCUMENT_ID_PATTERN, 'id must be a document id')
const pokemonName = z.string().regex(NAME_PATTERN, 'name must be a Pokémon name')
const statSchema = z.strictObject({
  key: z.string().min(1),
  label: z.string().min(1),
  value: z.number().nullable(),
})

export const pokemonDocumentSchema = z.strictObject({
  id: documentId,
  pokeNumber: z.number().int().min(1).nullable(),
  name: pokemonName,
  types: z.array(z.string().regex(TYPE_PATTERN, 'type must be a type name')),
  height: z.number().min(0).nullable(),
  weight: z.number().min(0).nullable(),
  sprite: z.url().nullable(),
  spriteShiny: z.url().nullable(),
  stats: z.array(statSchema),
  statsTotal: z.number().int().min(0),
})

export const pokemonListSchema = z.strictObject({
  count: z.number().int().min(0),
  page: z.number().int().min(1),
  pages: z.number().int().min(1),
  results: z.array(z.strictObject({ id: documentId, name: pokemonName })),
})

/** @typedef {z.infer<typeof pokemonDocumentSchema>} PokemonDocument */
/** @typedef {z.infer<typeof pokemonListSchema>} PokemonList */
/** @typedef {z.input<typeof pokemonSchema>} PokemonWriteBody */

/**
 * @param {string} kind
 * @param {z.ZodError} error
 * @returns {never}
 */
function rejectResponse(kind, error) {
  const detail = error.issues.map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`).join('; ')
  throw new Error(`Unexpected ${kind}: ${detail}`)
}

/**
 * Untrusted JSON in. A Pokémon document out. Unknown input is not treated as the document.
 * @param {unknown} payload
 * @returns {PokemonDocument}
 */
export function parsePokemonDocument(payload) {
  const parsed = pokemonDocumentSchema.safeParse(payload)
  if (!parsed.success) rejectResponse('Pokémon response', parsed.error)
  return parsed.data
}

/**
 * @param {unknown} payload
 * @returns {PokemonList}
 */
export function parsePokemonList(payload) {
  const parsed = pokemonListSchema.safeParse(payload)
  if (!parsed.success) rejectResponse('list response', parsed.error)
  return parsed.data
}

export const listQuerySchema = z.object({
  q: z.string().trim().optional(),
  page: z.coerce.number('page must be a number').int().min(1, 'page starts at 1').max(MAX_PAGE).optional(),
  limit: z.coerce.number().int().min(1).max(LIST_PAGE_SIZE_MAX).optional(),
})
