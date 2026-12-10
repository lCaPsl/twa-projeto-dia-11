// Unit: a search key is cleaned or rejected before any request.
import assert from 'node:assert/strict'
import { test, get, parseKey, fetchCalls } from '../support/harness.mjs'

test('accepts a trimmed name or a positive id', () => {
  assert.equal(parseKey('  Bulbasaur '), 'bulbasaur')
  assert.equal(parseKey('25'), '25')
  assert.equal(parseKey('mr-mime'), 'mr-mime')
  assert.equal(parseKey('64f1a2b3c4d5e6f7a8b9c0d1'), '64f1a2b3c4d5e6f7a8b9c0d1')
})

test('rejects an empty search', () => {
  assert.throws(() => parseKey(''), /Enter/)
  assert.throws(() => parseKey('   '), /Enter/)
  assert.throws(() => parseKey(null), /Enter/)
  assert.throws(() => parseKey(undefined), /Enter/)
})

test('rejects a key that could change the request path', async () => {
  const bad = ['../admin', '..', './x', 'a/b', 'a?x=1', 'a#b', 'http://evil', 'javascript:alert(1)', '<script>', '0', '01', '-1']
  for (const value of bad) assert.throws(() => parseKey(value), Error)
  await assert.rejects(() => get('../admin'), Error)
  await assert.rejects(() => get('http://evil.example/p'), Error)
  assert.equal(fetchCalls.length, 0, 'an invalid key must not call fetch')
})
