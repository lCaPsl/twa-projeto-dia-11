// @ts-check
// The Pokémon list calls the list and get functions the other members already
// exported. Those files stay as they are. A move is shown when its get lists
// this Pokémon. An item is shown when its get names one of those moves.
// An ability is shown when its get lists this Pokémon's name.
import { get as getMove, list as listMoves } from '../../../entities/moves/api/api.js'
import { get as getItem, list as listItems } from '../../../entities/items/api.js'
import { get as getAbility, list as listAbilities, PAGE_SIZE as ABILITY_PAGE_SIZE } from '../../../entities/abilities/api.js'

/**
 * @typedef {{ id: string, name: string }} Link
 * @typedef {{ moves: Link[], abilities: Link[], items: Link[] }} ForPokemon
 */

/** @param {unknown} err */
function isAbort(err) {
  return err instanceof Error && err.name === 'AbortError'
}

/**
 * @template T
 * @param {T[]} rows
 * @param {number} size
 * @param {(row: T) => Promise<unknown>} load
 * @param {AbortSignal} [signal]
 */
async function eachBatch(rows, size, load, signal) {
  /** @type {unknown[]} */
  const loaded = []
  for (let start = 0; start < rows.length; start += size) {
    if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError')
    const batch = await Promise.all(rows.slice(start, start + size).map(async (row) => {
      try {
        return await load(row)
      } catch (err) {
        if (signal?.aborted) throw err
        return null
      }
    }))
    loaded.push(...batch)
  }
  return loaded.filter(Boolean)
}

/** @param {AbortSignal} [signal] */
async function getMoves(signal) {
  /** @type {Array<{ id: string }>} */
  const rows = []
  let page = 1
  let pages = 1
  while (page <= pages) {
    const data = await listMoves(page, signal)
    pages = Number(data?.pages) || 1
    for (const row of data?.results ?? []) {
      if (row?.id != null) rows.push({ id: String(row.id) })
    }
    if (!(data?.results ?? []).length) break
    page += 1
  }
  return eachBatch(rows, 10, (row) => getMove(row.id, signal), signal)
}

/** @param {AbortSignal} [signal] */
async function getItems(signal) {
  /** @type {Array<{ id: string }>} */
  const rows = []
  let page = 1
  let count = 0
  do {
    const data = await listItems(page, {}, signal)
    count = Number(data?.count) || 0
    const results = data?.results ?? []
    for (const row of results) {
      if (row?.id != null) rows.push({ id: String(row.id) })
    }
    if (!results.length) break
    page += 1
  } while (rows.length < count)
  return eachBatch(rows, 10, (row) => getItem(row.id, signal), signal)
}

/** @param {AbortSignal} [signal] */
async function getAbilities(signal) {
  /** @type {Array<{ id: string | number }>} */
  const rows = []
  try {
    const first = await listAbilities(1, signal)
    const pageSize = first.results?.length || ABILITY_PAGE_SIZE
    const pages = Math.max(1, Math.ceil((Number(first.count) || 0) / pageSize))
    rows.push(...(first.results ?? []))
    for (let page = 2; page <= pages; page += 1) {
      if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError')
      try {
        const data = await listAbilities(page, signal)
        rows.push(...(data.results ?? []))
      } catch (err) {
        if (signal?.aborted) throw err
        break
      }
    }
  } catch (err) {
    if (signal?.aborted || isAbort(err)) throw err
  }
  return eachBatch(rows, 8, (row) => getAbility(row.id, signal), signal)
}

/** @param {Link[]} links */
function byName(links) {
  return [...links].sort((a, b) => a.name.localeCompare(b.name))
}

/** @param {unknown} move */
function moveId(move) {
  if (typeof move === 'string') return move
  if (move && typeof move === 'object' && 'id' in move && move.id != null) return String(move.id)
  return ''
}

/**
 * @param {Array<{ id?: string, name?: string }>} pokemons
 * @param {AbortSignal} [signal]
 * @returns {Promise<Record<string, ForPokemon>>}
 */
export async function getMovesItemsAbilities(pokemons, signal) {
  const [moves, items, abilities] = await Promise.all([
    getMoves(signal),
    getItems(signal),
    getAbilities(signal),
  ])

  /** @type {Record<string, ForPokemon>} */
  const byPokemon = {}
  for (const pokemon of pokemons) {
    const id = String(pokemon.id ?? '')
    const name = typeof pokemon.name === 'string' ? pokemon.name : ''
    if (!id) continue

    /** @type {Link[]} */
    const itsMoves = []
    for (const move of moves) {
      const listed = Array.isArray(move.pokemons) ? move.pokemons : []
      const belongs = listed.some((entry) => String(entry?.id ?? '') === id)
      if (belongs && move?.id != null && move?.name) itsMoves.push({ id: String(move.id), name: String(move.name) })
    }
    const moveIds = new Set(itsMoves.map((move) => move.id))

    /** @type {Link[]} */
    const itsItems = []
    for (const item of items) {
      const taught = moveId(item?.move)
      if (taught && moveIds.has(taught) && item?.id != null && item?.name) {
        itsItems.push({ id: String(item.id), name: String(item.name) })
      }
    }

    /** @type {Link[]} */
    const itsAbilities = []
    for (const ability of abilities) {
      const names = Array.isArray(ability?.pokemon) ? ability.pokemon : []
      if (name && names.includes(name) && ability?.id != null && ability?.name) {
        itsAbilities.push({ id: String(ability.id), name: String(ability.name) })
      }
    }

    byPokemon[id] = {
      moves: byName(itsMoves),
      abilities: byName(itsAbilities),
      items: byName(itsItems),
    }
  }
  return byPokemon
}
