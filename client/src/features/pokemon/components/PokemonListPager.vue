<script setup>
// Previous / range / next for the Pokémon list. Page lives in the route (?page=).
defineOptions({ name: 'PokemonListPager' })

defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  rangeLabel: { type: String, required: true },
})
</script>

<template>
  <p class="pager">
    <!-- page - 1 is the previous page; page 2 drops ?page= so the list URL stays /pokemon -->
    <RouterLink
      v-if="page > 1"
      class="pager-link"
      :to="page === 2 ? { name: 'pokemon-list' } : { name: 'pokemon-list', query: { page: page - 1 } }"
    >Previous</RouterLink>
    <span v-else class="pager-disabled">Previous</span>

    <span class="status">{{ rangeLabel }}</span>

    <!-- page + 1 is the next page -->
    <RouterLink
      v-if="page < totalPages"
      class="pager-link"
      :to="{ name: 'pokemon-list', query: { page: page + 1 } }"
    >Next</RouterLink>
    <span v-else class="pager-disabled">Next</span>
  </p>
</template>

<style scoped>
.pager { display: flex; gap: 1rem; align-items: center; margin-top: 1rem; flex-wrap: wrap; }
.pager-link { color: #5b1f2e; text-decoration: none; }
.pager-link:hover { text-decoration: underline; }
.pager-disabled { color: #666; }
</style>
