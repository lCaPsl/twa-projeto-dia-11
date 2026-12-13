import { test, assert } from './harness.mjs'
import { Move } from '../src/entities/moves/model.js'
import { moveFilter, moveSearchFilter, toMove } from '../src/entities/moves/map.js'
import { listQuerySchema, moveWriteSchema } from '../src/entities/moves/schema.js'

const moveId = '64f1a2b3c4d5e6f7a8b9c0d1'
const draft = {
  name: ' Thunderbolt ',
  type: 'electric',
  damageClass: 'special',
  power: 90,
  accuracy: 100,
  pp: 15,
  effect: 'A strong electric blast.',
}

test('Moves write validation normalizes names and supplies optional defaults', () => {
  assert.deepEqual(moveWriteSchema.parse(draft), {
    name: 'thunderbolt',
    type: 'electric',
    damageClass: 'special',
    power: 90,
    accuracy: 100,
    pp: 15,
    priority: 0,
    effect: 'A strong electric blast.',
  })
  assert.equal(moveWriteSchema.safeParse({ ...draft, accuracy: 101 }).success, false)
  assert.equal(moveWriteSchema.safeParse({ ...draft, type: 'unknown' }).success, false)
})

test('Moves lookup supports Mongo ids, original move numbers, and names', () => {
  assert.deepEqual(moveFilter(moveId), { _id: moveId })
  assert.deepEqual(moveFilter('85'), { moveNumber: 85 })
  assert.deepEqual(moveFilter('Thunderbolt'), { name: 'thunderbolt' })
  assert.deepEqual(moveSearchFilter('85'), {
    $or: [{ name: /85/i }, { moveNumber: 85 }],
  })
  assert.deepEqual(moveSearchFilter('thunder.'), { $or: [{ name: /thunder\./i }] })
})

test('the Move model and public mapper retain the fields used by the screens', async () => {
  const record = new Move(draft)
  await record.validate()
  assert.equal(record.name, 'thunderbolt')

  assert.deepEqual(toMove({
    _id: moveId,
    name: 'thunderbolt',
    type: 'electric',
    damageClass: 'special',
    power: 90,
    accuracy: 100,
    pp: 15,
    effect: 'A strong electric blast.',
  }), {
    id: moveId,
    name: 'thunderbolt',
    type: 'electric',
    damageClass: 'special',
    power: 90,
    accuracy: 100,
    pp: 15,
    priority: 0,
    effect: 'A strong electric blast.',
  })
})

test('Moves list query bounds pages and allows full-text search results', () => {
  assert.deepEqual(listQuerySchema.parse({}), { page: 1, limit: 15 })
  assert.equal(listQuerySchema.safeParse({ page: 'abc' }).success, false)
  assert.equal(listQuerySchema.safeParse({ limit: '1001' }).success, false)
})
