// entities/items/move-ref.js — a relação Item → Move (o Move é do Pedro).
// The Item → Move relation (Move is Pedro's entity).
//
// Se o model 'Move' do Pedro já estiver registado (importado no arranque), usa-se esse e nada mais.
// Só se NÃO existir é que se regista, na primeira utilização, um modelo mínimo (name + type) para a
// relação funcionar; assim nunca há dois models 'Move'. · If Pedro's 'Move' model is registered we use
// it. Only when it is missing do we register, lazily, a minimal one so the relation still works.
import mongoose from 'mongoose'

let placeholder = false

export function moveModel() {
  if (mongoose.models.Move) return mongoose.models.Move
  placeholder = true
  const schema = new mongoose.Schema(
    { name: { type: String, required: true, trim: true, unique: true }, type: { type: String, trim: true } },
    { timestamps: true, collection: 'moves' },
  )
  return mongoose.model('Move', schema)
}

export const usingPlaceholderMove = () => placeholder
