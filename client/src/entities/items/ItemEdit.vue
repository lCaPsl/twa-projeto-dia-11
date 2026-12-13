<script setup>
// ItemEdit.vue — editar (/items/:id/edit): carrega o item, mostra o MESMO ItemForm já preenchido
// e envia um PUT. · Edit: loads the item, shows the SAME ItemForm pre-filled and sends a PUT.
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoad } from '../../useLoad.js'
import ItemForm from './ItemForm.vue'
import { get, update } from './api.js'

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id)

const { status, error, data: item, reload } = useLoad((signal) => get(id.value, signal), id)

const submitting = ref(false)
const serverErrors = ref({})
const formError = ref('')

async function onSave(draft) {
  submitting.value = true
  serverErrors.value = {}
  formError.value = ''
  try {
    await update(id.value, draft)
    router.push({ name: 'item-detail', params: { id: id.value } })
  } catch (err) {
    if (err.status === 400 && err.errors) serverErrors.value = err.errors
    else formError.value = err.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <p><RouterLink :to="{ name: 'item-detail', params: { id } }">← Back to item</RouterLink></p>
  <h2>Edit item</h2>
  <p v-if="status === 'loading'" class="status">Loading…</p>
  <p v-else-if="status === 'error'" class="status">
    Error: {{ error }} <button type="button" @click="reload">Retry</button>
  </p>
  <template v-else>
    <p v-if="formError" class="error">Could not save: {{ formError }}</p>
    <!-- :key — se o id mudar, o formulário recomeça com os dados do novo item -->
    <ItemForm
      :key="item.id"
      :initial="item"
      :server-errors="serverErrors"
      :submitting="submitting"
      submit-label="Save changes"
      @save="onSave"
    />
  </template>
</template>

<style scoped>
.error { color: #b00020; }
</style>
