// getJSON — o fetch das Fichas 01–04: res.ok + JSON, lança em caso de erro.
// The fetch from Fichas 01–04. Every entity uses this function.
// Optional: AbortSignal + timeout (default 10s). Backward-compatible with getJSON(url).
// M2 (Diego): também aceita method e body (POST/PUT/DELETE com JSON); os erros da API trazem .status e .errors;
// 204 devolve null. · M2: also takes method and body; API errors carry .status and .errors; 204 gives null.

const DEFAULT_TIMEOUT_MS = 10_000
const HTTP_PREFIX = '[HTTP]'

function httpDebug() {
  try {
    return Boolean(import.meta.env?.DEV)
  } catch {
    return false
  }
}

function shortUrl(url) {
  try {
    const u = new URL(url, typeof location !== 'undefined' ? location.origin : 'http://local')
    return u.pathname + u.search
  } catch {
    return String(url)
  }
}

export async function getJSON(url, { signal, timeoutMs = DEFAULT_TIMEOUT_MS, method = 'GET', body } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error('Request timeout')), timeoutMs)

  const onExternalAbort = () => controller.abort(signal?.reason)
  if (signal) {
    if (signal.aborted) controller.abort(signal.reason)
    else signal.addEventListener('abort', onExternalAbort, { once: true })
  }

  if (httpDebug()) console.log(HTTP_PREFIX, '→', shortUrl(url))

  try {
    const init = { method, signal: controller.signal }
    if (body !== undefined) {
      init.headers = { 'Content-Type': 'application/json' }
      init.body = JSON.stringify(body)
    }
    const res = await fetch(url, init)
    if (!res.ok) {
      // a nossa API responde { error } (404) ou { errors: { campo: mensagem } } (400)
      let payload = null
      try {
        payload = await res.json()
      } catch {
        /* sem corpo JSON (ex.: API pública) */
      }
      const failure = new Error(payload?.error ?? `HTTP ${res.status}`)
      failure.status = res.status
      failure.errors = payload?.errors
      throw failure
    }
    if (res.status === 204) return null
    let data
    try {
      data = await res.json()
    } catch {
      throw new Error('Invalid JSON response')
    }
    if (httpDebug()) console.log(HTTP_PREFIX, '←', res.status, shortUrl(url))
    return data
  } catch (err) {
    if (err?.name === 'AbortError' || controller.signal.aborted) {
      const reason = controller.signal.reason
      const msg = reason instanceof Error ? reason.message : 'Request aborted'
      const abortErr = new Error(msg)
      abortErr.name = 'AbortError'
      if (httpDebug()) console.log(HTTP_PREFIX, '✖ abort', shortUrl(url), msg)
      throw abortErr
    }
    if (httpDebug()) console.warn(HTTP_PREFIX, '✖', shortUrl(url), err?.message || err)
    if (err instanceof TypeError) throw new Error('Network error — API unavailable')
    throw err
  } finally {
    clearTimeout(timer)
    if (signal) signal.removeEventListener('abort', onExternalAbort)
  }
}
