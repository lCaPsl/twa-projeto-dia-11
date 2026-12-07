const { Schema, model } = require('mongoose');

const abilitySchema = new Schema({
  pokeId: { type: Number, unique: true },
  name: { type: String, required: true, unique: true },
  isMainSeries: Boolean,
  generation: String,
  effect: String,
  shortEffect: String,
  pokemon: [{ type: Schema.Types.ObjectId, ref: 'Pokemon' }],
}, { timestamps: true });

module.exports = model('Ability', abilitySchema);