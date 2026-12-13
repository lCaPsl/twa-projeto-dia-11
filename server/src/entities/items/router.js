// entities/items/router.js — o CRUD completo de Items. Montado em /api/items (ver app.js).
// The full CRUD for Items. Mounted at /api/items (see app.js).
//
//   GET    /api/items?page=1&limit=20&q=ball&pocket=pokeballs   → 200 { count, page, pageSize, results }
//   GET    /api/items/:id                                       → 200 item (com o move resolvido) | 404
//   POST   /api/items                                           → 201 item | 400 { errors }
//   PUT    /api/items/:id                                       → 200 item | 400 { errors } | 404
//   DELETE /api/items/:id                                       → 204 | 404
//
// Erros: 400 { errors: { campo: mensagem } } nas validações; 404 { error } (via errors.js do grupo)
// quando o id não existe ou está mal formado. · 400 for validation, 404 for a missing or malformed id.
import { Router } from 'express'
import mongoose from 'mongoose'
import { notFound } from '../../errors.js'
import Item, { POCKETS } from './model.js'
import { moveModel } from './move-ref.js'

export const itemsRouter = Router()

const PAGE_SIZE = 20
const MAX_LIMIT = 50
const ID_RE = /^[0-9a-fA-F]{24}$/ // um _id do MongoDB: 24 caracteres hexadecimais
const POPULATE_MOVE = ['move', 'name type'] // só estes campos do move · only these move fields

// Só estes campos entram a partir do corpo (nada de _id, createdAt, …) e o que falta volta ao valor
// por defeito num PUT. · Only these fields are taken from the body; a PUT resets the missing ones.
const FIELDS = ['name', 'pocket', 'category', 'cost', 'effect', 'sprite', 'move']
const DEFAULTS = { cost: 0, effect: '', sprite: '', move: null }

// ---- erros 400 deste router · this router's 400 errors ----
class FieldErrors extends Error {
  constructor(errors) {
    super('validation')
    this.errors = errors
  }
}

// Converte o que o Mongoose/Mongo lança em { campo: mensagem }; devolve null se não for um erro de dados.
// Turns what Mongoose/Mongo throws into { field: message }; null when it is not a data error.
function toFieldErrors(err) {
  if (err instanceof FieldErrors) return err.errors
  if (err instanceof mongoose.Error.ValidationError) {
    const out = {}
    for (const [field, e] of Object.entries(err.errors)) {
      out[field] = e instanceof mongoose.Error.CastError ? `Valor inválido para "${field}".` : e.message
    }
    return out
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern ?? err.keyValue ?? { name: 1 })[0] ?? 'name'
    return { [field]: 'Já existe um item com este valor.' }
  }
  return null
}

// Envolve um handler: erros de dados → 400; o resto segue para o errorHandler do grupo (404, 500…).
const route = (fn) => async (req, res, next) => {
  try {
    await fn(req, res)
  } catch (err) {
    const errors = toFieldErrors(err)
    if (errors) return res.status(400).json({ errors })
    next(err)
  }
}

const requireId = (id) => {
  if (!ID_RE.test(id)) throw notFound('Item não encontrado.') // id mal formado: 404, nunca 500
  return id
}

function readBody(req) {
  const body = req.body
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new FieldErrors({ body: 'O corpo do pedido tem de ser um objeto JSON.' })
  }
  const data = {}
  for (const field of FIELDS) if (body[field] !== undefined) data[field] = body[field]
  if (data.move === '') data.move = null // o formulário manda '' quando não há move
  return data
}

const toInt = (value, fallback, min) => {
  const n = Number(value)
  return Number.isInteger(n) && n >= min ? n : fallback
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

async function assertMoveExists(move) {
  if (move === null || move === undefined) return
  if (typeof move !== 'string' || !ID_RE.test(move)) throw new FieldErrors({ move: 'Move inválido.' })
  if (!(await moveModel().exists({ _id: move }))) throw new FieldErrors({ move: 'O move indicado não existe.' })
}

// ---- GET / — lista paginada, com ?q (nome) e ?pocket (filtro) ----
itemsRouter.get('/', route(async (req, res) => {
  const page = toInt(req.query.page, 1, 1)
  const limit = Math.min(toInt(req.query.limit, PAGE_SIZE, 1), MAX_LIMIT)

  const filter = {}
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    filter.name = new RegExp(escapeRegExp(req.query.q.trim()), 'i') // escapado: ?q=( não rebenta
  }
  if (req.query.pocket !== undefined) {
    if (!POCKETS.includes(req.query.pocket)) {
      throw new FieldErrors({ pocket: `Bolso inválido. Usa um destes: ${POCKETS.join(', ')}.` })
    }
    filter.pocket = req.query.pocket
  }

  const [count, results] = await Promise.all([
    Item.countDocuments(filter),
    Item.find(filter)
      .sort({ _id: 1 })
      .skip((page - 1) * limit) // linhas antes desta página · rows before this page
      .limit(limit),
  ])
  res.json({ count, page, pageSize: limit, results })
}))

// ---- GET /:id — um item, com o move resolvido por populate ----
itemsRouter.get('/:id', route(async (req, res) => {
  moveModel() // garante que o model 'Move' existe antes do populate
  const item = await Item.findById(requireId(req.params.id)).populate(...POPULATE_MOVE)
  if (!item) throw notFound('Item não encontrado.')
  res.json(item)
}))

// ---- POST / — cria ----
itemsRouter.post('/', route(async (req, res) => {
  const data = readBody(req)
  await assertMoveExists(data.move)
  const item = await Item.create(data) // corre a validação do schema
  res.status(201).location(`/api/items/${item.id}`).json(item)
}))

// ---- PUT /:id — substitui ----
itemsRouter.put('/:id', route(async (req, res) => {
  const id = requireId(req.params.id)
  const data = readBody(req)
  await assertMoveExists(data.move)

  const item = await Item.findById(id)
  if (!item) throw notFound('Item não encontrado.')

  for (const field of FIELDS) item.set(field, data[field] !== undefined ? data[field] : DEFAULTS[field])
  await item.save() // valida outra vez; um campo obrigatório em falta dá 400
  moveModel() // garante que o model 'Move' existe antes do populate
  await item.populate(...POPULATE_MOVE)
  res.json(item)
}))

// ---- DELETE /:id — apaga ----
itemsRouter.delete('/:id', route(async (req, res) => {
  const item = await Item.findByIdAndDelete(requireId(req.params.id))
  if (!item) throw notFound('Item não encontrado.')
  res.status(204).end()
}))
