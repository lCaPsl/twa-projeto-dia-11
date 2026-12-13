import mongoose from 'mongoose'

const statSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    value: { type: Number, default: null },
  },
  { _id: false },
)

const pokemonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, lowercase: true },
    pokeNumber: { type: Number, min: 1, default: null },
    types: { type: [String], default: [] },
    height: { type: Number, min: 0, default: null },
    weight: { type: Number, min: 0, default: null },
    sprite: { type: String, default: null },
    spriteShiny: { type: String, default: null },
    stats: { type: [statSchema], default: [] },
    statsTotal: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true, collection: 'pokemons' },
)

export const Pokemon = mongoose.models.Pokemon ?? mongoose.model('Pokemon', pokemonSchema)
