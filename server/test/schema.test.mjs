import { test, assert } from './harness.mjs'
import { fieldErrors } from '../src/errors.js'
import { LIST_PAGE_SIZE_MAX, MAX_PAGE, formFromStored, listQuerySchema, parsePokemonDocument, pokemonSchema, storedFromForm } from '../src/entities/pokemon/schema.js'
import { fieldsFromBody, heightFromMeters, isObjectId, pokemonFilter, toPokemon } from '../src/entities/pokemon/map.js'

test('point 1: a valid create body is cleaned (trim, lower case, extra keys dropped)', () => {
  const parsed = pokemonSchema.parse({
    name: ' Bulbasaur ',
    type: 'Grass',
    height: 0.7,
    weight: 6.9,
    description: ' seed ',
    ability: ' Overgrow ',
    id: 1,
    foo: 'nope',
  })
  assert.equal(parsed.name, 'bulbasaur')
  assert.equal(parsed.type, 'grass')
  assert.equal(parsed.ability, undefined)
  assert.equal(parsed.description, undefined)
  assert.equal(parsed.id, undefined)
  assert.equal(parsed.foo, undefined)
})

test('point 3: invalid body yields one message per field', () => {
  const result = pokemonSchema.safeParse({ name: '../admin', height: 'x', type: '9' })
  assert.equal(result.success, false)
  const errors = fieldErrors(result.error)
  assert.equal(typeof errors.name, 'string')
  assert.equal(typeof errors.height, 'string')
  assert.equal(typeof errors.type, 'string')
})

test('list bounds and the size factor live on the schema', () => {
  assert.equal(listQuerySchema.safeParse({ page: String(MAX_PAGE), limit: String(LIST_PAGE_SIZE_MAX) }).success, true)
  assert.equal(listQuerySchema.safeParse({ page: String(MAX_PAGE + 1) }).success, false)
  assert.equal(listQuerySchema.safeParse({ limit: String(LIST_PAGE_SIZE_MAX + 1) }).success, false)
  assert.equal(storedFromForm(0.7), 7)
  assert.equal(formFromStored(69), 6.9)
})

test('point 2: list query rejects a non-numeric page', () => {
  const result = listQuerySchema.safeParse({ page: 'abc' })
  assert.equal(result.success, false)
  assert.equal(typeof fieldErrors(result.error).page, 'string')
})

test('point 1: metres become decimetres for storage', () => {
  assert.equal(heightFromMeters(0.7), 7)
  const fields = fieldsFromBody({ name: 'pikachu', type: 'electric', height: 0.4, weight: 6 }, { resetStats: true })
  assert.equal(fields.height, 4)
  assert.equal(fields.weight, 60)
  assert.deepEqual(fields.types, ['electric'])
  assert.equal(fields.stats.length, 6)
})

test('point 4: public documents expose id as a string, not _id', () => {
  const row = toPokemon({ _id: '64f1a2b3c4d5e6f7a8b9c0d1', name: 'mew', types: [] })
  assert.equal(row.id, '64f1a2b3c4d5e6f7a8b9c0d1')
  assert.equal(row._id, undefined)
  assert.equal(row.ability, undefined)
  assert.equal(isObjectId('64f1a2b3c4d5e6f7a8b9c0d1'), true)
  assert.equal(isObjectId('bulbasaur'), false)
})

test('point 4: a public document rejects a field that is not on the Pokémon resource', () => {
  const row = toPokemon({ _id: '64f1a2b3c4d5e6f7a8b9c0d1', name: 'mew', types: [] })
  assert.throws(() => parsePokemonDocument({ ...row, ability: 'synchronize' }), /Unexpected Pokémon response/)
})

test('point 2: a route key is a document id, a Pokédex number, or a name', () => {
  assert.deepEqual(pokemonFilter('64f1a2b3c4d5e6f7a8b9c0d1'), { _id: '64f1a2b3c4d5e6f7a8b9c0d1' })
  assert.deepEqual(pokemonFilter('1'), { pokeNumber: 1 })
  assert.deepEqual(pokemonFilter('Bulbasaur'), { name: 'bulbasaur' })
})
