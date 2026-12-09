// get-json.js: fetch used by the Pokémon list and detail calls.
// Ficha 11 verbs (GET, POST, PUT, DELETE) share one request path.
// The optional second argument keeps AbortSignal and the 10s timeout.

import { createLogger } from '../../app/development/index.js'

const log = createLogger('http', { core: true })

const DEFAULT_TIMEOUT_MS = 10_000

export class ApiError extends Error {
  constructor(status, body, url) {
    super(body?.error ?? `HTTP ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.errors = body?.errors ?? null
    this.url = url
  }
}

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
    if (err?.name === 'AbortError' || controller.signal.aborted) {
      const reason = controller.signal.reason
      const msg = reason instanceof Error ? reason.message : 'Request aborted'
      const abortErr = new Error(msg)
      abortErr.name = 'AbortError'
      log.log('http:abort', { url, reason: msg })
      throw abortErr
    }
    log.error('http:fail', { url, reason: err?.message || err })
    if (err instanceof TypeError) throw new Error('Network error: API unavailable')
    throw err
  } finally {
    clearTimeout(timer)
    if (signal) signal.removeEventListener('abort', onExternalAbort)
  }
}

export const getJSON = (url, options) => request('GET', url, undefined, options)
export const postJSON = (url, body, options) => request('POST', url, body, options)
export const putJSON = (url, body, options) => request('PUT', url, body, options)
export const deleteJSON = (url, options) => request('DELETE', url, undefined, options)
