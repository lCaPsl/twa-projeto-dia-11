import { getJSON } from '../../../api/getJSON.js'

const BASE = '/api/moves'
export const PAGE_SIZE = 15

export async function list(page = 1, signal) {
  const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
  return getJSON(`${BASE}?${params}`, { signal })
}

export async function searchByName(query, signal) {
  const params = new URLSearchParams({ q: query.trim(), limit: '1000' })
  const data = await getJSON(`${BASE}?${params}`, { signal })
  return data.results
}

export async function listPokemons(signal) {
  const results = []
  let page = 1
  let pages = 1

  while (page <= pages) {
    const params = new URLSearchParams({ page: String(page), limit: '50' })
    const data = await getJSON(`/api/pokemon?${params}`, { signal })
    if (!Array.isArray(data?.results) || !Number.isInteger(data.pages) || data.pages < 1) {
      throw new Error('Unexpected Pokémon list response')
    }

    for (const pokemon of data.results) {
      if (typeof pokemon?.id !== 'string' || typeof pokemon.name !== 'string') {
        throw new Error('Unexpected Pokémon list response')
      }
      results.push({ id: pokemon.id, name: pokemon.name })
    }

    pages = data.pages
    page += 1
  }

  return results
}

export async function get(id, signal) {
  return getJSON(`${BASE}/${encodeURIComponent(id)}`, { signal })
}

export function create(draft) {
  return getJSON(BASE, { method: 'POST', body: draft })
}
