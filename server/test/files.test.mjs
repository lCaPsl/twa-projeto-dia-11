import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, assert } from './harness.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const serverRoot = path.resolve(here, '..')
const repoRoot = path.resolve(serverRoot, '..')

function read(rel) {
  return readFileSync(path.join(serverRoot, rel), 'utf8')
}

test('point 1: the Mongoose schema has types, timestamps, and required trimmed fields', () => {
  const model = read('src/entities/pokemon/model.js')
  assert.match(model, /timestamps:\s*true/)
  assert.match(model, /required:\s*true/)
  assert.match(model, /trim:\s*true/)
  assert.doesNotMatch(model, /Ability/)
})

test('point 2: the router exposes list, get, create, update, and remove', () => {
  const router = read('src/entities/pokemon/router.js')
  assert.match(router, /pokemonRouter\.get\('\/'/)
  assert.match(router, /pokemonRouter\.get\('\/:id'/)
  assert.match(router, /pokemonRouter\.post\('\/'/)
  assert.match(router, /pokemonRouter\.put\('\/:id'/)
  assert.match(router, /pokemonRouter\.delete\('\/:id'/)
  assert.doesNotMatch(router, /ability/)
  assert.match(router, /q/)
  assert.match(router, /page/)
})

test('points 6 and 8: seed has at least 10 unique names and .env stays out of git', () => {
  const rows = JSON.parse(read('data/pokemon.json'))
  const names = rows.map((row) => row.name)
  assert.ok(rows.length >= 10, `seed has ${rows.length} rows`)
  assert.equal(new Set(names).size, names.length)
  const seed = read('src/seed.js')
  assert.match(seed, /findOneAndUpdate/)
  assert.match(seed, /upsert:\s*true/)
  const example = read('.env.example')
  assert.match(example, /PORT=3000/)
  assert.match(example, /MONGODB_URI=mongodb:\/\/127\.0\.0\.1:27017\//)
  const ignore = readFileSync(path.join(repoRoot, '.gitignore'), 'utf8')
  assert.match(ignore, /^\.env$/m)
})

test('point 10: manage TUI seeds, starts Express and Vite, and has a production build', () => {
  const environment = readFileSync(path.join(repoRoot, 'scripts/manage-environment.mjs'), 'utf8')
  const consoleUi = readFileSync(path.join(repoRoot, 'scripts/manage-console.mjs'), 'utf8')
  assert.match(environment, /isMongoDbListening/)
  assert.match(environment, /startDatabaseInstance/)
  assert.match(environment, /startApiServer/)
  assert.match(environment, /startFrontendDevServer/)
  assert.match(environment, /deployDevelopmentStack/)
  assert.match(environment, /deployProductionStack/)
  assert.match(environment, /run', 'seed'/)
  assert.match(environment, /run', 'dev'/)
  assert.match(environment, /run', 'manage'/)
  assert.match(environment, /run', 'build'/)
  assert.match(environment, /NODE_ENV/)
  assert.match(consoleUi, /submenuIds/)
  assert.match(consoleUi, /actionHandlers/)
  assert.match(consoleUi, /Stack/)
  assert.match(consoleUi, /Database/)
  assert.match(consoleUi, /Frontend/)
  const app = read('src/app.js')
  assert.match(app, /production/)
  assert.match(app, /client\/dist/)
  const ps1 = readFileSync(path.join(repoRoot, 'manage.ps1'), 'utf8')
  assert.match(ps1, /manage-console\.mjs/)
})

test('point 7: entity APIs are mounted, MONGODB_URI is read once, and unknown routes are JSON', () => {
  const app = read('src/app.js')
  const config = read('src/config.js')
  const server = read('src/server.js')
  const seed = read('src/seed.js')
  assert.match(app, /app\.use\('\/api\/pokemon'/)
  assert.match(app, /app\.use\('\/api\/items'/)
  assert.match(app, /app\.use\('\/api\/moves'/)
  assert.doesNotMatch(app, /\/api\/abilities/)
  assert.match(app, /errorHandler/)
  assert.match(app, /notFound/)
  assert.match(config, /process\.env\.MONGODB_URI/)
  assert.doesNotMatch(server, /process\.env\.MONGODB_URI/)
  assert.doesNotMatch(seed, /process\.env\.MONGODB_URI/)
  assert.match(server, /mongoose\.connect\(config\.mongoUri/)
  assert.match(seed, /mongoose\.connect\(config\.mongoUri/)
  assert.match(server, /config\.port/)
})

test('Moves seed contains every move referenced by the Items seed', () => {
  const moves = JSON.parse(read('data/moves.json'))
  const items = JSON.parse(read('data/items.json'))
  const names = new Set(moves.map((move) => move.name))
  assert.ok(moves.length >= 10)
  assert.equal(names.size, moves.length)
  for (const { moveName } of items) {
    if (moveName) assert.ok(names.has(moveName), `${moveName} must be seeded`)
  }
  const seed = read('src/seed.js')
  assert.ok(seed.indexOf('seedMoves') < seed.indexOf('seedItems'))
})
