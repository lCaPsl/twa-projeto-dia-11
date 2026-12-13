// Dev only. Vue stamps a parent scoped-style id onto a child component's root
// element, so a row shows both data-v-pokemon-list-page and data-v-pokemon-list-item.
// The child's own id is applied first. Skip later parent ids so each element
// keeps the component that actually rendered it.
if (import.meta.env.DEV) {
  const setAttribute = Element.prototype.setAttribute
  Element.prototype.setAttribute = function (name, value) {
    if (isOwnScopeId(name) && hasOwnScopeId(this)) return
    return setAttribute.call(this, name, value)
  }
}

function isOwnScopeId(name) {
  return typeof name === 'string' && name.startsWith('data-v-') && !name.endsWith('-s')
}

function hasOwnScopeId(el) {
  const attrs = el.attributes
  for (let i = 0; i < attrs.length; i++) {
    if (isOwnScopeId(attrs[i].name)) return true
  }
  return false
}
