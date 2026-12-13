// @ts-check
import { getJSON } from '../../../shared/api/get-json.js'
import { createLogger } from '../../../app/development/index.js'
import { parsePokemonDocument } from '../../../../../server/src/entities/pokemon/schema.js'
import { BASE } from './config.js'
import { parseKey } from './parse-key.js'

const log = createLogger('get', { core: true })

/**
 * @param {unknown} key
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import('../../../../../server/src/entities/pokemon/schema.js').PokemonDocument>}
 */
export async function getPokemon(key, { signal } = {}) {
  const pathKey = parseKey(key)
  const url = `${BASE}/${encodeURIComponent(pathKey)}`
  log.log('get:start', { key: pathKey })
  try {
    const pokemon = parsePokemonDocument(await getJSON(url, { signal }))
    log.log('get:ok', { id: pokemon.id, name: pokemon.name })
    return pokemon
  } catch (err) {
    const name = err instanceof Error ? err.name : ''
    if (name !== 'AbortError') {
      log.error('get:fail', { key: pathKey, message: err instanceof Error ? err.message : String(err) })
    }
    throw err
  }
}
