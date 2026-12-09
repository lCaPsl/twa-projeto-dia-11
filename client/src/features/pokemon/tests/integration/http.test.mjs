// Integration: the shared HTTP helper, with fetch mocked.
import assert from 'node:assert/strict'
import { test, get, getJSON, postJSON, setFetch } from '../support/harness.mjs'
import { POKE_HOST, jsonResponse, textResponse } from '../support/fixtures.mjs'

test('reports http 404', async () => {
  setFetch(async () => jsonResponse({}, 404))
  await assert.rejects(() => get('missingno'), /HTTP 404/)
})

test('reports http 500', async () => {
  setFetch(async () => jsonResponse({}, 500))
  await assert.rejects(() => get('1'), /HTTP 500/)
})

test('sends json on post and keeps field errors', async () => {
  setFetch(async (_url, opts) => {
    assert.equal(opts.method, 'POST')
    assert.equal(opts.headers['Content-Type'], 'application/json')
    assert.equal(opts.body, JSON.stringify({ name: '' }))
    return {
      ok: false,
      status: 400,
      headers: { get: (name) => (name === 'content-type' ? 'application/json' : null) },
      json: async () => ({ errors: { name: 'required' } }),
    }
  })
  await assert.rejects(
    () => postJSON(`${POKE_HOST}pokemon`, { name: '' }),
    (err) => err.status === 400 && err.errors?.name === 'required' && /HTTP 400/.test(err.message),
  )
})

test('reports invalid json', async () => {
  setFetch(async () => textResponse())
  await assert.rejects(() => getJSON(`${POKE_HOST}pokemon/1`), /Invalid JSON/)
})

test('reports a network failure', async () => {
  setFetch(async () => {
    throw new TypeError('Failed to fetch')
  })
  await assert.rejects(() => getJSON(`${POKE_HOST}pokemon/1`), /Network error/)
})

test('stops when the request is aborted', async () => {
  const controller = new AbortController()
  setFetch(async (_url, opts) =>
    new Promise((_resolve, reject) => {
      opts.signal.addEventListener('abort', () => {
        const error = new Error('aborted')
        error.name = 'AbortError'
        reject(error)
      })
    }))
  const pending = getJSON(`${POKE_HOST}pokemon/1`, { signal: controller.signal })
  controller.abort()
  await assert.rejects(pending, (err) => err.name === 'AbortError')
})

test('stops when the request times out', async () => {
  setFetch(async (_url, opts) =>
    new Promise((_resolve, reject) => {
      opts.signal.addEventListener('abort', () => {
        const error = new Error('aborted')
        error.name = 'AbortError'
        reject(error)
      })
    }))
  await assert.rejects(
    () => getJSON(`${POKE_HOST}pokemon/1`, { timeoutMs: 30 }),
    (err) => err.name === 'AbortError' && /timeout/i.test(err.message),
  )
})
