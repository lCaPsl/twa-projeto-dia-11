// Integration: a Pokémon created in the form stays in memory for this session.
import assert from 'node:assert/strict'
import { test, list, get, create, fetchCalls, setFetch } from '../support/harness.mjs'
import { POKE_HOST, jsonResponse } from '../support/fixtures.mjs'

test('shows a created pokemon on page 1 and does not ask pokeapi for it', async () => {
  const id = create({
    name: ' Homebrew ',
    height: 1,
    weight: 2,
    type: 'normal',
    description: 'Lab mon',
  })
  fetchCalls.length = 0
  const saved = await get(String(id))
  assert.equal(fetchCalls.length, 0)
  assert.equal(saved.local, true)
  assert.equal(saved.name, 'homebrew')
  assert.equal(saved.height, 10)
  assert.equal(saved.weight, 20)
  assert.deepEqual(saved.types, ['normal'])

  setFetch(async (url) => {
    assert.match(String(url), /limit=20&offset=0/)
    return jsonResponse({
      count: 2,
      results: [{ name: 'bulbasaur', url: `${POKE_HOST}pokemon/1/` }],
    })
  })
  const page = await list(1)
  assert.equal(page.results[0].local, true)
  assert.equal(page.results[0].id, id)
  assert.equal(page.results[1].name, 'bulbasaur')

  setFetch(async (url) => {
    assert.match(String(url), /limit=20&offset=20/)
    return jsonResponse({
      count: 2,
      results: [{ name: 'ivysaur', url: `${POKE_HOST}pokemon/2/` }],
    })
  })
  const page2 = await list(2)
  assert.equal(page2.results.some((row) => row.local), false)
  assert.equal(page2.results[0].name, 'ivysaur')
})
