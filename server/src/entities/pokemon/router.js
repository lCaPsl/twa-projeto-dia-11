import { Router } from 'express'
import { notFound } from '../../errors.js'
import { validate } from '../../validate.js'
import { Pokemon } from './model.js'
import { fieldsFromBody, pokemonFilter, toPokemon, toPokemonList } from './map.js'
import { LIST_PAGE_SIZE, listQuerySchema, pokemonPutSchema, pokemonSchema } from './schema.js'

export const pokemonRouter = Router()

async function loadPokemon(id) {
  const doc = await Pokemon.findOne(pokemonFilter(id))
  if (!doc) throw notFound(`pokemon ${id} not found`)
  return doc
}

pokemonRouter.get('/', async (req, res) => {
  const { q, page, limit = LIST_PAGE_SIZE } = listQuerySchema.parse(req.query)
  const filter = q ? { name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } : {}
  const count = await Pokemon.countDocuments(filter)
  const p = page ?? 1 // a missing page is page 1
  const pages = Math.max(1, Math.ceil(count / limit) || 1) // rows divided by the page size, rounded up; 0 rows is still 1 page
  if (p > pages) throw notFound(`page ${p} of ${pages}`)
  const results = await Pokemon.find(filter)
    .sort({ name: 1 })
    .skip((p - 1) * limit) // rows before this page: page 1 skips 0, each later page skips one full limit
    .limit(limit)
  res.json(toPokemonList({ count, page: p, pages, results }))
})

pokemonRouter.get('/:id', async (req, res) => {
  const doc = await loadPokemon(req.params.id)
  res.json(toPokemon(doc))
})

pokemonRouter.post('/', validate(pokemonSchema), async (req, res) => {
  const created = await Pokemon.create(fieldsFromBody(req.body, { resetStats: true }))
  res.status(201).location(`/api/pokemon/${created._id}`).json(toPokemon(created))
})

pokemonRouter.put('/:id', validate(pokemonPutSchema), async (req, res) => {
  const current = await loadPokemon(req.params.id)
  current.set(fieldsFromBody(req.body))
  await current.save()
  res.json(toPokemon(current))
})

pokemonRouter.delete('/:id', async (req, res) => {
  const current = await loadPokemon(req.params.id)
  await current.deleteOne()
  res.status(204).end()
})
