// Sample PokeAPI bodies and a fetch mock. No live network.
export const POKE_HOST = 'https://pokeapi.co/api/v2/'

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

export function samplePokemon(overrides = {}) {
  return {
    id: 1,
    name: 'bulbasaur',
    height: 7,
    weight: 69,
    types: [{ type: { name: 'grass' } }],
    sprites: {
      front_default:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    },
    species: { url: `${POKE_HOST}pokemon-species/1/` },
    stats: [{ base_stat: 45, stat: { name: 'hp' } }],
    ...overrides,
  }
}

export function sampleSpecies() {
  return {
    capture_rate: 45,
    gender_rate: 1,
    flavor_text_entries: [
      { language: { name: 'en' }, flavor_text: 'A seed Pokémon.' },
    ],
    evolution_chain: { url: `${POKE_HOST}evolution-chain/1/` },
  }
}

export function sampleChain() {
  return {
    chain: {
      species: { name: 'bulbasaur', url: `${POKE_HOST}pokemon-species/1/` },
      evolution_details: [],
      evolves_to: [],
    },
  }
}

export function sampleType(name = 'grass') {
  return {
    name,
    damage_relations: {
      double_damage_from: [{ name: 'fire' }, { name: 'ice' }],
    },
  }
}

/** Answer each PokeAPI path the detail screen asks for. */
export function mockPokeApi(pokemonBody = samplePokemon()) {
  return async (url) => {
    const u = String(url)
    if (!u.startsWith(POKE_HOST)) throw new Error(`unexpected host: ${u}`)
    if (u.includes('/pokemon-species/')) return jsonResponse(sampleSpecies())
    if (u.includes('/evolution-chain/')) return jsonResponse(sampleChain())
    if (u.includes('/type/')) return jsonResponse(sampleType())
    if (u.includes('/pokemon?')) return jsonResponse({ count: 0, results: [] })
    return jsonResponse(pokemonBody)
  }
}
