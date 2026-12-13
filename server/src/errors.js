import { z, ZodError } from 'zod'

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export const notFound = (what = 'not found') => new HttpError(404, what)

export const fieldErrors = (zodError) => {
  const flat = typeof z.flattenError === 'function' ? z.flattenError(zodError) : zodError.flatten()
  return Object.fromEntries(
    Object.entries(flat.fieldErrors ?? {}).map(([field, msgs]) => [field, msgs[0]]),
  )
}

export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) return res.status(400).json({ errors: fieldErrors(err) })
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid JSON body' })
  if (err.name === 'CastError') {
    return res.status(404).json({ error: `pokemon ${err.value} not found` })
  }
  if (err.code === 11000) {
    return res.status(400).json({ errors: { name: 'a Pokémon with this name already exists' } })
  }
  const status = err.status ?? 500
  if (status >= 500) console.error(err)
  res.status(status).json({ error: status >= 500 ? 'internal error' : err.message })
}
