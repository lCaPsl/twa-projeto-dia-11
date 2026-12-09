// M1 checklist for Pokémon: the API contract and the screen files that implement it.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, list, get, create, fetchCalls, setFetch } from '../support/harness.mjs'
import { POKE_HOST, jsonResponse } from '../support/fixtures.mjs'

const pokemonRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const srcRoot = path.resolve(pokemonRoot, '../..')

function source(relativeToSrc) {
  return readFileSync(path.join(srcRoot, relativeToSrc), 'utf8')
}

test('create rejects an unsafe name and does not call fetch', () => {
  assert.throws(() => create({ name: '../admin' }), /valid name/)
  assert.throws(() => create({ name: '' }), /Enter/)
  assert.equal(fetchCalls.length, 0)
})

test('list and get return the created pokemon as local', async () => {
  const id = create({ name: 'm1-local', type: 'fire', description: 'checklist' })
  const saved = await get(String(id))
  assert.equal(saved.local, true)
  assert.equal(saved.name, 'm1-local')
  assert.equal(fetchCalls.length, 0)

  setFetch(async () => jsonResponse({
    count: 1,
    results: [{ name: 'bulbasaur', url: `${POKE_HOST}pokemon/1/` }],
  }))
  const page = await list(1)
  assert.equal(page.page, 1)
  assert.equal(page.results[0].id, id)
  assert.equal(page.results[0].local, true)
  assert.equal(page.results[0].name, 'm1-local')
})

test('the list screen has the three states, Retry, useLoad, and a keyed detail link', () => {
  const listPage = source('features/pokemon/pages/PokemonListPage.vue')
  const row = source('features/pokemon/components/PokemonListItem.vue')
  assert.match(listPage, /useLoad/)
  assert.match(listPage, /status === 'loading'/)
  assert.match(listPage, /status === 'error'/)
  assert.match(listPage, /@click="reload"/)
  assert.match(listPage, /v-for="pokemon in pokemons"/)
  assert.match(listPage, /:key="pokemon\.id \?\? pokemon\.name"/)
  assert.match(listPage, /route\.query\.page/)
  assert.match(row, /name: 'pokemon-detail'/)
  assert.match(row, /params: \{ id \}/)
  assert.doesNotMatch(listPage, /v-html/)
  assert.doesNotMatch(listPage, /pokeapi\.co/)
})

test('the detail screen loads the route id and can retry', () => {
  const detail = source('features/pokemon/pages/PokemonDetailPage.vue')
  assert.match(detail, /useRoute/)
  assert.match(detail, /useLoad/)
  assert.match(detail, /route\.params\.id/)
  assert.match(detail, /@click="reload"/)
  assert.doesNotMatch(detail, /v-html/)
  assert.doesNotMatch(detail, /pokeapi\.co/)
})

test('the form validates, emits save once, and the create page calls create', () => {
  const form = source('features/pokemon/components/PokemonForm.vue')
  const page = source('features/pokemon/pages/PokemonCreatePage.vue')
  assert.match(form, /reactive\(/)
  assert.match(form, /v-model\.trim="form\.name"/)
  assert.match(form, /v-model\.number="form\.height"/)
  assert.match(form, /const errors = computed/)
  assert.match(form, /const isValid = computed/)
  assert.match(form, /emit\('save'/)
  assert.match(form, /required/)
  assert.match(page, /create\(draft\)/)
  assert.match(page, /name: 'pokemon-detail'/)
  assert.match(page, /@save="onSave"/)
})

test('the router exposes list, new, and detail, and the nav links to the list', () => {
  const router = source('router.js')
  const app = source('App.vue')
  const newAt = router.indexOf("path: '/pokemon/new'")
  const detailAt = router.indexOf("path: '/pokemon/:id'")
  assert.match(router, /path: '\/pokemon'/)
  assert.ok(newAt > -1 && detailAt > newAt, '/pokemon/new must be registered before /pokemon/:id')
  assert.match(app, /to="\/pokemon"/)
})

test('dependencies stay out of git and the client can start with npm run dev', () => {
  const repoRoot = path.resolve(srcRoot, '../..')
  const ignore = readFileSync(path.join(repoRoot, '.gitignore'), 'utf8')
  const pkg = JSON.parse(readFileSync(path.join(srcRoot, '../package.json'), 'utf8'))
  assert.match(ignore, /^node_modules\/$/m)
  assert.equal(typeof pkg.scripts.dev, 'string')
  assert.equal(typeof pkg.scripts.manage, 'string')
  assert.doesNotMatch(pkg.scripts.dev, /node_modules/)
})
