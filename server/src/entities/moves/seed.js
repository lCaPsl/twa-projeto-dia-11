import { readFile } from 'node:fs/promises'
import { Move } from './model.js'

const DATA_FILE = new URL('../../../data/moves.json', import.meta.url)

export async function seedMoves() {
  const rows = JSON.parse(await readFile(DATA_FILE, 'utf8'))
  if (!Array.isArray(rows) || rows.length < 10) {
    throw new Error('server/data/moves.json must list at least 10 moves')
  }

  let upserted = 0
  for (const row of rows) {
    const { name, ...fields } = row
    await Move.updateOne({ name }, { $set: fields, $setOnInsert: { name } }, { upsert: true, runValidators: true })
    upserted += 1
  }
  return upserted
}
