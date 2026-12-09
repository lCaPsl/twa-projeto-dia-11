// Decide what a screen should show after a failed load.
// null = this request was superseded; leave the screen state alone.

export function loadFailure(err, signal) {
  if (signal?.aborted) return null
  const message = err?.message || 'Request failed'
  if (message === 'Request timeout') return 'Request timed out. Try again.'
  return message
}
