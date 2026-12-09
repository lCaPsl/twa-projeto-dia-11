// Integration: one Pokémon from PokeAPI, with fetch mocked.
import assert from 'node:assert/strict'
import { test, get, fetchCalls, assertOnlyPokeApiHost, setFetch } from '../support/harness.mjs'
import { POKE_HOST, jsonResponse, mockPokeApi, samplePokemon } from '../support/fixtures.mjs'

test('loads bulbasaur with description, catch rate, and weaknesses', async () => {
  setFetch(mockPokeApi())
  const pokemon = await get('bulbasaur')
  assert.equal(pokemon.id, 1)
  assert.equal(pokemon.name, 'bulbasaur')
  assert.deepEqual(pokemon.types, ['grass'])
  assert.ok(pokemon.sprite.startsWith('https://'))
  assert.equal(pokemon.description, 'A seed Pokémon.')
  assert.equal(pokemon.captureRate, 45)
  assert.ok(pokemon.weaknesses.includes('fire'))
  assertOnlyPokeApiHost(POKE_HOST)
})

test('asks only pokeapi, for an id and for a name', async () => {
  setFetch(mockPokeApi(samplePokemon({
    name: 'pikachu',
    id: 25,
    species: { url: `${POKE_HOST}pokemon-species/25/` },
  })))
  await get('25')
  await get('Pikachu')
  assertOnlyPokeApiHost(POKE_HOST)
})

test('encodes the name in the pokeapi path', async () => {
  setFetch(mockPokeApi(samplePokemon({ id: 122, name: 'mr-mime' })))
  const pokemon = await get('Mr-Mime')
  assert.ok(fetchCalls.some(([url]) => /\/pokemon\/mr-mime$/.test(String(url))))
  assert.equal(pokemon.name, 'mr-mime')
  assertOnlyPokeApiHost(POKE_HOST)
})

test('drops an untrusted sprite url', async () => {
  const cases = [
    'https://evil.example/a.png',
    'http://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    'javascript:alert(1)',
    'data:image/png;base64,aaa',
    '//evil.example/x.png',
  ]
  for (const front_default of cases) {
    fetchCalls.length = 0
    setFetch(mockPokeApi(samplePokemon({ sprites: { front_default } })))
    const pokemon = await get('1')
    assert.equal(pokemon.sprite, null, `sprite should be null for ${front_default}`)
  }
})

test('keeps a trusted https sprite', async () => {
  setFetch(mockPokeApi())
  const pokemon = await get('1')
  assert.match(pokemon.sprite, /^https:\/\/raw\.githubusercontent\.com\//)
})

test('rejects an incomplete or empty pokemon body', async () => {
  setFetch(async () => jsonResponse({ name: 'x' }))
  await assert.rejects(() => get('x'), /Incomplete/)
  setFetch(async () => jsonResponse(null))
  await assert.rejects(() => get('1'), /Unexpected/)
})

test('keeps a real type and drops a broken type entry', async () => {
  setFetch(mockPokeApi(samplePokemon({
    types: [{ type: { name: 'fire' } }, { type: null }, null, { type: { name: 1 } }],
  })))
  const pokemon = await get('4')
  assert.deepEqual(pokemon.types, ['fire'])
})
