// entities/abilities/api.js — como a entidade Abilities fala com a nossa API Express.
// How the Abilities entity talks to our Express API. URLs live only here.
import { getJSON } from '../../api/getJSON.js'

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api') + '/abilities'
export const PAGE_SIZE = 20

// Devolve { count, results: [{ id, name }] } — mesmo formato que o M1.
// Returns { count, results: [{ id, name }] } — same shape as M1.
export async function list(page = 1, signal) {
  const data = await getJSON(`${BASE}?limit=${PAGE_SIZE}&page=${page}`, { signal })
  return {
    count: data.total,
    results: data.results.map((a) => ({ id: a._id, name: a.name })),
  }
}

// Uma habilidade, só com os campos que o ecrã usa.
// One ability, only the fields the screen uses.
export async function get(id, signal) {
  const a = await getJSON(`${BASE}/${id}`, { signal })
  return {
    id: a._id,
    name: a.name,
    generation: a.generation ?? '',
    isMainSeries: a.isMainSeries,
    effect: a.shortEffect ?? a.effect ?? '',
    pokemonCount: a.pokemon?.length ?? 0,
    pokemon: (a.pokemon ?? []).slice(0, 10).map((p) => p.name ?? String(p)),
  }
}

// Cria na base de dados e devolve o id novo (o _id do Mongo).
// Creates in the database and returns the new id (Mongo's _id).
export async function create(draft) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: draft.name,
      generation: draft.generation,
      isMainSeries: draft.isMainSeries,
      effect: draft.effect,
      shortEffect: draft.effect,
    }),
  })
  if (!res.ok) throw new Error((await res.json()).error || 'Erro ao criar')
  const created = await res.json()
  return created._id
}