import { test, assert, listen, json } from './harness.mjs'

const { server, base } = await listen()

test('point 7: GET /api/health returns JSON', async () => {
  const res = await fetch(`${base}/api/health`)
  assert.equal(res.status, 200)
  assert.equal((await res.json()).ok, true)
})

test('point 7: an unknown route is 404 JSON, never HTML', async () => {
  const res = await fetch(`${base}/api/nada`)
  const body = await json(res)
  assert.equal(res.status, 404)
  assert.equal(typeof body.error, 'string')
  assert.match(body.error, /no route/)
  const type = res.headers.get('content-type') || ''
  assert.match(type, /json/)
  assert.doesNotMatch(await Promise.resolve(JSON.stringify(body)), /<html/i)
})

test('point 3: POST /api/pokemon with an empty body is 400 { errors }', async () => {
  const res = await fetch(`${base}/api/pokemon`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
  const body = await json(res)
  assert.equal(res.status, 400)
  assert.equal(typeof body.errors, 'object')
  assert.equal(typeof body.errors.name, 'string')
})

test('point 3: POST /api/pokemon with a bad name and height lists those fields', async () => {
  const res = await fetch(`${base}/api/pokemon`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '../admin', height: 'free', foo: 1, id: 1 }),
  })
  const body = await json(res)
  assert.equal(res.status, 400)
  assert.equal(typeof body.errors.name, 'string')
  assert.equal(typeof body.errors.height, 'string')
  assert.equal(body.errors.foo, undefined)
})

test('point 3: GET /api/pokemon?page=abc is 400 { errors.page }', async () => {
  const res = await fetch(`${base}/api/pokemon?page=abc`)
  const body = await json(res)
  assert.equal(res.status, 400)
  assert.equal(typeof body.errors.page, 'string')
})

test('Moves reject invalid input before attempting a MongoDB write', async () => {
  const res = await fetch(`${base}/api/moves`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '../admin', type: 'unknown', damageClass: 'other' }),
  })
  const body = await json(res)
  assert.equal(res.status, 400)
  assert.equal(typeof body.errors.name, 'string')
  assert.equal(typeof body.errors.type, 'string')
  assert.equal(typeof body.errors.damageClass, 'string')
})

test('Moves reject an invalid page query before attempting a MongoDB read', async () => {
  const res = await fetch(`${base}/api/moves?page=abc`)
  const body = await json(res)
  assert.equal(res.status, 400)
  assert.equal(typeof body.errors.page, 'string')
})

test('point 3: invalid JSON body is 400 JSON, not 500', async () => {
  const res = await fetch(`${base}/api/pokemon`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ oops',
  })
  const body = await json(res)
  assert.equal(res.status, 400)
  assert.equal(typeof body.error, 'string')
})

export async function closeHttp() {
  await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())))
}
