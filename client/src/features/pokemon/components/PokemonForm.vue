<script setup>
// PokemonForm.vue: draft, v-model modifiers, HTML and computed validation, one emit('save').
// The page decides create vs update. Server 400 errors appear beside the field.
defineOptions({ name: 'PokemonForm' })

import { computed, reactive, watch } from 'vue'
import { TYPE_PATTERN, formFromStored, parseKey } from '../pokemon.api.js'

const props = defineProps({
  initial: { type: Object, default: null },
  serverErrors: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['save'])

const form = reactive({
  name: '',
  type: '',
  height: null,
  weight: null,
})

function applyInitial(src) {
  if (!src) return
  form.name = src.name ?? ''
  form.type = src.types?.[0] ?? src.type ?? ''
  form.height = formFromStored(src.height) // stored decimetres to the metres field
  form.weight = formFromStored(src.weight) // stored hectograms to the kilograms field
}

watch(() => props.initial, applyInitial, { immediate: true })

const errors = computed(() => {
  const e = { ...props.serverErrors }
  try {
    parseKey(form.name)
  } catch (err) {
    e.name = err.message
  }
  const type = form.type.trim().toLowerCase()
  if (type && !TYPE_PATTERN.test(type)) {
    e.type = 'Use a type name such as fire, or leave it empty.'
  }
  if (typeof form.height === 'number' && !Number.isNaN(form.height) && form.height < 0) {
    e.height = 'Height must be a number of metres, 0 or more.'
  }
  if (typeof form.weight === 'number' && !Number.isNaN(form.weight) && form.weight < 0) {
    e.weight = 'Weight must be a number of kilograms, 0 or more.'
  }
  return e
})
const isValid = computed(() => {
  const client = { ...errors.value }
  for (const key of Object.keys(props.serverErrors || {})) delete client[key]
  return Object.keys(client).length === 0
})

function handleSubmit() {
  if (!isValid.value) return
  emit('save', {
    name: form.name.trim(),
    type: form.type.trim(),
    height: form.height,
    weight: form.weight,
  })
}
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <label>
      Name
      <input v-model.trim="form.name" name="name" required minlength="1" autocomplete="off" />
      <small v-if="errors.name">{{ errors.name }}</small>
    </label>

    <label>
      Type
      <input v-model.trim="form.type" name="type" autocomplete="off" />
      <small v-if="errors.type">{{ errors.type }}</small>
    </label>

    <label>
      Height (m)
      <input v-model.number="form.height" name="height" type="number" min="0" step="0.1" />
      <small v-if="errors.height">{{ errors.height }}</small>
    </label>

    <label>
      Weight (kg)
      <input v-model.number="form.weight" name="weight" type="number" min="0" step="0.1" />
      <small v-if="errors.weight">{{ errors.weight }}</small>
    </label>

    <button type="submit" :disabled="!isValid">Save</button>
  </form>
</template>

<style scoped>
form { display: grid; gap: .75rem; max-width: 28rem; }
label { display: grid; gap: .25rem; color: #222; }
input {
  padding: .35rem .5rem;
  border: 1px solid #ddd;
  background: none;
  color: #222;
  font: inherit;
}
button {
  justify-self: start;
  border: 1px solid #ddd;
  background: none;
  color: #5b1f2e;
  padding: .35rem .75rem;
  cursor: pointer;
  font: inherit;
}
button:disabled { color: #666; cursor: default; }
button:not(:disabled):hover { text-decoration: underline; }
small { color: #b00020; }
</style>
