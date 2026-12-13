import { Router } from 'express'
import mongoose from 'mongoose'
import { notFound } from '../../errors.js'
import { validate } from '../../validate.js'
import { Move } from './model.js'
import { Pokemon } from '../pokemon/model.js'
import { moveFilter, moveSearchFilter, toMove, toMoveList } from './map.js'
import { LIST_PAGE_SIZE, listQuerySchema, moveWriteSchema } from './schema.js'

export const movesRouter = Router()

class FieldErrors extends Error {
  constructor(errors) {
    super('validation')
    this.errors = errors
  }
}

const route = (handler) => async (req, res, next) => {
  try {
    await handler(req, res)
  } catch (error) {
    if (error instanceof FieldErrors) {
      res.status(400).json({ errors: error.errors })
      return
    }
    if (error?.code === 11000) {
      const field = Object.keys(error.keyPattern ?? error.keyValue ?? { name: 1 })[0] ?? 'name'
      res.status(400).json({ errors: { [field]: 'A move with this value already exists.' } })
      return
    }
    if (error instanceof mongoose.Error.ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([field, issue]) => [field, issue.message]),
      )
      res.status(400).json({ errors })
      return
    }
    next(error)
  }
}

async function loadMove(id) {
  const move = await Move.findOne(moveFilter(id))
  if (!move) throw notFound(`move ${id} not found`)
  return move
}

async function assertPokemonsExist(pokemons) {
  if (!pokemons.length) return
  const found = await Pokemon.countDocuments({ _id: { $in: pokemons } })
  if (found !== pokemons.length) {
    throw new FieldErrors({ pokemons: 'One or more associated Pokémon do not exist.' })
  }
}

movesRouter.get('/', route(async (req, res) => {
  const { q, pokemon, page, limit } = listQuerySchema.parse(req.query)
  const filter = q ? moveSearchFilter(q) : {}
  if (pokemon) filter.pokemons = pokemon
  const count = await Move.countDocuments(filter)
  const pages = Math.max(1, Math.ceil(count / limit))
  if (page > pages) throw notFound(`page ${page} of ${pages}`)
  const results = await Move.find(filter)
    .sort({ name: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('pokemons', 'name')
  res.json(toMoveList({ count, page, pages, results }))
}))

movesRouter.get('/:id', route(async (req, res) => {
  const move = await loadMove(req.params.id)
  await move.populate('pokemons', 'name')
  res.json(toMove(move))
}))

movesRouter.post('/', validate(moveWriteSchema), route(async (req, res) => {
  await assertPokemonsExist(req.body.pokemons)
  const created = await Move.create(req.body)
  await created.populate('pokemons', 'name')
  res.status(201).location(`/api/moves/${created.id}`).json(toMove(created))
}))

movesRouter.put('/:id', validate(moveWriteSchema), route(async (req, res) => {
  const current = await loadMove(req.params.id)
  await assertPokemonsExist(req.body.pokemons)
  current.set(req.body)
  await current.save()
  await current.populate('pokemons', 'name')
  res.json(toMove(current))
}))

movesRouter.delete('/:id', route(async (req, res) => {
  const current = await loadMove(req.params.id)
  await current.deleteOne()
  res.status(204).end()
}))
