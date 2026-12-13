import assert from 'node:assert/strict'
import { test, list, fetchCalls, assertGroupApi, setFetch } from '../support/harness.mjs'
import { jsonResponse } from '../support/fixtures.mjs'

test('loads page 2 from /api/pokemon', async () => {
  setFetch(async (url) => {
    assert.match(String(url), /\/api\/pokemon\?page=2/)
    return jsonResponse({
      count: 40,
      page: 2,
      pages: 2,
      results: [{ id: '64f1a2b3c4d5e6f7a8b9c0d1', name: 'spearow' }],
    })
  })
  const page = await list(2)
  assert.equal(page.page, 2)
  assert.equal(page.pages, 2)
  assert.equal(page.count, 40)
  assert.equal(page.results[0].name, 'spearow')
  assert.equal(page.results[0].id, '64f1a2b3c4d5e6f7a8b9c0d1')
  assertGroupApi()
})

test('rejects a list response that has no results array', async () => {
  setFetch(async () => jsonResponse({ count: 1 }))
  await assert.rejects(() => list(), /Unexpected list/)
  assert.equal(fetchCalls.length, 1)
})
