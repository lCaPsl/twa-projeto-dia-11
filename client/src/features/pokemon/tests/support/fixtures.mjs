// Fetch doubles for the group API. No live network.
// A document matches server/src/entities/pokemon/schema.js. Overrides replace fields.

import { blankStats } from '../../../../../../server/src/entities/pokemon/map.js'

const { rows: blankStatRows } = blankStats()

export function pokemonDocument(overrides = {}) {
  return {
    id: '64f1a2b3c4d5e6f7a8b9c0d1',
    pokeNumber: 1,
    name: 'bulbasaur',
    types: ['grass'],
    height: 7,
    weight: 69,
    sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    spriteShiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/1.png',
    stats: blankStatRows,
    statsTotal: 0,
    ...overrides,
  }
}

export function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

export function textResponse() {
  return {
    ok: true,
    status: 200,
    json: async () => {
      throw new SyntaxError('Unexpected token')
    },
  }
}
