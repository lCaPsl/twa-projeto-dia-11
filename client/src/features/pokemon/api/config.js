// Single source of truth: PokéAPI base URL and shared constants for this feature.
export const BASE = 'https://pokeapi.co/api/v2'
export const DEFAULT_LIMIT = 20
export const MAX_LIMIT = 50

export const STAT_ORDER = [
  { key: 'hp', label: 'HP', color: '#f87171' },
  { key: 'attack', label: 'Attack', color: '#fb923c' },
  { key: 'defense', label: 'Defense', color: '#fbbf24' },
  { key: 'special-attack', label: 'Sp. Atk', color: '#60a5fa' },
  { key: 'special-defense', label: 'Sp. Def', color: '#4ade80' },
  { key: 'speed', label: 'Speed', color: '#f472b6' },
]
