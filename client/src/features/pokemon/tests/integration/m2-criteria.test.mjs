import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, create, update, remove, fetchCalls, setFetch } from '../support/harness.mjs'

const srcRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const repoRoot = path.resolve(srcRoot, '../..')

function source(rel) {
  return readFileSync(path.join(srcRoot, rel), 'utf8')
}

function repo(rel) {
  return readFileSync(path.join(repoRoot, rel), 'utf8')
}

test('M2 point 4: create, update, and remove call /api/pokemon and keep 400 field errors', async () => {
  setFetch(async (url, opts) => {
    assert.equal(String(url), '/api/pokemon')
    assert.equal(opts.method, 'POST')
    return {
      ok: false,
      status: 400,
      headers: { get: (name) => (name === 'content-type' ? 'application/json' : null) },
      json: async () => ({ errors: { name: 'Enter a Pokémon name' } }),
    }
  })
  await assert.rejects(
    () => create({ name: 'ok-name' }),
    (err) => err.status === 400 && err.errors?.name === 'Enter a Pokémon name' && true,
  )

  const id = '64f1a2b3c4d5e6f7a8b9c0d1'
  setFetch(async (url, opts) => {
    assert.equal(String(url), `/api/pokemon/${id}`)
    assert.equal(opts.method, 'PUT')
    return {
      ok: false,
      status: 400,
      headers: { get: (name) => (name === 'content-type' ? 'application/json' : null) },
      json: async () => ({ errors: { height: 'Height must be a number of metres, 0 or more' } }),
    }
  })
  await assert.rejects(
    () => update(id, { name: 'ok-name', height: -1 }),
    (err) => err.status === 400 && err.errors?.height === 'Height must be a number of metres, 0 or more',
  )

  setFetch(async (_url, opts) => {
    assert.equal(opts.method, 'DELETE')
    return { ok: true, status: 204, headers: { get: () => null }, json: async () => null }
  })
  await remove(id)
  assert.equal(fetchCalls.at(-1)[1].method, 'DELETE')
})

test('M2 point 5: edit route, shared form, 400 beside the field, delete with confirm', () => {
  const router = source('router.js')
  const form = source('features/pokemon/components/PokemonForm.vue')
  const createPage = source('features/pokemon/pages/PokemonCreatePage.vue')
  const edit = source('features/pokemon/pages/PokemonEditPage.vue')
  const detail = source('features/pokemon/pages/PokemonDetailPage.vue')
  const editAt = router.indexOf("path: '/pokemon/:id/edit'")
  const detailAt = router.indexOf("path: '/pokemon/:id'")
  assert.ok(editAt > -1 && editAt < detailAt)
  assert.match(router, /name: 'pokemon-edit'/)
  assert.match(form, /serverErrors/)
  assert.match(form, /errors\.name/)
  assert.match(createPage, /err\?\.errors/)
  assert.match(edit, /PokemonForm/)
  assert.match(edit, /err\?\.errors/)
  assert.match(detail, /window\.confirm/)
  assert.match(detail, /remove\(/)
})

test('M2 point 9: Vite proxies /api to the Express port in dev and preview', () => {
  const vite = readFileSync(path.join(srcRoot, '../vite.config.js'), 'utf8')
  assert.match(vite, /proxy/)
  assert.match(vite, /['"]\/api['"]/)
  assert.match(vite, /localhost:3000/)
  assert.match(vite, /preview/)
})

test('M2 points 4 and 8: no PokéAPI URL in the Pokémon feature, .env is gitignored', () => {
  const files = [
    'features/pokemon/pokemon.api.js',
    'features/pokemon/api/config.js',
    'features/pokemon/api/list-pokemon.js',
    'features/pokemon/api/get-pokemon.js',
    'features/pokemon/api/write-pokemon.js',
    'features/pokemon/pages/PokemonListPage.vue',
    'features/pokemon/pages/PokemonDetailPage.vue',
    'features/pokemon/pages/PokemonCreatePage.vue',
    'features/pokemon/pages/PokemonEditPage.vue',
    'features/pokemon/components/PokemonForm.vue',
  ]
  for (const file of files) {
    assert.doesNotMatch(source(file), /pokeapi\.co/, file)
  }
  assert.match(repo('.gitignore'), /^\.env$/m)
  assert.match(repo('server/.env.example'), /MONGODB_URI/)
})

test('M2 point 11: README has run steps, endpoints, M1 corrections, and the AI declaration', () => {
  const readme = repo('README.md')
  assert.match(readme, /npm run seed/)
  assert.match(readme, /cd server/)
  assert.match(readme, /\/api\/pokemon/)
  assert.match(readme, /O que corrigimos do M1/)
  assert.match(readme, /Declaração de IA/)
  assert.match(readme, /GET/)
  assert.match(readme, /POST/)
  assert.match(readme, /PUT/)
  assert.match(readme, /DELETE/)
})
