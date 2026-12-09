<script setup>
// PokemonForm.vue: draft, v-model modifiers, HTML and computed validation, one emit('save').
// The page decides what create() does with the draft.
defineOptions({ name: 'PokemonForm' })

import { computed, reactive } from 'vue'
import { isSafeName, parseKey } from '../pokemon.api.js'

const emit = defineEmits(['save'])

const form = reactive({
  name: '',
  type: '',
  height: null,
  weight: null,
  description: '',
})

const errors = computed(() => {
  const e = {}
  try {
    parseKey(form.name)
  } catch (err) {
    e.name = err.message
  }
  const type = form.type.trim().toLowerCase()
  if (type && (!isSafeName(type) || /^\d+$/.test(type))) {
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
const isValid = computed(() => Object.keys(errors.value).length === 0)

function submit() {
  if (!isValid.value) return
  emit('save', {
    name: form.name.trim(),
    type: form.type.trim(),
    height: form.height,
    weight: form.weight,
    description: form.description.trim(),
  })
}
</script>

<template>
  <form @submit.prevent="submit">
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

    <label>
      Description
      <textarea v-model.trim="form.description" name="description" rows="3" />
    </label>

    <button type="submit" :disabled="!isValid">Save</button>
  </form>
</template>

<style scoped>
form { display: grid; gap: .75rem; max-width: 28rem; }
label { display: grid; gap: .25rem; color: #222; }
input, textarea {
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
