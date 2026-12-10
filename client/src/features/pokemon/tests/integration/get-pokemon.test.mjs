import assert from 'node:assert/strict'
import { test, get, fetchCalls, assertGroupApi, setFetch } from '../support/harness.mjs'
import { jsonResponse, pokemonDocument } from '../support/fixtures.mjs'

test('loads one Pokémon from /api/pokemon/:id', async () => {
  setFetch(async (url) => {
    assert.equal(String(url), '/api/pokemon/bulbasaur')
    return jsonResponse(pokemonDocument({ types: ['grass'] }))
  })
  const pokemon = await get('bulbasaur')
  assert.equal(pokemon.name, 'bulbasaur')
  assert.deepEqual(pokemon.types, ['grass'])
  assertGroupApi()
})

test('encodes the name in the group API path', async () => {
  setFetch(async (url) => {
    assert.equal(String(url), '/api/pokemon/mr-mime')
    return jsonResponse(pokemonDocument({ id: '64f1a2b3c4d5e6f7a8b9c0d2', name: 'mr-mime', pokeNumber: 122 }))
  })
  const pokemon = await get('Mr-Mime')
  assert.equal(pokemon.name, 'mr-mime')
  assert.ok(fetchCalls.some(([url]) => String(url).endsWith('/mr-mime')))
})

test('rejects an incomplete Pokémon body', async () => {
  setFetch(async () => jsonResponse({ id: 'x' }))
  await assert.rejects(() => get('x'), /Unexpected Pokémon response/)
})

test('rejects a Pokémon response that adds a field', async () => {
  setFetch(async () => jsonResponse(pokemonDocument({ ability: 'overgrow' })))
  await assert.rejects(() => get('bulbasaur'), /Unexpected Pokémon response/)
})
