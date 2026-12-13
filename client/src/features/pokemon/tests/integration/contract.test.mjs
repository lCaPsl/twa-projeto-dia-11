import assert from 'node:assert/strict'
import { test, get, list, update, setFetch } from '../support/harness.mjs'
import { jsonResponse, pokemonDocument } from '../support/fixtures.mjs'

test('get, list, and update return the payload unchanged', async () => {
  const document = pokemonDocument()
  const page = {
    count: 1,
    page: 1,
    pages: 1,
    results: [{ id: document.id, name: document.name }],
  }

  setFetch(async () => jsonResponse(document))
  assert.deepEqual(await get(document.name), document)

  setFetch(async () => jsonResponse(page))
  assert.deepEqual(await list(1), page)

  setFetch(async () => jsonResponse(document))
  assert.deepEqual(await update(document.id, { name: document.name, type: 'grass' }), document)
})

test('a missing field or a string in a number field is rejected', async () => {
  const document = pokemonDocument()
  const { height: _height, ...withoutHeight } = document
  setFetch(async () => jsonResponse(withoutHeight))
  await assert.rejects(() => get(document.name), /Unexpected Pokémon response/)

  setFetch(async () => jsonResponse(pokemonDocument({ height: '7' })))
  await assert.rejects(() => get(document.name), /Unexpected Pokémon response/)
})
