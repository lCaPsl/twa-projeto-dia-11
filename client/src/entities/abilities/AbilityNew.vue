<script setup>
// AbilityNew.vue — a página do formulário: guarda na nossa API (api.js) e navega para o detalhe.
// The form page: saves via our API (api.js) and navigates to the detail (push, not back).
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { create } from './api.js'
import AbilityForm from './AbilityForm.vue'

const router = useRouter()
const error = ref('')

async function onSave(draft) {
  error.value = ''
  try {
    const id = await create(draft)
    router.push({ name: 'ability-detail', params: { id } })
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <p><RouterLink :to="{ name: 'abilities-list' }">← Abilities</RouterLink></p>
  <h2>New ability</h2>
  <p v-if="error" class="status">Error: {{ error }}</p>
  <AbilityForm @save="onSave" />
</template>