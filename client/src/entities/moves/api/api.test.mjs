import assert from 'node:assert/strict'
import { listPokemons } from './api.js'

const calls = []
globalThis.fetch = async (url) => {
  const parsed = new URL(String(url), 'http://localhost')
  calls.push(parsed)
  const page = Number(parsed.searchParams.get('page'))
  const payload = page === 1
    ? {
        count: 51,
        page: 1,
        pages: 2,
        results: [{ id: '64f1a2b3c4d5e6f7a8b9c0d1', name: 'bulbasaur' }],
      }
    : {
        count: 51,
        page: 2,
        pages: 2,
        results: [{ id: '64f1a2b3c4d5e6f7a8b9c0d2', name: 'ivysaur' }],
      }
  return new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } })
}

assert.deepEqual(await listPokemons(), [
  { id: '64f1a2b3c4d5e6f7a8b9c0d1', name: 'bulbasaur' },
  { id: '64f1a2b3c4d5e6f7a8b9c0d2', name: 'ivysaur' },
])
assert.deepEqual(calls.map((url) => url.searchParams.get('page')), ['1', '2'])
assert.ok(calls.every((url) => url.pathname === '/api/pokemon' && url.searchParams.get('limit') === '50'))

console.log('Moves Pokémon selector API test passed')
