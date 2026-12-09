// Action: paginated Pokémon list. Callers pass a 1-based page, as in the coursework.
import { getJSON } from '../../../shared/api/get-json.js'
import { DEFAULT_LIMIT } from './config.js'
import { createLogger } from '../../../app/development/index.js'
import { localSummaries } from './local.js'
import { parseList } from './parse.js'
import { pokemonListUrl } from './safe.js'

const log = createLogger('list', { core: true })

const MAX_PAGE = 10_000

export async function listPokemon(page = 1, signal) {
  const n = Number(page)
  if (!Number.isSafeInteger(n) || n < 1 || n > MAX_PAGE) {
    throw new Error(`page must be an integer from 1 to ${MAX_PAGE}`)
  }
  const offset = (n - 1) * DEFAULT_LIMIT
  const url = pokemonListUrl(DEFAULT_LIMIT, offset)
  log.log('list:start', { page: n, limit: DEFAULT_LIMIT, offset })
  try {
    const parsed = parseList(await getJSON(url, { signal }))
    const pages = Math.max(1, Math.ceil(parsed.count / DEFAULT_LIMIT) || 1)
    const mine = n === 1 ? localSummaries() : []
    const result = {
      count: parsed.count,
      page: n,
      pages,
      results: [...mine, ...parsed.results],
    }
    const from = mine.length && parsed.results.length ? 'local+online' : mine.length ? 'local' : 'online'
    log.log('list:ok', {
      count: result.count,
      page: n,
      pages,
      results: result.results.length,
      local: mine.length,
      from,
    })
    return result
  } catch (err) {
    if (err?.name !== 'AbortError') log.error('list:fail', err?.message || err)
    throw err
  }
}
