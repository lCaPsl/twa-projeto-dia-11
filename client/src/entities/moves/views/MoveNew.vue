<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import MoveForm from '../components/MoveForm.vue'
import { create } from '../api/api.js'

const router = useRouter()
const saveError = ref('')

async function onSave(draft) {
  saveError.value = ''
  try {
    const move = await create(draft)
    router.push({ name: 'move-detail', params: { id: move.id } })
  } catch (error) {
    const fieldErrors = error?.errors
    saveError.value = fieldErrors
      ? Object.values(fieldErrors).join(' ')
      : error instanceof Error ? error.message : String(error)
  }
}
</script>

<template>
  <p><RouterLink :to="{ name: 'moves-list' }">← Moves</RouterLink></p>
  <h2>New move</h2>
  <p v-if="saveError" class="status">Error: {{ saveError }}</p>
  <MoveForm @save="onSave" />
</template>
