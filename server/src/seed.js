import { readFile } from 'node:fs/promises'
import mongoose from 'mongoose'
import { config } from './config.js'
import { Pokemon } from './entities/pokemon/model.js'
import { seedMoves } from './entities/moves/seed.js'
import { seedItems } from './entities/items/seed.js'
import { seedAbilities } from './entities/abilities/seed.js'

const dataUrl = new URL('../data/pokemon.json', import.meta.url)

await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 })

const rows = JSON.parse(await readFile(dataUrl, 'utf8'))
if (!Array.isArray(rows) || rows.length < 10) {
  throw new Error('server/data/pokemon.json must list at least 10 Pokémon')
}

let upserted = 0
for (const row of rows) {
  const fields = { ...row }
  for (const key of ['abilityName', 'ability', 'description', 'captureRate', 'catchPercent', 'gender', 'evolutions', 'weaknesses']) {
    delete fields[key]
  }
  await Pokemon.findOneAndUpdate(
    { name: fields.name },
    {
      $set: fields,
      $unset: {
        ability: '',
        abilityName: '',
        description: '',
        captureRate: '',
        catchPercent: '',
        gender: '',
        evolutions: '',
        weaknesses: '',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, strict: false },
  )
  upserted += 1
}

console.log(`seed: ${upserted} Pokémon (run again to refresh the same names)`)

console.log(`seed: ${await seedMoves()} Moves (run again to refresh the same names)`)

console.log(`seed: ${await seedItems()} Items (run again to refresh the same names)`)
console.log(`seed: ${await seedAbilities()} Abilities (run again to refresh the same names)`)
await mongoose.disconnect()
