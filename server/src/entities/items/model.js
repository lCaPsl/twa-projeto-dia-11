// entities/items/model.js — o schema Mongoose da entidade Items (Diego).
// The Mongoose schema for the Items entity.
//
// Relação · Relation: um Item pode ensinar UM Move (as TMs/HMs). O Item guarda o ref do Move
// (o lado "um"), e não o Move uma lista de itens. · An Item may teach ONE Move (TMs/HMs): the Item
// holds the ref (the "one" side), not the Move a list of items. A confirmar com o Pedro (Moves):
// o model dele tem de se chamar 'Move'. · To confirm with Pedro (Moves): his model must be named 'Move'.
import mongoose from 'mongoose'

const { Schema } = mongoose

// Os bolsos da PokéAPI (item-pocket). · The PokéAPI item pockets.
export const POCKETS = ['misc', 'medicine', 'pokeballs', 'machines', 'berries', 'mail', 'battle', 'key']

const itemSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'O nome é obrigatório.'],
      trim: true,
      minlength: [2, 'O nome precisa de pelo menos 2 caracteres.'],
      maxlength: [60, 'O nome pode ter no máximo 60 caracteres.'],
      unique: true,
    },
    pocket: {
      type: String,
      required: [true, 'O bolso é obrigatório.'],
      enum: { values: POCKETS, message: `Bolso inválido. Usa um destes: ${POCKETS.join(', ')}.` },
    },
    category: {
      type: String,
      required: [true, 'A categoria é obrigatória.'],
      trim: true,
      maxlength: [60, 'A categoria pode ter no máximo 60 caracteres.'],
    },
    cost: {
      type: Number,
      required: [true, 'O custo é obrigatório.'],
      default: 0,
      min: [0, 'O custo não pode ser negativo.'],
      max: [999999, 'O custo não pode passar de 999999.'],
    },
    effect: {
      type: String,
      trim: true,
      maxlength: [500, 'O efeito pode ter no máximo 500 caracteres.'],
      default: '',
    },
    sprite: {
      type: String,
      trim: true,
      default: '',
      match: [/^(https?:\/\/\S+)?$/, 'O sprite tem de ser um URL http(s).'],
    },
    // a relação: o move que este item ensina (só as TMs/HMs). · the relation: the move this item teaches.
    move: { type: Schema.Types.ObjectId, ref: 'Move', default: null },
  },
  {
    timestamps: true, // createdAt, updatedAt
    // no JSON a lista leva `id` (string) além de `_id`, e sem o __v
    toJSON: { virtuals: true, versionKey: false },
  },
)

export default mongoose.models.Item ?? mongoose.model('Item', itemSchema)
