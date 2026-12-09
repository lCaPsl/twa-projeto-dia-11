// Display helpers. UI formatting only. No network.
export function formatId(id) {
  return '#' + String(id).padStart(3, '0')
}

export function formatName(name) {
  if (!name) return ''
  return name
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ')
}

function decimetres(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null
  return Math.round(value * 10)
}

/** PokéAPI stores height in decimetres. The form collects metres. */
export function heightFromMeters(meters) {
  return decimetres(meters)
}

export function heightMeters(height) {
  if (typeof height !== 'number' || !Number.isFinite(height)) return 'n/a'
  return (height / 10).toFixed(1) + ' m'
}

/** PokéAPI stores weight in hectograms. The form collects kilograms. */
export function weightFromKg(kg) {
  return decimetres(kg)
}

export function weightKg(weight) {
  if (typeof weight !== 'number' || !Number.isFinite(weight)) return 'n/a'
  return (weight / 10).toFixed(1) + ' kg'
}
