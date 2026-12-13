import { Router } from 'express'
import mongoose from 'mongoose'
import { notFound } from '../../errors.js'
import { validate } from '../../validate.js'
import { Ability } from './model.js'
import { Pokemon } from '../pokemon/model.js'
import { abilityFilter, abilitySearchFilter, toAbility, toAbilityList } from './map.js'
import { listQuerySchema, abilityWriteSchema } from './schema.js'

export const abilitiesRouter = Router()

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
      res.status(400).json({ errors: { [field]: 'An ability with this value already exists.' } })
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

async function loadAbility(id) {
  const ability = await Ability.findOne(abilityFilter(id))
  if (!ability) throw notFound(`ability ${id} not found`)
  return ability
}

async function assertPokemonsExist(pokemons) {
  if (!pokemons.length) return
  const found = await Pokemon.countDocuments({ _id: { $in: pokemons } })
  if (found !== pokemons.length) {
    throw new FieldErrors({ pokemons: 'One or more associated Pokémon do not exist.' })
  }
}

abilitiesRouter.get('/', route(async (req, res) => {
  const { q, pokemon, page, limit } = listQuerySchema.parse(req.query)
  const filter = q ? abilitySearchFilter(q) : {}
  if (pokemon) filter.pokemons = pokemon
  const count = await Ability.countDocuments(filter)
  const pages = Math.max(1, Math.ceil(count / limit))
  if (page > pages) throw notFound(`page ${page} of ${pages}`)
  const results = await Ability.find(filter)
    .sort({ name: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('pokemons', 'name')
  res.json(toAbilityList({ count, page, pages, results }))
}))

abilitiesRouter.get('/:id', route(async (req, res) => {
  const ability = await loadAbility(req.params.id)
  await ability.populate('pokemons', 'name')
  res.json(toAbility(ability))
}))

abilitiesRouter.post('/', validate(abilityWriteSchema), route(async (req, res) => {
  await assertPokemonsExist(req.body.pokemons)
  const created = await Ability.create(req.body)
  await created.populate('pokemons', 'name')
  res.status(201).location(`/api/abilities/${created.id}`).json(toAbility(created))
}))

abilitiesRouter.put('/:id', validate(abilityWriteSchema), route(async (req, res) => {
  const current = await loadAbility(req.params.id)
  await assertPokemonsExist(req.body.pokemons)
  current.set(req.body)
  await current.save()
  await current.populate('pokemons', 'name')
  res.json(toAbility(current))
}))

abilitiesRouter.delete('/:id', route(async (req, res) => {
  const current = await loadAbility(req.params.id)
  await current.deleteOne()
  res.status(204).end()
}))
