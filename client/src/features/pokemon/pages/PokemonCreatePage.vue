<script setup>
// PokemonCreatePage.vue: POST /api/pokemon, then open the new document.
defineOptions({ name: 'PokemonCreatePage' })

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { create } from '../pokemon.api.js'
import PokemonForm from '../components/PokemonForm.vue'

const router = useRouter()
const serverErrors = ref({})
const formError = ref('')

async function handleSave(draft) {
  serverErrors.value = {}
  formError.value = ''
  try {
    const id = await create(draft)
    router.push({ name: 'pokemon-detail', params: { id } })
  } catch (err) {
    if (err?.errors && typeof err.errors === 'object') serverErrors.value = err.errors
    else formError.value = err?.message || 'Could not save'
  }
}
</script>

<template>
  <p><RouterLink :to="{ name: 'pokemon-list' }">← Pokémon</RouterLink></p>
  <h2>New Pokémon</h2>
  <p class="status">Saved on the group API. A reload keeps it.</p>
  <p v-if="formError" class="status">{{ formError }}</p>
  <PokemonForm :server-errors="serverErrors" @save="handleSave" />
</template>

<style scoped>
a { color: #5b1f2e; text-decoration: none; }
a:hover { text-decoration: underline; }
</style>
