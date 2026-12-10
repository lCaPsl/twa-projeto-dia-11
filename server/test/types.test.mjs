import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from './harness.mjs'

test('the Pokémon data path typechecks under strict JSDoc', () => {
  const require = createRequire(import.meta.url)
  const tsc = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin', 'tsc')
  const config = fileURLToPath(new URL('../tsconfig.json', import.meta.url))
  try {
    execFileSync(process.execPath, [tsc, '--pretty', 'false', '--noEmit', '-p', config], {
      cwd: fileURLToPath(new URL('..', import.meta.url)),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (err) {
    const detail = `${err.stdout || ''}${err.stderr || ''}`.trim()
    throw new Error(detail || err.message)
  }
})
