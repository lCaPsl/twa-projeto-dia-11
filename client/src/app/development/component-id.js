// Dev scoped-CSS ids follow the component name. HTML lowercases attribute
// names, so PascalCase is split first: PokemonListItem → data-v-pokemon-list-item.
// Production keeps the short content hash so selectors stay stable and compact.
const SKIP_SCOPE_DIRS = new Set(['components', 'views', 'entities', 'features', 'pages'])

function kebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

export function componentIdGenerator(filepath, source, isProduction, getHash) {
  if (isProduction) return getHash(filepath + source)
  const parts = filepath.replace(/\\/g, '/').replace(/\.vue$/i, '').split('/').filter(Boolean)
  if (parts[0] === 'src') parts.shift()
  const file = parts.at(-1) ?? ''
  const parent = parts.findLast((part, index) => index < parts.length - 1 && !SKIP_SCOPE_DIRS.has(part))
  const fileId = kebab(file)
  const parentId = parent ? kebab(parent) : ''
  const id = parentId && !fileId.startsWith(parentId) ? `${parentId}-${fileId}` : fileId
  return /^[a-z_][\w-]*$/.test(id) ? id : getHash(filepath)
}
