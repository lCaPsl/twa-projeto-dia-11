import mongoose from 'mongoose'
import { app } from './app.js'
import { config } from './config.js'

await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 })
const server = app.listen(config.port, () => {
  console.log(`http://localhost:${config.port} (${config.env})`)
})
server.on('error', (err) => {
  const message = err?.code === 'EADDRINUSE'
    ? `Port ${config.port} is already in use.`
    : err?.message || String(err)
  console.error(message)
  process.exit(1)
})
