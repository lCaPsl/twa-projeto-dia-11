// Dev-only log SSOT. Each caller creates a logger named for its component or core module.
// A start/load and its ok/ready/fail become one collapsed row. The row shows the outcome.
// Payloads stay inside the row. A dim rule separates rows. Warn and error rows stay open.
// Colours separate the prefix, the channel, the source, and the level. Details are curated:
// known payloads become a short structure, URLs lose host and userinfo, secrets are masked.

const PREFIX_BADGE = 'background:#ffcb05;color:#1a1a1a;font-weight:700;padding:1px 6px;border-radius:3px'
const LEVEL_BADGE = {
  log: 'background:#146c43;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
  warn: 'background:#b45309;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
  error: 'background:#9f1239;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
}
const CHANNEL_BADGE = {
  core: 'background:#5b1f2e;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
  ui: 'background:#1e3a5f;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
}
const SOURCE_COLOR = {
  http: '#0f6e56',
  list: '#1d4e89',
  get: '#6b3fa0',
  PokemonList: '#1d4e89',
  PokemonDetail: '#0f6e56',
  PokemonSearch: '#9a3412',
}
const SOURCE_PALETTE = ['#1d4e89', '#0f6e56', '#6b3fa0', '#9a3412', '#9f1239', '#0e7490', '#3f6212']
const SAMPLE = 8
const FIELD_CAP = 8
const TEXT_LIMIT = 42
const SENSITIVE_KEY =
  /token|secret|password|passwd|authorization|api[_-]?key|cookie|session|credential|email|bearer|private|signature/i

function enabled() { // verify if the environment is development
  try {
    return Boolean(import.meta.env?.DEV)
  } catch {
    return false
  }
}

function isSensitiveKey(key) {
  return SENSITIVE_KEY.test(String(key || ''))
}

function mask(value) {
  const text = String(value ?? '')
  if (text.length <= 8) return '••••'
  return `${text.slice(0, 2)}••••${text.slice(-2)}`
}

function clipText(value) {
  const text = String(value).replace(/\s+/g, ' ').trim()
  if (text.length <= TEXT_LIMIT) return text
  return `${text.slice(0, TEXT_LIMIT)}…`
}

function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))
}

function looksLikeUrl(value) {
  return /^https?:\/\//i.test(String(value))
}

function looksLikeSecret(value) {
  const text = String(value)
  if (/\s/.test(text)) return false
  if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/.test(text)) return true
  if (/^[A-Fa-f0-9]{16,}$/.test(text)) return true
  if (/^[A-Za-z0-9+/_=-]{24,}$/.test(text)) return true
  return false
}

function safePath(url) {
  try {
    const origin = typeof location !== 'undefined' ? location.origin : 'http://local'
    const parsed = new URL(url, origin)
    const path = parsed.pathname
      .split('/')
      .map((part) => (part.length > 48 ? `${part.slice(0, 4)}••••` : part))
      .join('/')
    const params = []
    parsed.searchParams.forEach((value, key) => {
      let shown = value
      if (isSensitiveKey(key) || looksLikeEmail(value) || looksLikeSecret(value)) shown = mask(value)
      else if (value.length > TEXT_LIMIT) shown = clipText(value)
      params.push(`${key}=${shown}`)
    })
    return params.length ? `${path || '/'}?${params.join('&')}` : path || '/'
  } catch {
    return '(unreadable url)'
  }
}

function scrubText(value) {
  return clipText(
    String(value)
      .replace(/https?:\/\/[^\s)]+/gi, (url) => safePath(url))
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, (email) => mask(email)),
  )
}

