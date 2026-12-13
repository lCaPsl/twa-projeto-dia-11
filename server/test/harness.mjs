import assert from 'node:assert/strict'
import { app } from '../src/app.js'

export const tests = []

export function test(name, fn) {
  tests.push({ name, fn })
}

export async function listen() {
  const server = await new Promise((resolve, reject) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
    s.on('error', reject)
  })
  const { port } = server.address()
  return { server, base: `http://127.0.0.1:${port}` }
}

export async function json(res) {
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : null
  } catch {
    return text
  }
}

export { assert }
