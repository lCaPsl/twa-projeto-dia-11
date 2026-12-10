import { readFileSync } from 'node:fs'
import { test, assert } from './harness.mjs'
import { parsePokemonDocument, parsePokemonList, pokemonDocumentSchema } from '../src/entities/pokemon/schema.js'
import { toPokemon, toPokemonList } from '../src/entities/pokemon/map.js'

const document = {
  id: '64f1a2b3c4d5e6f7a8b9c0d1',
  pokeNumber: 1,
  name: 'bulbasaur',
  types: ['grass', 'poison'],
  height: 7,
  weight: 69,
  sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
  spriteShiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/1.png',
  stats: [
    { key: 'hp', label: 'HP', value: 45 },
    { key: 'attack', label: 'Attack', value: 49 },
    { key: 'defense', label: 'Defense', value: 49 },
    { key: 'special-attack', label: 'Sp. Atk', value: 65 },
    { key: 'special-defense', label: 'Sp. Def', value: 65 },
    { key: 'speed', label: 'Speed', value: 45 },
  ],
  statsTotal: 318,
}

test('a parsed Pokémon document keeps every field and adds none', () => {
  const parsed = parsePokemonDocument(document)
  assert.deepEqual(parsed, document)
  assert.deepEqual(Object.keys(parsed).sort(), Object.keys(pokemonDocumentSchema.shape).sort())
})

test('omitting any public field is rejected', () => {
  for (const key of Object.keys(document)) {
    const broken = { ...document }
    delete broken[key]
    assert.throws(() => parsePokemonDocument(broken), /Unexpected Pokémon response/, key)
  }
})

test('a wrong type is rejected and is not coerced into the document', () => {
  const wrong = {
    id: '1',
    pokeNumber: '1',
    name: 'Bulbasaur',
    types: 'grass',
    height: '7',
    weight: true,
    sprite: 'not-a-url',
    spriteShiny: '',
    stats: { key: 'hp' },
    statsTotal: 318.5,
  }
  for (const [key, value] of Object.entries(wrong)) {
    assert.throws(() => parsePokemonDocument({ ...document, [key]: value }), /Unexpected Pokémon response/, key)
  }
})

test('an extra field on a document or a stat is rejected', () => {
  assert.throws(() => parsePokemonDocument({ ...document, ability: 'overgrow' }), /Unexpected Pokémon response/)
  assert.throws(() => parsePokemonDocument({ ...document, description: 'seed' }), /Unexpected Pokémon response/)
  assert.throws(
    () => parsePokemonDocument({
      ...document,
      stats: [{ key: 'hp', label: 'HP', value: 45, ability: 'overgrow' }],
    }),
    /Unexpected Pokémon response/,
  )
  assert.throws(
    () => parsePokemonDocument({
      ...document,
      stats: [{ key: 'hp', label: 'HP' }],
    }),
    /Unexpected Pokémon response/,
  )
})

test('null stat values stay null', () => {
  const stats = document.stats.map((stat) => ({ ...stat, value: null }))
  const parsed = parsePokemonDocument({ ...document, stats, statsTotal: 0 })
  assert.deepEqual(parsed.stats, stats)
  assert.equal(parsed.statsTotal, 0)
})

test('a stored row becomes the same public document', () => {
  const parsed = toPokemon({
    _id: document.id,
    name: document.name,
    pokeNumber: document.pokeNumber,
    types: document.types,
    height: document.height,
    weight: document.weight,
    sprite: document.sprite,
    spriteShiny: document.spriteShiny,
    stats: document.stats,
    statsTotal: document.statsTotal,
  })
  assert.deepEqual(parsed, document)
})

test('a list page keeps its fields and rejects a bad page', () => {
  const page = {
    count: 1,
    page: 1,
    pages: 1,
    results: [{ id: document.id, name: document.name }],
  }
  assert.deepEqual(parsePokemonList(page), page)
  assert.deepEqual(
    toPokemonList({
      count: 1,
      page: 1,
      pages: 1,
      results: [{ _id: document.id, name: document.name }],
    }),
    page,
  )
  for (const key of Object.keys(page)) {
    const broken = { ...page }
    delete broken[key]
    assert.throws(() => parsePokemonList(broken), /Unexpected list response/, key)
  }
  assert.throws(() => parsePokemonList({ ...page, count: '1' }), /Unexpected list response/)
  assert.throws(() => parsePokemonList({ ...page, ability: 'overgrow' }), /Unexpected list response/)
  assert.throws(
    () => parsePokemonList({
      ...page,
      results: [{ id: document.id, name: document.name, types: ['grass'] }],
    }),
    /Unexpected list response/,
  )
})

test('parsePokemonDocument is annotated as unknown in and a document out', () => {
  const source = readFileSync(new URL('../src/entities/pokemon/schema.js', import.meta.url), 'utf8')
  assert.match(source, /@param \{unknown\} payload[\s\S]*@returns \{PokemonDocument\}/)
  assert.match(source, /@param \{unknown\} payload[\s\S]*@returns \{PokemonList\}/)
  assert.doesNotMatch(source, /@param \{any\}/)
})
