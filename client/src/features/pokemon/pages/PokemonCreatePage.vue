<script setup>
// PokemonCreatePage.vue: the form page. create() keeps the Pokémon in memory, then the page opens its detail.
defineOptions({ name: 'PokemonCreatePage' })

import { useRouter } from 'vue-router'
import { create } from '../pokemon.api.js'
import PokemonForm from '../components/PokemonForm.vue'

const router = useRouter()

function onSave(draft) {
  const id = create(draft)
  router.push({ name: 'pokemon-detail', params: { id } })
}
</script>

<template>
  <p><RouterLink :to="{ name: 'pokemon-list' }">← Pokémon</RouterLink></p>
  <h2>New Pokémon</h2>
  <p class="status">Saved in this session only. A reload clears it.</p>
  <PokemonForm @save="onSave" />
</template>

<style scoped>
a { color: #5b1f2e; text-decoration: none; }
a:hover { text-decoration: underline; }
</style>
