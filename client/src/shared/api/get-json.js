// @ts-check
// get-json.js: fetch used by the Pokémon group API calls.
// Ficha 11 verbs (GET, POST, PUT, DELETE) share one request path.
// The optional second argument keeps AbortSignal and the 10s timeout.
// JSON comes back as unknown. Callers parse it with the Pokémon schema.

import { createLogger } from '../../app/development/index.js'

const log = createLogger('http', { core: true })

const DEFAULT_TIMEOUT_MS = 10_000

/**
 * @typedef {{ signal?: AbortSignal, timeoutMs?: number }} RequestOptions
 * @typedef {{ error?: string, errors?: Record<string, string> | null }} ErrorBody
 */

export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {unknown} body
   * @param {string} url
   */
  constructor(status, body, url) {
    const record = body && typeof body === 'object' ? /** @type {ErrorBody} */ (body) : null
    super(record?.error ?? `HTTP ${status}`)
    this.name = 'ApiError'
    /** @type {number} */
    this.status = status
    /** @type {Record<string, string> | null} */
    this.errors = record?.errors ?? null
    /** @type {string} */
    this.url = url
  }
}

/**
 * @param {string} method
 * @param {string} url
 * @param {unknown} [body]
 * @param {RequestOptions} [options]
 * @returns {Promise<unknown>}
 */
async function request(method, url, body, { signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error('Request timeout')), timeoutMs)

  const onExternalAbort = () => controller.abort(signal?.reason)
  if (signal) {
    if (signal.aborted) controller.abort(signal.reason)
    else signal.addEventListener('abort', onExternalAbort, { once: true })
  }

  log.log('http:start', { method, url })

  try {
    const res = await fetch(url, {
      method,
      signal: controller.signal,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (res.status === 204) {
      log.log('http:ok', { status: 204, url })
      return null
    }

    const header = res.headers?.get?.('content-type')
    if (header != null && !header.includes('application/json')) {
      if (!res.ok) throw new ApiError(res.status, null, url)
      throw new Error('Invalid JSON response')
    }

    /** @type {unknown} */
    let data
    try {
      data = await res.json()
    } catch {
      throw new Error('Invalid JSON response')
    }
    if (!res.ok) throw new ApiError(res.status, data, url)
    log.log('http:ok', { status: res.status, url, body: data })
    return data
  } catch (err) {
    const name = err instanceof Error ? err.name : ''
    if (name === 'AbortError' || controller.signal.aborted) {
      const reason = controller.signal.reason
      const msg = reason instanceof Error ? reason.message : 'Request aborted'
      const abortErr = new Error(msg)
      abortErr.name = 'AbortError'
      log.log('http:abort', { url, reason: msg })
      throw abortErr
    }
    const message = err instanceof Error ? err.message : String(err)
    log.error('http:fail', { url, reason: message })
    if (err instanceof TypeError) throw new Error('Network error: API unavailable')
    throw err
  } finally {
    clearTimeout(timer)
    if (signal) signal.removeEventListener('abort', onExternalAbort)
  }
}

/**
 * @param {string} url
 * @param {RequestOptions} [options]
 * @returns {Promise<unknown>}
 */
export const getJSON = (url, options) => request('GET', url, undefined, options)

/**
 * @param {string} url
 * @param {unknown} body
 * @param {RequestOptions} [options]
 * @returns {Promise<unknown>}
 */
export const postJSON = (url, body, options) => request('POST', url, body, options)

/**
 * @param {string} url
 * @param {unknown} body
 * @param {RequestOptions} [options]
 * @returns {Promise<unknown>}
 */
export const putJSON = (url, body, options) => request('PUT', url, body, options)

/**
 * @param {string} url
 * @param {RequestOptions} [options]
 * @returns {Promise<unknown>}
 */
export const deleteJSON = (url, options) => request('DELETE', url, undefined, options)
