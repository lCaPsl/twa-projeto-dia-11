<script setup>
// ItemNew.vue — a página do formulário (criar): envia para a API e navega para o item criado.
// Os erros 400 da API voltam ao formulário, ao lado do campo.
// The create page: sends to the API and navigates to the new item. 400 errors go back to the form.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import ItemForm from './ItemForm.vue'
import { create } from './api.js'

const router = useRouter()
const submitting = ref(false)
const serverErrors = ref({}) // { campo: mensagem } do 400
const formError = ref('') //     qualquer outro erro (rede, 500…)

async function onSave(draft) {
  submitting.value = true
  serverErrors.value = {}
  formError.value = ''
  try {
    const item = await create(draft)
    router.push({ name: 'item-detail', params: { id: item.id } })
  } catch (err) {
    if (err.status === 400 && err.errors) serverErrors.value = err.errors
    else formError.value = err.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <p><RouterLink :to="{ name: 'items-list' }">← Items</RouterLink></p>
  <h2>New item</h2>
  <p v-if="formError" class="error">Could not save: {{ formError }}</p>
  <ItemForm :server-errors="serverErrors" :submitting="submitting" submit-label="Create" @save="onSave" />
</template>

<style scoped>
.error { color: #b00020; }
</style>
