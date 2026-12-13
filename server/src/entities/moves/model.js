import mongoose from 'mongoose'

export const MOVE_TYPES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
]

const moveSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 60,
      unique: true,
    },
    moveNumber: { type: Number, min: 1, unique: true, sparse: true, default: undefined },
    type: { type: String, required: true, enum: MOVE_TYPES },
    damageClass: { type: String, required: true, enum: ['physical', 'special', 'status'] },
    power: { type: Number, min: 0, default: null },
    accuracy: { type: Number, min: 0, max: 100, default: null },
    pp: { type: Number, min: 0, default: null },
    priority: { type: Number, min: -8, max: 8, default: 0 },
    effect: { type: String, trim: true, maxlength: 5000, default: '' },
    pokemons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Pokemon' }],
  },
  {
    timestamps: true,
    collection: 'moves',
    toJSON: { virtuals: true, versionKey: false },
  },
)

export const Move = mongoose.models.Move ?? mongoose.model('Move', moveSchema)