function previewScalar(value) {
  if (value == null || typeof value === 'number' || typeof value === 'boolean') return value
  const text = String(value)
  if (looksLikeUrl(text) || (text.startsWith('/') && text.includes('?'))) return safePath(text)
  if (looksLikeEmail(text) || looksLikeSecret(text)) return mask(text)
  if (/https?:\/\//i.test(text) || text.includes('@')) return scrubText(text)
  return clipText(text)
}

function compact(fields) {
  const out = {}
  for (const [key, value] of Object.entries(fields)) {
    if (value == null) continue
    if (Array.isArray(value) && value.length === 0) continue
    out[key] = value
  }
  return out
}

function namesOf(list) {
  return (Array.isArray(list) ? list : []).map((item) => item?.name).filter((name) => typeof name === 'string')
}

function isPokemon(data) {
  return (
    typeof data.name === 'string' &&
    Number.isInteger(data.id) &&
    Array.isArray(data.types) &&
    Array.isArray(data.stats)
  )
}

function isSpecies(data) {
  return Array.isArray(data.flavor_text_entries) && typeof data.capture_rate === 'number'
}

function isType(data) {
  return data.damage_relations && typeof data.damage_relations === 'object' && typeof data.name === 'string'
}

function isChain(data) {
  return Boolean(data.chain && typeof data.chain === 'object' && data.chain.species?.name)
}

function summarizePage(data) {
  const shown = data.results.length
  const names = namesOf(data.results.slice(0, SAMPLE))
  const hidden = Math.max(0, shown - names.length)
  const total = typeof data.count === 'number' ? data.count : null
  const countLabel = total == null ? String(shown) : `${shown} of ${total}`
  const extra = hidden ? ` +${hidden}` : ''
  const namePart = names.length ? ` · ${names.join(', ')}${extra}` : ''
  return compact({
    label: `${countLabel}${namePart}`,
    kind: 'page',
    total,
    shown,
    names,
    hidden: hidden || null,
    hasNext: Boolean(data.next),
    hasPrevious: Boolean(data.previous),
  })
}

function summarizePokemon(data) {
  const types = namesOf(data.types.map((row) => row?.type).filter(Boolean))
  const abilities = namesOf((data.abilities || []).map((row) => row?.ability).filter(Boolean)).slice(0, 4)
  const stats = {}
  for (const row of data.stats) {
    if (typeof row?.stat?.name === 'string' && typeof row.base_stat === 'number') {
      stats[row.stat.name] = row.base_stat
    }
  }
  const moves = Array.isArray(data.moves) ? data.moves.length : 0
  const height = typeof data.height === 'number' ? `${(data.height / 10).toFixed(1)} m` : null
  const weight = typeof data.weight === 'number' ? `${(data.weight / 10).toFixed(1)} kg` : null
  const idLabel = `#${String(data.id).padStart(3, '0')}`
  return compact({
    label: [idLabel, data.name, types.join(', '), height, weight, moves ? `${moves} ${moves === 1 ? 'move' : 'moves'}` : null]
      .filter(Boolean)
      .join(' · '),
    kind: 'pokémon',
    id: data.id,
    name: data.name,
    types,
    abilities,
    height,
    weight,
    stats,
    moves,
  })
}

function summarizeSpecies(data) {
  const texts = data.flavor_text_entries.length
  return compact({
    label: `${data.name} · capture ${data.capture_rate} · ${texts} texts`,
    kind: 'species',
    id: data.id,
    name: data.name,
    captureRate: data.capture_rate,
    habitat: data.habitat?.name || null,
    growth: data.growth_rate?.name || null,
    legendary: data.is_legendary === true ? true : null,
    mythical: data.is_mythical === true ? true : null,
    texts,
    hasEvolution: Boolean(data.evolution_chain?.url),
  })
}

function summarizeType(data) {
  const rel = data.damage_relations
  const weakTo = namesOf(rel.double_damage_from)
  return compact({
    label: `${data.name} · weak to ${weakTo.join(', ') || 'none'}`,
    kind: 'type',
    name: data.name,
    weakTo,
    resists: namesOf(rel.half_damage_from),
    immuneTo: namesOf(rel.no_damage_from),
    strongAgainst: namesOf(rel.double_damage_to),
  })
}

function summarizeChain(data) {
  const names = []
  function walk(node, depth) {
    if (!node || depth > 6 || names.length > 12) return
    if (typeof node.species?.name === 'string') names.push(node.species.name)
    const children = Array.isArray(node.evolves_to) ? node.evolves_to : []
    for (const child of children) walk(child, depth + 1)
  }
  walk(data.chain, 0)
  const extra = names.length > 6 ? ` +${names.length - 6}` : ''
  return compact({
    label: `${names.slice(0, 6).join(' → ')}${extra}`,
    kind: 'evolution-chain',
    id: data.id,
    line: names.slice(0, SAMPLE),
    stages: names.length,
  })
}

function curateList(list, depth, seen) {
  const sample = []
  const take = Math.min(list.length, SAMPLE)
  for (let i = 0; i < take; i++) sample.push(curate(list[i], '', depth + 1, seen))
  if (list.length <= SAMPLE) return sample
  return { count: list.length, sample, hidden: list.length - sample.length }
}

function curateObject(data, depth, seen) {
  if (Array.isArray(data.results)) return summarizePage(data)
  if (isPokemon(data)) return summarizePokemon(data)
  if (isSpecies(data)) return summarizeSpecies(data)
  if (isType(data)) return summarizeType(data)
  if (isChain(data)) return summarizeChain(data)

  const keys = Object.keys(data)
  const preview = {}
  for (const key of keys) {
    if (Object.keys(preview).length >= FIELD_CAP) break
    preview[key] = curate(data[key], key, depth + 1, seen)
  }
  const hidden = keys.length - Object.keys(preview).length
  if (!hidden) return preview
  return { fields: keys.length, hidden, preview }
}

function isErrorLike(value) {
  return (
    value instanceof Error ||
    (Boolean(value) &&
      typeof value === 'object' &&
      typeof value.message === 'string' &&
      typeof value.stack === 'string')
  )
}

function curate(value, key = '', depth = 0, seen = new WeakSet()) {
  if (isErrorLike(value)) {
    return compact({ name: value.name || 'Error', message: previewScalar(value.message) })
  }
  if (isSensitiveKey(key)) return mask(value)
  if (value == null || typeof value === 'number' || typeof value === 'boolean') return value
  if (typeof value !== 'object') return previewScalar(value)
  if (seen.has(value)) return '…'
  if (depth >= 4) return Array.isArray(value) ? `${value.length} items` : 'object'
  seen.add(value)
  if (Array.isArray(value)) return curateList(value, depth, seen)
  return curateObject(value, depth, seen)
}

const ORIGIN_BADGE = {
  online: 'background:#1d4ed8;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
  local: 'background:#b45309;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
  storage: 'background:#6b3fa0;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
  mongodb: 'background:#0f6e56;color:#fff;font-weight:700;padding:1px 6px;border-radius:3px',
}
const RULE = 'color:#9ca3af;font-weight:400'
const QUIET = 'color:#9ca3af'
const NEST = {
  ui: ['list', 'get'],
  list: ['http'],
  get: ['http', 'weaknesses'],
  weaknesses: ['http'],
}
const stack = []

function sourceColor(name) {
  if (SOURCE_COLOR[name]) return SOURCE_COLOR[name]
  let hash = 0
  const text = String(name)
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  return SOURCE_PALETTE[hash % SOURCE_PALETTE.length]
}

function nestKey(step) {
  if (String(step).startsWith('ui:')) return 'ui'
  return String(step).split(':')[0]
}

function operationKey(step) {
  if (step.startsWith('ui:list-')) return 'ui:list'
  if (step.startsWith('ui:detail-')) return 'ui:detail'
  if (step.startsWith('ui:search-')) return 'ui:search'
  return String(step).split(':')[0]
}

function opens(step) {
  return step.endsWith(':start') || step.endsWith('-load')
}

function closes(step) {
  return /:(ok|fail|abort)$/.test(step) || /-(ready|error|aborted|clamp-page)$/.test(step)
}

function parentFrame(step) {
  const fam = nestKey(step)
  for (let i = stack.length - 1; i >= 0; i--) {
    if (NEST[nestKey(stack[i].step)]?.includes(fam)) return stack[i]
  }
  return null
}

function findOpen(node) {
  const key = operationKey(node.step)
  const url = node.detail?.url
  for (let i = stack.length - 1; i >= 0; i--) {
    const frame = stack[i]
    if (operationKey(frame.step) !== key) continue
    if (url && frame.detail?.url && frame.detail.url !== url) continue
    return i
  }
  return -1
}

function failed(node) {
  if (node.level && node.level !== 'log') return true
  if (node.end && node.end.level !== 'log') return true
  return (node.children || []).some(failed)
}

function curated(detail) {
  if (detail === undefined) return undefined
  try {
    return curate(detail)
  } catch {
    return 'unreadable'
  }
}

function pageOrigin() {
  return typeof location !== 'undefined' ? location.origin : 'http://local'
}

function originName(detail) {
  if (!detail || typeof detail !== 'object') return ''
  const named = detail.from
  if (named === 'online' || named === 'local' || named === 'storage' || named === 'mongodb') return named
  if (typeof named === 'string' && /^(online|local|storage|mongodb)(\+(online|local|storage|mongodb))+$/.test(named)) {
    return named
  }
  const url = detail.url
  if (typeof url !== 'string' || !url) return ''
  try {
    const parsed = new URL(url, pageOrigin())
    const host = parsed.hostname
    if (host === 'pokeapi.co' || host.endsWith('.pokeapi.co')) return 'online'
    if (parsed.protocol === 'https:' && host !== 'localhost' && host !== '127.0.0.1') return 'online'
    if (parsed.pathname.startsWith('/api/')) return 'mongodb'
    return 'local'
  } catch {
    return ''
  }
}

function originOf(node) {
  return originName(node.end?.detail) || originName(node.detail) || ''
}

function hostOf(url) {
  if (typeof url !== 'string' || !url) return ''
  try {
    return new URL(url, pageOrigin()).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function isDataFetch(node) {
  const key = operationKey(node.step)
  return key === 'http' || key === 'list' || key === 'get'
}

function brief(detail) {
  if (detail == null) return ''
  if (typeof detail === 'string' || typeof detail === 'number') return String(detail)
  if (typeof detail !== 'object') return ''
  if (typeof detail.message === 'string') return detail.message
  if (typeof detail.reason === 'string') return detail.reason
  if (typeof detail.name === 'string' && detail.id != null) return `${detail.name} · #${detail.id}`
  if (typeof detail.url === 'string') return safePath(detail.url)
  if (Array.isArray(detail)) return `${detail.length}`
  return ''
}

function headline(node) {
  const start = node.detail
  const end = node.end?.detail
  const endStep = node.end?.step || ''
  const step = node.step

  if (step.startsWith('http:')) {
    const method = start?.method || 'GET'
    const url = end?.url || start?.url || ''
    const host = hostOf(url)
    const path = safePath(url)
    let status = ''
    if (end?.status != null) status = String(end.status)
    else if (endStep === 'http:fail') status = 'fail'
    else if (endStep === 'http:abort') status = 'abort'
    return [method, status, host, path].filter(Boolean).join(' ')
  }
  if (step.startsWith('list:')) {
    const page = end?.page ?? start?.page
    if (end?.results != null && end?.count != null) return `page ${page} · ${end.results} of ${end.count}`
    return brief(end) || (page != null ? `page ${page}` : '')
  }
  if (node.component === 'PokemonList') {
    const page = end?.page ?? start?.page
    if (end?.shown != null) return `page ${page} · ${end.shown} of ${end.total}`
    if (endStep === 'ui:list-clamp-page') return `page ${start?.page} → ${end?.to}`
    return brief(end) || (page != null ? `page ${page}` : '')
  }
  if (node.component === 'PokemonDetail') {
    if (end?.name) return `${end.name} · #${end.id}`
    return brief(end) || (start?.id != null ? `#${start.id}` : '')
  }
  if (step.startsWith('get:')) {
    if (end?.name) {
      const evolutions = end.evolutions != null ? ` · ${end.evolutions} evolutions` : ''
      return `${end.name} · #${end.id}${evolutions}`
    }
    return brief(end) || (start?.key != null ? String(start.key) : '')
  }
  if (step.startsWith('weaknesses:')) {
    if (Array.isArray(end)) return `${end.length} types`
    return brief(start)
  }
  return brief(end) || brief(start)
}

function badgeArgs(node, text) {
  const level = node.end?.level || node.level
  const source = `background:${sourceColor(node.component)};color:#fff;font-weight:700;padding:1px 6px;border-radius:3px`
  const plain = 'color:inherit;font-weight:400'
  const origin = originOf(node)
  const summary = text ? ` ${text}` : ''
  const originMark = origin ? `%c${origin}%c` : ''
  const args = [
    `%cPokemon%c %c${node.channel}%c %c${node.component}%c %c${level}%c ${originMark}${summary}`,
    PREFIX_BADGE,
    plain,
    CHANNEL_BADGE[node.channel] || CHANNEL_BADGE.ui,
    plain,
    source,
    plain,
    LEVEL_BADGE[level] || LEVEL_BADGE.log,
    plain,
  ]
  if (origin) args.push(ORIGIN_BADGE[origin.split('+')[0]] || ORIGIN_BADGE.online, plain)
  return args
}

function separator() {
  console.log('%c·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·', RULE)
}

function printPayload(detail) {
  if (detail === undefined || detail === null) return
  if (typeof detail !== 'object') return
  console.log(curated(detail))
}

function printTree(node) {
  if (node.end || opens(node.step)) {
    const open = failed(node) ? console.group : console.groupCollapsed
    open(...badgeArgs(node, headline(node)))
    for (const child of node.children || []) printTree(child)
    printPayload(node.end?.detail ?? node.detail)
    console.groupEnd()
    return
  }
  if (node.channel === 'core') {
    console.log(...badgeArgs(node, brief(node.detail)))
    if (node.level && node.level !== 'log') printPayload(node.detail)
    return
  }
  const text = brief(node.detail)
  const source = `background:${sourceColor(node.component)};color:#fff;font-weight:700;padding:0 5px;border-radius:3px`
  console.log(`%c${node.step}%c${text ? `  ${text}` : ''}`, source, QUIET)
  if (node.level && node.level !== 'log') printPayload(node.detail)
}

function flush(node) {
  separator()
  printTree(node)
}

function emit(level, channel, component, step, detail) {
  if (!enabled()) return
  try {
    emitRow(level, channel, component, step, detail)
  } catch {
    // A logger must not break the request that called it.
  }
}

function emitRow(level, channel, component, step, detail) {
  const node = { level, channel, component, step, detail, children: [] }

  if (opens(step)) {
    node.parent = parentFrame(step)
    stack.push(node)
    return
  }

  if (closes(step)) {
    const idx = findOpen(node)
    if (idx !== -1) {
      const open = stack.splice(idx, 1)[0]
      open.end = node
      const nested = open.parent && stack.includes(open.parent) && !isDataFetch(open)
      if (nested) open.parent.children.push(open)
      else flush(open)
      return
    }
  }

  const owner = stack[stack.length - 1]
  if (owner) {
    owner.children.push(node)
    return
  }

  flush({ level, channel, component, step, detail, children: [] })
}

/** Named logger. Pass `{ core: true }` for http / list / get, omit it for a screen. */
export function createLogger(component, { core = false } = {}) {
  const channel = core ? 'core' : 'ui'
  return {
    log(step, detail) { emit('log', channel, component, step, detail) },
    warn(step, detail) { emit('warn', channel, component, step, detail) },
    error(step, detail) { emit('error', channel, component, step, detail) },
  }
}
