<script setup>
// One row on the Pokémon list. The name is the route key for the detail screen.
defineOptions({ name: 'PokemonListItem' })

defineProps({
  id: { type: [Number, String], required: true },
  name: { type: String, required: true },
  local: { type: Boolean, default: false },
})
</script>

<template>
  <li>
    <RouterLink :to="{ name: 'pokemon-detail', params: { id } }">{{ name }}</RouterLink>
    <em v-if="local"> · local</em>
  </li>
</template>

<style scoped>
li { padding: .4rem 0; border-bottom: 1px solid #ddd; }
a { color: #5b1f2e; text-decoration: none; }
a:hover { text-decoration: underline; }
</style>
