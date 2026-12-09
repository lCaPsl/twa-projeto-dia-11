// Integration: one list page, with fetch mocked.
import assert from 'node:assert/strict'
import { test, list, fetchCalls, assertOnlyPokeApiHost, setFetch } from '../support/harness.mjs'
import { POKE_HOST, jsonResponse } from '../support/fixtures.mjs'

test('loads page 2 from pokeapi with limit 20 and offset 20', async () => {
  setFetch(async (url) => {
    assert.match(String(url), /limit=20&offset=20/)
    return jsonResponse({
      count: 1302,
      next: null,
      previous: null,
      results: [{ name: 'spearow', url: `${POKE_HOST}pokemon/21/` }],
    })
  })
  const page = await list(2)
  assert.equal(page.page, 2)
  assert.equal(page.pages, 66)
  assert.equal(page.count, 1302)
  assert.equal(page.results[0].name, 'spearow')
  assert.equal(page.results[0].id, 21)
  assertOnlyPokeApiHost(POKE_HOST)
})

test('rejects a list response that has no results array', async () => {
  setFetch(async () => jsonResponse({ count: 1 }))
  await assert.rejects(() => list(), /Unexpected list/)
  assert.equal(fetchCalls.length, 1)
})
