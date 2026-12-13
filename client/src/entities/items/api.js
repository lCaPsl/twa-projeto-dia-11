// entities/items/api.js — como a entidade Items fala com a NOSSA API (Express + MongoDB). Só aqui há URLs.
// How the Items entity talks to OUR API. URLs live only here. (M1 usava a PokéAPI; agora é /api/items.)
import { getJSON } from '../../api/getJSON.js'

const BASE = '/api/items'

// Os bolsos aceites pela API (têm de bater com server/src/entities/items/model.js).
export const POCKETS = ['misc', 'medicine', 'pokeballs', 'machines', 'berries', 'mail', 'battle', 'key']

// page começa em 1. Devolve { count, page, pageSize, results: [{ id, name, … }] }.
// q (nome) e pocket são filtros opcionais, tratados no servidor.
export function list(page = 1, { q = '', pocket = '' } = {}, signal) {
  const params = new URLSearchParams({ page: String(page) })
  if (q) params.set('q', q)
  if (pocket) params.set('pocket', pocket)
  return getJSON(`${BASE}?${params}`, { signal })
}

// Um item, com o move resolvido (item.move = { id, name, type } ou null).
export const get = (id, signal) => getJSON(`${BASE}/${encodeURIComponent(id)}`, { signal })

// draft: { name, pocket, category, cost, effect, sprite, move }. Devolve o item criado (com o seu id).
// Um 400 lança um erro com err.errors = { campo: mensagem }, que o formulário mostra ao lado do campo.
export const create = (draft) => getJSON(BASE, { method: 'POST', body: draft })

export const update = (id, draft) =>
  getJSON(`${BASE}/${encodeURIComponent(id)}`, { method: 'PUT', body: draft })

export const remove = (id) => getJSON(`${BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' })

// Para o <select> do move no formulário. Vem da API do Pedro (Moves): GET /api/moves.
// Devolve [{ id, name }]; se a API de Moves não responder, devolve [] e o formulário continua a funcionar.
export async function listMoves(signal) {
  try {
    const data = await getJSON('/api/moves?limit=100', { signal })
    const rows = Array.isArray(data) ? data : (data.results ?? data.items ?? [])
    return rows.map((m) => ({ id: m.id ?? m._id, name: m.name }))
  } catch (err) {
    if (err.name === 'AbortError') throw err
    return []
  }
}
