// entities/items/seed.js — os dados iniciais de Items, lidos de server/data/items.json.
// Initial Items data, read from server/data/items.json.
// Idempotente: faz upsert pelo nome (índice unique), por isso correr duas vezes não duplica nada.
import { readFile } from 'node:fs/promises'
import Item from './model.js'
import { moveModel, usingPlaceholderMove } from './move-ref.js'

const DATA_FILE = new URL('../../../data/items.json', import.meta.url)

export async function seedItems() {
  const raw = JSON.parse(await readFile(DATA_FILE, 'utf8'))
  if (!Array.isArray(raw) || raw.length < 10) throw new Error('server/data/items.json tem de ter pelo menos 10 itens')
  const Move = moveModel()
  let upserted = 0

  for (const { moveName, ...data } of raw) {
    // as TMs apontam para um move pelo nome; resolve-se para o _id do Move
    if (moveName) {
      let move = await Move.findOne({ name: moveName }).select('_id')
      // só com o modelo mínimo (o Moves do Pedro ainda não existe) é que criamos o move em falta
      if (!move && usingPlaceholderMove()) {
        move = await Move.findOneAndUpdate({ name: moveName }, { $set: { name: moveName } }, { upsert: true, new: true })
      }
      data.move = move?._id ?? null
    }
    await Item.updateOne({ name: data.name }, { $set: data }, { upsert: true, runValidators: true })
    upserted += 1
  }
  return upserted
}
