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

export async function get(id, signal) {
  return getJSON(`${BASE}/${encodeURIComponent(id)}`, { signal })
}

export function create(draft) {
  return getJSON(BASE, { method: 'POST', body: draft })
}
