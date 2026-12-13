// Display helpers. UI formatting only. No network.
import { POKEDEX_PATTERN, formFromStored } from '../../../../../server/src/entities/pokemon/schema.js'

export function formatId(id, pokeNumber) {
  const n = pokeNumber ?? id
  if (typeof n === 'number' || POKEDEX_PATTERN.test(String(n))) {
    return '#' + String(n).padStart(3, '0')
  }
  return '#' + String(id ?? '').slice(-6)
}

export function formatName(name) {
  if (!name) return ''
  return name
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ')
}

/** PokéAPI stores height in decimetres. The form collects metres. */
export function heightMeters(height) {
  const metres = formFromStored(height)
  if (metres == null) return 'n/a'
  return metres.toFixed(1) + ' m' // stored decimetres back to metres, one decimal place
}

/** PokéAPI stores weight in hectograms. The form collects kilograms. */
export function weightKg(weight) {
  const kilograms = formFromStored(weight)
  if (kilograms == null) return 'n/a'
  return kilograms.toFixed(1) + ' kg' // stored hectograms back to kilograms, one decimal place
}
