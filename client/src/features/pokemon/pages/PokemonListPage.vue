<script setup>
// PokemonListPage.vue: paginated list. The page lives in the route (?page=).
defineOptions({ name: 'PokemonListPage' })

import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoad } from '../../../useLoad.js'
import { list, loadFailure, pageNumber } from '../pokemon.api.js'
import { createLogger } from '../../../app/development/index.js'
import PokemonListItem from '../components/PokemonListItem.vue'
import PokemonListPager from '../components/PokemonListPager.vue'

const log = createLogger('PokemonList')

const route = useRoute()
const router = useRouter()

/** 1-based page from ?page= (default 1). */
const page = computed(() => pageNumber(route.query.page) ?? 1) // missing or out of range becomes page 1

function queryPageText() {
  const raw = route.query.page
  if (Array.isArray(raw)) return raw.length ? String(raw[0]) : null
  if (raw == null || raw === '') return null
  return String(raw)
}

/** Make the URL match the page we will request. Invalid values become page 1. */
function canonicalPageQuery() {
  const canonical = page.value > 1 ? String(page.value) : null
  if (queryPageText() === canonical) return
  if (page.value <= 1) router.replace({ name: 'pokemon-list' })
  else router.replace({ name: 'pokemon-list', query: { page: String(page.value) } })
}

function goToPage(nextPage) {
  const p = Math.max(1, nextPage) // a page number never goes below 1
  if (p <= 1) {
    router.push({ name: 'pokemon-list' })
    return
  }
  router.push({ name: 'pokemon-list', query: { page: String(p) } })
}

const { status, error, data, reload } = useLoad(async (signal) => {
  log.log('ui:list-load', { path: route.fullPath, page: page.value })
  canonicalPageQuery()
  try {
    const pageData = await list(page.value, signal)
    const last = pageData.pages
    if (page.value > last) {
      log.log('ui:list-clamp-page', { from: page.value, to: last })
      goToPage(last)
    } else {
      log.log('ui:list-ready', { page: page.value, shown: pageData.results.length, total: pageData.count })
    }
    return pageData
  } catch (err) {
    const message = loadFailure(err, signal)
    if (message == null) {
      log.log('ui:list-aborted')
      throw err
    }
    const text = message === 'HTTP 404' ? 'No Pokémon found' : message
    log.error('ui:list-error', text)
    throw new Error(text)
  }
}, page)

const pokemons = computed(() => data.value?.results ?? [])
const total = computed(() => (typeof data.value?.count === 'number' ? data.value.count : 0))
const totalPages = computed(() => data.value?.pages ?? 1)
const outOfRange = computed(() => status.value === 'ready' && page.value > totalPages.value)
const rangeLabel = computed(() => {
  const listed = data.value
  const count = listed?.count ?? 0
  const current = listed?.page ?? page.value
  const pages = listed?.pages ?? 1
  const shown = listed?.results?.length ?? 0
  if (count === 0) return `0 of 0 · page ${current}/${pages}`
  return `${shown} of ${count} · page ${current}/${pages}` // counts from the list response; the server owns the skip
})
</script>

<template>
  <h2>Pokémon</h2>
  <p>
    <RouterLink :to="{ name: 'pokemon-new' }">+ New Pokémon</RouterLink>
    ·
    <RouterLink :to="{ name: 'pokemon-search' }">Search by name or ID</RouterLink>
  </p>
  <p v-if="status === 'loading' || outOfRange" class="status">Loading…</p>
  <p v-else-if="status === 'error'" class="status">
    Error: {{ error }} <button type="button" @click="reload">Retry</button>
  </p>
  <template v-else>
    <p v-if="pokemons.length === 0" class="status">No Pokémon on this page.</p>
    <ul v-else>
      <PokemonListItem
        v-for="pokemon in pokemons"
        :key="pokemon.id ?? pokemon.name"
        :id="pokemon.id ?? pokemon.name"
        :name="pokemon.name"
      />
    </ul>
    <PokemonListPager :page="page" :total-pages="totalPages" :range-label="rangeLabel" />
  </template>
</template>

<style scoped>
a { color: #5b1f2e; text-decoration: none; }
a:hover { text-decoration: underline; }
ul { list-style: none; padding: 0; }
</style>
