// @ts-check
import { deleteJSON, postJSON, putJSON } from '../../../shared/api/get-json.js'
import { createLogger } from '../../../app/development/index.js'
import { parsePokemonDocument } from '../../../../../server/src/entities/pokemon/schema.js'
import { BASE } from './config.js'
import { parseKey } from './parse-key.js'

const log = createLogger('write', { core: true })

/**
 * @param {import('../../../../../server/src/entities/pokemon/schema.js').PokemonWriteBody | null | undefined} draft
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<string>}
 */
export async function createPokemon(draft, { signal } = {}) {
  parseKey(draft?.name)
  log.log('create:start', { name: draft?.name })
  const created = parsePokemonDocument(await postJSON(BASE, draft, { signal }))
  log.log('create:ok', { id: created.id, name: created.name })
  return created.id
}

/**
 * @param {unknown} id
 * @param {import('../../../../../server/src/entities/pokemon/schema.js').PokemonWriteBody | null | undefined} draft
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import('../../../../../server/src/entities/pokemon/schema.js').PokemonDocument>}
 */
export async function updatePokemon(id, draft, { signal } = {}) {
  const pathKey = parseKey(id)
  log.log('update:start', { id: pathKey })
  const saved = parsePokemonDocument(await putJSON(`${BASE}/${encodeURIComponent(pathKey)}`, draft, { signal }))
  log.log('update:ok', { id: saved.id })
  return saved
}

/**
 * @param {unknown} id
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<void>}
 */
export async function removePokemon(id, { signal } = {}) {
  const pathKey = parseKey(id)
  log.log('remove:start', { id: pathKey })
  await deleteJSON(`${BASE}/${encodeURIComponent(pathKey)}`, { signal })
  log.log('remove:ok', { id: pathKey })
}
