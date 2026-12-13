import assert from 'node:assert/strict'
import { test, create, get, update, remove, fetchCalls, setFetch } from '../support/harness.mjs'
import { jsonResponse, pokemonDocument } from '../support/fixtures.mjs'

const id = '64f1a2b3c4d5e6f7a8b9c0d9'

test('create posts to /api/pokemon and returns the new id', async () => {
  setFetch(async (url, opts) => {
    assert.equal(String(url), '/api/pokemon')
    assert.equal(opts.method, 'POST')
    const body = JSON.parse(opts.body)
    assert.equal(body.name, ' Homebrew ')
    return jsonResponse(pokemonDocument({ id, name: 'homebrew', pokeNumber: null, types: ['normal'] }), 201)
  })
  const createdId = await create({
    name: ' Homebrew ',
    height: 1,
    weight: 2,
    type: 'normal',
    description: 'Lab mon',
  })
  assert.equal(createdId, id)
  assert.equal(fetchCalls[0][1].method, 'POST')
})

test('update and remove call PUT and DELETE on /api/pokemon/:id', async () => {
  setFetch(async (url, opts) => {
    if (opts.method === 'PUT') {
      assert.equal(String(url), `/api/pokemon/${id}`)
      return jsonResponse(pokemonDocument({ id, name: 'homebrew', pokeNumber: null }))
    }
    assert.equal(opts.method, 'DELETE')
    assert.equal(String(url), `/api/pokemon/${id}`)
    return { ok: true, status: 204, headers: { get: () => null }, json: async () => null }
  })
  const saved = await update(id, { name: 'homebrew', type: 'normal' })
  assert.equal(saved.id, id)
  await remove(id)
  assert.equal(fetchCalls.length, 2)
})

test('get after create uses the group API, not memory', async () => {
  setFetch(async (url) => {
    assert.equal(String(url), `/api/pokemon/${id}`)
    return jsonResponse(pokemonDocument({ id, name: 'homebrew', pokeNumber: null }))
  })
  const saved = await get(id)
  assert.equal(saved.name, 'homebrew')
  assert.equal(saved.local, undefined)
})
