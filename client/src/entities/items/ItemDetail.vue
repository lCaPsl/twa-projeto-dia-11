<script setup>
// ItemDetail.vue — detalhe: o id vem do URL (/items/:id). Daqui editas e apagas (com confirmação).
// Detail: the id comes from the URL. Edit and delete (with confirmation) start here.
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoad } from '../../useLoad.js'
import { get, remove } from './api.js'

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id)

const { status, error, data: item, reload } = useLoad((signal) => get(id.value, signal), id)

// a API devolve o move resolvido ({ id, name, type }); se o Moves não estiver no servidor vem só o id
const move = computed(() => (item.value?.move && typeof item.value.move === 'object' ? item.value.move : null))

const deleting = ref(false)
const deleteError = ref('')

async function onDelete() {
  if (!window.confirm(`Delete "${item.value.name}"? This cannot be undone.`)) return
  deleting.value = true
  deleteError.value = ''
  try {
    await remove(id.value)
    router.push({ name: 'items-list' })
  } catch (err) {
    deleteError.value = err.message
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <p><RouterLink :to="{ name: 'items-list' }">← Items</RouterLink></p>
  <p v-if="status === 'loading'" class="status">Loading…</p>
  <p v-else-if="status === 'error'" class="status">
    Error: {{ error }} <button type="button" @click="reload">Retry</button>
  </p>
  <template v-else>
    <h2>{{ item.name }}</h2>
    <img v-if="item.sprite" :src="item.sprite" :alt="item.name" width="96" height="96" />
    <dl>
      <dt>Pocket</dt><dd>{{ item.pocket }}</dd>
      <dt>Category</dt><dd>{{ item.category }}</dd>
      <dt>Cost</dt><dd>{{ item.cost }}</dd>
      <dt>Effect</dt><dd>{{ item.effect || '—' }}</dd>
      <dt>Teaches move</dt>
      <dd>
        <RouterLink v-if="move" :to="{ name: 'move-detail', params: { id: move.id ?? move._id } }">{{ move.name }}</RouterLink>
        <template v-else>—</template>
      </dd>
      <dt>Updated</dt><dd>{{ item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '—' }}</dd>
    </dl>

    <p class="actions">
      <RouterLink :to="{ name: 'item-edit', params: { id } }">Edit</RouterLink>
      <button type="button" :disabled="deleting" @click="onDelete">{{ deleting ? 'Deleting…' : 'Delete' }}</button>
    </p>
    <p v-if="deleteError" class="error">Could not delete: {{ deleteError }}</p>
  </template>
</template>

<style scoped>
dl { display: grid; grid-template-columns: max-content 1fr; gap: .25rem 1rem; }
dt { color: #666; }
.actions { display: flex; gap: 1rem; align-items: center; }
.error { color: #b00020; }
</style>
