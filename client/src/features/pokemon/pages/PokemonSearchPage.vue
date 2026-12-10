<script setup>
// PokemonSearchPage.vue: search by name or id, then open PokemonDetailPage.
defineOptions({ name: 'PokemonSearchPage' })

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { parseKey } from '../pokemon.api.js'
import { createLogger } from '../../../app/development/index.js'

const log = createLogger('PokemonSearch')

const router = useRouter()
const search = ref('')
const error = ref(null)

function handleSubmit() {
  error.value = null
  try {
    const key = parseKey(search.value)
    log.log('ui:search-submit', { key })
    router.push({ name: 'pokemon-detail', params: { id: key } })
  } catch (err) {
    error.value = err.message
    log.warn('ui:search-invalid', err.message)
  }
}
</script>

<template>
  <p><RouterLink to="/pokemon">← Pokémon</RouterLink></p>
  <h2>Search</h2>
  <p class="status">Find a Pokémon by name (e.g. bulbasaur) or by its id.</p>
  <form @submit.prevent="handleSubmit">
    <label>
      Name or ID
      <input v-model="search" type="text" name="search" autocomplete="off" />
    </label>
    <button type="submit">Search</button>
  </form>
  <p v-if="error" class="status">{{ error }}</p>
</template>

<style scoped>
a { color: #5b1f2e; text-decoration: none; }
a:hover { text-decoration: underline; }
form { display: flex; flex-wrap: wrap; gap: .5rem 1rem; align-items: end; margin: 1rem 0; }
label { display: flex; flex-direction: column; gap: .25rem; color: #222; }
input {
  padding: .35rem .5rem;
  border: 1px solid #ddd;
  min-width: 12rem;
  background: none;
  color: #222;
  font: inherit;
}
button {
  border: 1px solid #ddd;
  background: none;
  color: #5b1f2e;
  padding: .35rem .75rem;
  cursor: pointer;
  font: inherit;
}
button:hover { text-decoration: underline; }
</style>
