<script setup>
// ItemsList.vue — lista de itens da nossa API: três estados + Retry, pesquisa (?q), filtro (?pocket),
// página no URL (?page=). Items list from our API: three states + Retry, search, filter, page in the URL.
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoad } from '../../useLoad.js'
import { list, POCKETS } from './api.js'

const route = useRoute()
const router = useRouter()

// tudo o que a lista mostra vem do URL: o reload e o botão voltar funcionam
const page = computed(() => {
  const n = Number(route.query.page)
  return Number.isInteger(n) && n >= 1 ? n : 1
})
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q : ''))
const pocket = computed(() => (POCKETS.includes(route.query.pocket) ? route.query.pocket : ''))

// uma só "fonte" para o useLoad: quando a página, a pesquisa ou o filtro mudam, volta a carregar
const source = computed(() => [page.value, q.value, pocket.value].join('|'))
const { status, error, data, reload } = useLoad(
  (signal) => list(page.value, { q: q.value, pocket: pocket.value }, signal),
  source,
)

const totalPages = computed(() => Math.max(1, Math.ceil((data.value?.count ?? 0) / (data.value?.pageSize || 20))))

const search = ref(q.value) // o texto do campo; só vai para o URL ao carregar em Search

function go({ page: p = page.value, q: text = q.value, pocket: bolso = pocket.value }) {
  const query = {}
  if (p > 1) query.page = String(p)
  if (text) query.q = text
  if (bolso) query.pocket = bolso
  router.push({ name: 'items-list', query })
}
const submitSearch = () => go({ page: 1, q: search.value.trim() })
</script>

<template>
  <h2>Items</h2>
  <p><RouterLink :to="{ name: 'item-new' }">+ New item</RouterLink></p>

  <form class="filters" @submit.prevent="submitSearch">
    <input v-model="search" type="search" placeholder="Search by name" aria-label="Search by name" />
    <select :value="pocket" aria-label="Pocket" @change="go({ page: 1, pocket: $event.target.value })">
      <option value="">All pockets</option>
      <option v-for="p in POCKETS" :key="p" :value="p">{{ p }}</option>
    </select>
    <button type="submit">Search</button>
  </form>

  <p v-if="status === 'loading'" class="status">Loading…</p>
  <p v-else-if="status === 'error'" class="status">
    Error: {{ error }} <button type="button" @click="reload">Retry</button>
  </p>
  <template v-else>
    <p v-if="!data.results.length" class="status">No items found.</p>
    <ul v-else>
      <li v-for="item in data.results" :key="item.id">
        <RouterLink :to="{ name: 'item-detail', params: { id: item.id } }">{{ item.name }}</RouterLink>
        · {{ item.pocket }} · {{ item.cost }}
      </li>
    </ul>
    <p class="pager">
      <button type="button" :disabled="page <= 1" @click="go({ page: page - 1 })">← Previous</button>
      Page {{ page }} / {{ totalPages }}
      <button type="button" :disabled="page >= totalPages" @click="go({ page: page + 1 })">Next →</button>
    </p>
  </template>
</template>

<style scoped>
ul { list-style: none; padding: 0; }
li { padding: .4rem 0; border-bottom: 1px solid #ddd; }
.filters { display: flex; gap: .5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.pager { display: flex; gap: 1rem; align-items: center; }
</style>
