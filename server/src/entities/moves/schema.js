// @ts-check
import { z } from 'zod'
import { MOVE_TYPES } from './model.js'

export const LIST_PAGE_SIZE = 15
export const MAX_PAGE = 10_000
export const MAX_LIMIT = 1_000
export const DOCUMENT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const moveWriteSchema = z.object({
  name: z.string().trim().toLowerCase().min(2).max(60).regex(NAME_PATTERN, 'Use letters, numbers, and hyphens'),
  type: z.enum(MOVE_TYPES),
  damageClass: z.enum(['physical', 'special', 'status']),
  power: z.number().int().min(0).nullable().default(null),
  accuracy: z.number().int().min(0).max(100).nullable().default(null),
  pp: z.number().int().min(0).nullable().default(null),
  priority: z.number().int().min(-8).max(8).default(0),
  effect: z.string().trim().max(5000).default(''),
  pokemons: z.array(z.string().regex(DOCUMENT_ID_PATTERN))
    .refine((ids) => new Set(ids).size === ids.length, 'Pokémon ids must be unique')
    .default([]),
})

const movePokemonSchema = z.strictObject({
  id: z.string().regex(DOCUMENT_ID_PATTERN),
  name: z.string(),
})

const moveDocumentSchema = z.strictObject({
  id: z.string().regex(DOCUMENT_ID_PATTERN),
  name: z.string().regex(NAME_PATTERN),
  type: z.enum(MOVE_TYPES),
  damageClass: z.enum(['physical', 'special', 'status']),
  power: z.number().int().min(0).nullable(),
  accuracy: z.number().int().min(0).max(100).nullable(),
  pp: z.number().int().min(0).nullable(),
  priority: z.number().int().min(-8).max(8),
  effect: z.string(),
  pokemons: z.array(movePokemonSchema),
})

const moveListSchema = z.strictObject({
  count: z.number().int().min(0),
  page: z.number().int().min(1),
  pages: z.number().int().min(1),
  results: z.array(z.strictObject({
    id: z.string().regex(DOCUMENT_ID_PATTERN),
    name: z.string().regex(NAME_PATTERN),
    pokemons: z.array(movePokemonSchema),
  })),
})

export const listQuerySchema = z.object({
  q: z.string().trim().optional(),
  pokemon: z.string().regex(DOCUMENT_ID_PATTERN, 'Use a Pokémon document id').optional(),
  page: z.coerce.number().int().min(1).max(MAX_PAGE).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(LIST_PAGE_SIZE),
})

/** @typedef {z.infer<typeof moveDocumentSchema>} MoveDocument */
/** @typedef {z.infer<typeof moveListSchema>} MoveList */
/** @typedef {z.infer<typeof moveWriteSchema>} MoveWriteBody */

/** @param {unknown} payload @returns {MoveDocument} */
export function parseMoveDocument(payload) {
  const parsed = moveDocumentSchema.safeParse(payload)
  if (!parsed.success) {
    const detail = parsed.error.issues.map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`).join('; ')
    throw new Error(`Unexpected Move response: ${detail}`)
  }
  return parsed.data
}

/** @param {unknown} payload @returns {MoveList} */
export function parseMoveList(payload) {
  const parsed = moveListSchema.safeParse(payload)
  if (!parsed.success) {
    const detail = parsed.error.issues.map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`).join('; ')
    throw new Error(`Unexpected Move list response: ${detail}`)
  }
  return parsed.data
}
