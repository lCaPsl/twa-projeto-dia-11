import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, create, fetchCalls } from '../support/harness.mjs'

const pokemonRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const srcRoot = path.resolve(pokemonRoot, '../..')

function source(relativeToSrc) {
  return readFileSync(path.join(srcRoot, relativeToSrc), 'utf8')
}

test('create rejects an unsafe name and does not call fetch', async () => {
  await assert.rejects(() => create({ name: '../admin' }), /valid name/)
  await assert.rejects(() => create({ name: '' }), /Enter/)
  assert.equal(fetchCalls.length, 0)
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
  assert.match(detail, /pokemon-edit/)
  assert.match(detail, /handleDelete/)
  assert.doesNotMatch(detail, /v-html/)
  assert.doesNotMatch(detail, /pokeapi\.co/)
})

test('the form validates, emits save once, and the create page calls create', () => {
  const form = source('features/pokemon/components/PokemonForm.vue')
  const page = source('features/pokemon/pages/PokemonCreatePage.vue')
  const edit = source('features/pokemon/pages/PokemonEditPage.vue')
  assert.match(form, /reactive\(/)
  assert.match(form, /v-model\.trim="form\.name"/)
  assert.match(form, /v-model\.number="form\.height"/)
  assert.match(form, /const errors = computed/)
  assert.match(form, /const isValid = computed/)
  assert.match(form, /emit\('save'/)
  assert.match(form, /required/)
  assert.match(form, /serverErrors/)
  assert.match(page, /await create\(draft\)/)
  assert.match(page, /name: 'pokemon-detail'/)
  assert.match(page, /@save="handleSave"/)
  assert.match(edit, /await update\(/)
})

test('the router exposes list, new, edit, and detail, and the nav links to the list', () => {
  const router = source('router.js')
  const app = source('App.vue')
  const newAt = router.indexOf("path: '/pokemon/new'")
  const editAt = router.indexOf("path: '/pokemon/:id/edit'")
  const detailAt = router.indexOf("path: '/pokemon/:id'")
  assert.match(router, /path: '\/pokemon'/)
  assert.ok(newAt > -1 && detailAt > newAt, '/pokemon/new must be registered before /pokemon/:id')
  assert.ok(editAt > -1 && editAt < detailAt, '/pokemon/:id/edit must be registered before /pokemon/:id')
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

test('the Pokémon feature talks to /api/pokemon and has no PokéAPI URL', () => {
  const api = source('features/pokemon/pokemon.api.js')
  const config = source('features/pokemon/api/config.js')
  const vite = readFileSync(path.join(srcRoot, '../vite.config.js'), 'utf8')
  assert.match(config, /\/api\/pokemon/)
  assert.match(api, /update/)
  assert.match(api, /remove/)
  assert.doesNotMatch(config, /pokeapi\.co/)
  assert.match(vite, /proxy/)
  assert.match(vite, /localhost:3000/)
})

