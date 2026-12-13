// Unit: a page number is rejected before any request.
import assert from 'node:assert/strict'
import { test, list, fetchCalls } from '../support/harness.mjs'

test('rejects a page outside 1 to 10000', async () => {
  await assert.rejects(() => list(0), /page/)
  await assert.rejects(() => list(-1), /page/)
  await assert.rejects(() => list(1.5), /page/)
  await assert.rejects(() => list(10001), /page/)
  assert.equal(fetchCalls.length, 0)
})
