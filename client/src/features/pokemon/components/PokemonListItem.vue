<script setup>
// One row on the Pokémon list. The route key stays the document id.
defineOptions({ name: 'PokemonListItem' })

import { formatName } from '../pokemon.api.js'

defineProps({
  id: { type: [Number, String], required: true },
  name: { type: String, required: true },
})
</script>

<template>
  <li>
    <RouterLink :to="{ name: 'pokemon-detail', params: { id } }">{{ formatName(name) }}</RouterLink>
  </li>
</template>

<style scoped>
li { padding: .4rem 0; border-bottom: 1px solid #ddd; }
a { color: #5b1f2e; text-decoration: none; }
a:hover { text-decoration: underline; }
</style>
