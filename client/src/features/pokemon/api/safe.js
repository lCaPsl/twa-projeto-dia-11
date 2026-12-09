// Trusted URL helpers. Never follow user-supplied hosts.
import { BASE } from './config.js'

function isHttpsWithoutUserinfo(url) {
  return url.protocol === 'https:' && !url.username && !url.password
}

/** Keep only https sprite URLs from known hosts and sprite paths. */
export function httpsSprite(url) {
  if (typeof url !== 'string' || !url) return null
  try {
    const u = new URL(url)
    if (!isHttpsWithoutUserinfo(u)) return null
    if (u.hostname === 'raw.githubusercontent.com' && u.pathname.startsWith('/PokeAPI/sprites/')) {
      return u.href
    }
    if (u.hostname === 'pokeapi.co' && u.pathname.includes('/sprites/')) return u.href
    return null
  } catch {
    return null
  }
}

/** Only follow related URLs on the trusted PokeAPI host. */
export function pokeUrl(url) {
  if (typeof url !== 'string' || !url) return null
  try {
    const u = new URL(url)
    if (!isHttpsWithoutUserinfo(u)) return null
    if (u.hostname !== 'pokeapi.co') return null
    if (!u.pathname.startsWith('/api/v2/')) return null
    return u.href
  } catch {
    return null
  }
}

export function spriteForSpeciesUrl(speciesUrl) {
  const m = String(speciesUrl).match(/\/pokemon-species\/(\d+)\/?$/)
  if (!m) return null
  return httpsSprite(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${m[1]}.png`)
}

export function spriteForPokemonUrl(pokemonUrl) {
  const m = String(pokemonUrl || '').match(/\/pokemon\/(\d+)\/?$/)
  if (!m) return null
  return httpsSprite(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${m[1]}.png`)
}

export function pokemonIdFromUrl(pokemonUrl) {
  const m = String(pokemonUrl || '').match(/\/pokemon\/(\d+)\/?$/)
  return m ? Number(m[1]) : null
}

export function speciesDetailUrl(id) {
  return `${BASE}/pokemon-species/${encodeURIComponent(String(id))}/`
}

export function pokemonListUrl(limit, offset) {
  return `${BASE}/pokemon?limit=${limit}&offset=${offset}`
}

export function pokemonDetailUrl(key) {
  return `${BASE}/pokemon/${encodeURIComponent(key)}`
}

export function typeUrl(typeName) {
  return `${BASE}/type/${encodeURIComponent(typeName)}`
}
