import mongoose from 'mongoose'

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function abilityFilter(id) {
  if (mongoose.isValidObjectId(id)) return { _id: id }
  if (/^\d+$/.test(id)) return { abilityNumber: Number(id) }
  return { name: String(id).toLowerCase() }
}

export function abilitySearchFilter(q) {
  return { name: new RegExp(escapeRegex(q), 'i') }
}

const pokemonRef = (p) => (p && p.name ? { id: String(p._id ?? p.id), name: p.name } : { id: String(p) })

export function toAbility(doc) {
  return {
    id: doc.id,
    name: doc.name,
    abilityNumber: doc.abilityNumber ?? null,
    generation: doc.generation,
    isMainSeries: doc.isMainSeries,
    effect: doc.effect,
    shortEffect: doc.shortEffect,
    pokemons: (doc.pokemons ?? []).map(pokemonRef),
  }
}

export function toAbilityList({ count, page, pages, results }) {
  return { count, page, pages, results: results.map(toAbility) }
}
