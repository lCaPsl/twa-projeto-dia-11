import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { config } from './config.js'
import { errorHandler, notFound } from './errors.js'
import { pokemonRouter } from './entities/pokemon/router.js'
import { itemsRouter } from './entities/items/router.js'
import { movesRouter } from './entities/moves/router.js'
import { abilitiesRouter } from './entities/abilities/router.js'

export const app = express()

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/pokemon', pokemonRouter)
app.use('/api/items', itemsRouter)
app.use('/api/moves', movesRouter)
app.use('/api/abilities', abilitiesRouter)

if (config.env === 'production') {
  const dist = join(dirname(fileURLToPath(import.meta.url)), '../../client/dist')
  if (existsSync(join(dist, 'index.html'))) {
    app.use(express.static(dist))
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) return next()
      if (req.method !== 'GET' && req.method !== 'HEAD') return next()
      res.sendFile(join(dist, 'index.html'))
    })
  }
}

app.use((req, _res, next) => next(notFound(`no route for ${req.method} ${req.originalUrl}`)))
app.use(errorHandler)

