import { z } from 'zod'

export const LIST_PAGE_SIZE = 20

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id')

export const abilityWriteSchema = z.object({
  name: z.string().trim().min(2).max(60),
  generation: z.string().trim().max(40).default(''),
  isMainSeries: z.boolean().default(true),
  effect: z.string().trim().max(5000).default(''),
  shortEffect: z.string().trim().max(1000).default(''),
  pokemons: z.array(objectId).default([]),
})

export const listQuerySchema = z.object({
  q: z.string().trim().optional(),
  pokemon: objectId.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(LIST_PAGE_SIZE),
})
