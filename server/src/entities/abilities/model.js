import mongoose from 'mongoose'

const abilitySchema = new mongoose.Schema(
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
    abilityNumber: { type: Number, min: 1, unique: true, sparse: true, default: undefined },
    generation: { type: String, trim: true, default: '' },
    isMainSeries: { type: Boolean, default: true },
    effect: { type: String, trim: true, maxlength: 5000, default: '' },
    shortEffect: { type: String, trim: true, maxlength: 1000, default: '' },
    pokemons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Pokemon' }],
  },
  {
    timestamps: true,
    collection: 'abilities',
    toJSON: { virtuals: true, versionKey: false },
  },
)

export const Ability = mongoose.models.Ability ?? mongoose.model('Ability', abilitySchema)