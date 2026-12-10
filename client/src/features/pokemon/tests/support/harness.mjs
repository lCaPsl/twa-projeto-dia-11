// Shared runner for Pokémon tests. Installs a fetch mock before the API loads.
import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const apiUrl = pathToFileURL(path.join(here, '../../pokemon.api.js')).href
const httpUrl = pathToFileURL(path.join(here, '../../../../shared/api/get-json.js')).href

export const fetchCalls = []
let fetchImpl = null

globalThis.fetch = (...args) => {
  fetchCalls.push(args)
  if (!fetchImpl) throw new Error('fetch mock not set')
  return fetchImpl(...args)
}

export function setFetch(fn) {
  fetchImpl = fn
}

export function resetFetch() {
  fetchImpl = null
  fetchCalls.length = 0
}

const api = await import(apiUrl)
const http = await import(httpUrl)

export const { list, get, parseKey, create, update, remove } = api
export const { getJSON, postJSON } = http

export const API_BASE = '/api/pokemon'

export function assertGroupApi(urlPrefix = API_BASE) {
  for (const [url] of fetchCalls) {
    assert.ok(String(url).startsWith(urlPrefix), `expected ${urlPrefix}, got: ${url}`)
  }
}

const tests = []

export function test(name, fn) {
  tests.push({ name, fn })
}

export async function runRegistered() {
  let passed = 0
  for (const { name, fn } of tests) {
    resetFetch()
    try {
      await fn()
      passed += 1
      console.log('ok -', name)
    } catch (err) {
      console.error('FAIL -', name)
      console.error(err)
      process.exitCode = 1
    }
  }
  return passed
}
