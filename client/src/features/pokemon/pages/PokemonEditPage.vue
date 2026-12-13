<script setup>
// PokemonEditPage.vue: same form as create, PUT /api/pokemon/:id.
defineOptions({ name: 'PokemonEditPage' })

import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoad } from '../../../useLoad.js'
import { get, loadFailure, update } from '../pokemon.api.js'
import PokemonForm from '../components/PokemonForm.vue'

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id)
const serverErrors = ref({})
const formError = ref('')

const { status, error, data: pokemon, reload } = useLoad(async (signal) => {
  try {
    return await get(id.value, { signal })
  } catch (err) {
    const message = loadFailure(err, signal)
    if (message == null) throw err
    throw new Error(message === 'HTTP 404' ? `Pokémon "${id.value}" not found` : message)
  }
}, id)

async function handleSave(draft) {
  serverErrors.value = {}
  formError.value = ''
  try {
    const saved = await update(id.value, draft)
    router.push({ name: 'pokemon-detail', params: { id: saved.name } })
  } catch (err) {
    if (err?.errors && typeof err.errors === 'object') serverErrors.value = err.errors
    else formError.value = err?.message || 'Could not save'
  }
}
</script>

<template>
  <p><RouterLink :to="{ name: 'pokemon-list' }">← Pokémon</RouterLink></p>
  <h2>Edit Pokémon</h2>
  <p v-if="status === 'loading'" class="status">Loading…</p>
  <p v-else-if="status === 'error'" class="status">
    Error: {{ error }} <button type="button" @click="reload">Retry</button>
  </p>
  <template v-else>
    <p v-if="formError" class="status">{{ formError }}</p>
    <PokemonForm :initial="pokemon" :server-errors="serverErrors" @save="handleSave" />
  </template>
</template>

<style scoped>
a { color: #5b1f2e; text-decoration: none; }
a:hover { text-decoration: underline; }
button {
  border: 1px solid #ddd;
  background: none;
  color: #5b1f2e;
  padding: .2rem .5rem;
  cursor: pointer;
  font: inherit;
}
</style>
