// @ts-check
import { getJSON } from '../../../shared/api/get-json.js'
import { createLogger } from '../../../app/development/index.js'
import { MAX_PAGE, pageNumber, parsePokemonList } from '../../../../../server/src/entities/pokemon/schema.js'
import { BASE } from './config.js'

const log = createLogger('list', { core: true })

/**
 * @param {number} [page]
 * @param {AbortSignal} [signal]
 * @param {string} [q]
 * @returns {Promise<import('../../../../../server/src/entities/pokemon/schema.js').PokemonList>}
 */
export async function listPokemon(page = 1, signal, q) {
  const n = pageNumber(page)
  if (n == null) throw new Error(`page must be an integer from 1 to ${MAX_PAGE}`)
  const params = new URLSearchParams({ page: String(n) })
  if (q) params.set('q', String(q))
  const url = `${BASE}?${params}`
  log.log('list:start', { page: n, q: q || null })
  try {
    const listed = parsePokemonList(await getJSON(url, { signal }))
    log.log('list:ok', { count: listed.count, page: listed.page, pages: listed.pages })
    return listed
  } catch (err) {
    const name = err instanceof Error ? err.name : ''
    if (name !== 'AbortError') log.error('list:fail', err instanceof Error ? err.message : String(err))
    throw err
  }
}
