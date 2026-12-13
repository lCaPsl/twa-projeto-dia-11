<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, ref } from 'vue'
import MoveTypeBadge from './MoveTypeBadge.vue'
import { listPokemons } from '../api/api.js'

const emit = defineEmits(['save'])
const pokemons = ref([])
const pokemonStatus = ref('loading')
const pokemonLoadError = ref('')
let pokemonController

const draft = reactive({
  name: '',
  type: 'normal',
  damageClass: 'status',
  power: null,
  accuracy: null,
  pp: null,
  effect: '',
  pokemons: [],
})

const errors = computed(() => {
  const result = {}
  if (draft.name.length < 2) result.name = 'Name needs at least 2 characters.'
  for (const field of ['power', 'pp']) {
    if (draft[field] !== null && (!Number.isInteger(draft[field]) || draft[field] < 0)) {
      result[field] = `${field === 'pp' ? 'PP' : 'Power'} must be a non-negative whole number.`
    }
  }
  if (draft.accuracy !== null && (!Number.isFinite(draft.accuracy) || draft.accuracy < 0 || draft.accuracy > 100)) {
    result.accuracy = 'Accuracy must be between 0 and 100.'
  }
  return result
})
const isValid = computed(() => Object.keys(errors.value).length === 0)

async function loadPokemons() {
  pokemonController?.abort()
  pokemonController = new AbortController()
  pokemonStatus.value = 'loading'
  pokemonLoadError.value = ''

  try {
    pokemons.value = await listPokemons(pokemonController.signal)
    pokemonStatus.value = 'loaded'
  } catch (error) {
    if (error?.name === 'AbortError') return
    pokemonLoadError.value = error instanceof Error ? error.message : String(error)
    pokemonStatus.value = 'error'
  }
}

function submit() {
  if (isValid.value && pokemonStatus.value === 'loaded') emit('save', { ...draft, pokemons: [...draft.pokemons] })
}

onMounted(loadPokemons)
onBeforeUnmount(() => pokemonController?.abort())
</script>

<template>
  <form @submit.prevent="submit">
    <label>Name
      <input v-model.trim="draft.name" required minlength="2" autocomplete="off" />
      <small v-if="errors.name">{{ errors.name }}</small>
    </label>

    <label>Type
      <select v-model="draft.type" required>
        <option value="normal">Normal</option>
        <option value="fire">Fire</option>
        <option value="water">Water</option>
        <option value="electric">Electric</option>
        <option value="grass">Grass</option>
        <option value="ice">Ice</option>
        <option value="fighting">Fighting</option>
        <option value="poison">Poison</option>
        <option value="ground">Ground</option>
        <option value="flying">Flying</option>
        <option value="psychic">Psychic</option>
        <option value="bug">Bug</option>
        <option value="rock">Rock</option>
        <option value="ghost">Ghost</option>
        <option value="dragon">Dragon</option>
        <option value="dark">Dark</option>
        <option value="steel">Steel</option>
        <option value="fairy">Fairy</option>
      </select>
      <MoveTypeBadge :type="draft.type" />
    </label>

    <label>Damage class
      <select v-model="draft.damageClass" required>
        <option value="physical">Physical</option>
        <option value="special">Special</option>
        <option value="status">Status</option>
      </select>
    </label>

    <label>Power
      <input v-model.number="draft.power" type="number" min="0" step="1" />
      <small v-if="errors.power">{{ errors.power }}</small>
    </label>

    <label>Accuracy (%)
      <input v-model.number="draft.accuracy" type="number" min="0" max="100" />
      <small v-if="errors.accuracy">{{ errors.accuracy }}</small>
    </label>

    <label>PP
      <input v-model.number="draft.pp" type="number" min="0" step="1" />
      <small v-if="errors.pp">{{ errors.pp }}</small>
    </label>

    <label>Effect
      <textarea v-model.trim="draft.effect" rows="3" />
    </label>

    <fieldset>
      <legend>Pokémon that can learn this move</legend>
      <p v-if="pokemonStatus === 'loading'" role="status">Loading Pokémon…</p>
      <div v-else-if="pokemonStatus === 'error'" role="alert">
        <p>Could not load Pokémon: {{ pokemonLoadError }}</p>
        <button type="button" @click="loadPokemons">Retry</button>
      </div>
      <p v-else-if="pokemons.length === 0">No Pokémon found.</p>
      <div v-else class="pokemon-options">
        <label v-for="pokemon in pokemons" :key="pokemon.id" class="pokemon-option">
          <input v-model="draft.pokemons" type="checkbox" :value="pokemon.id" />
          {{ pokemon.name }}
        </label>
      </div>
      <small v-if="pokemonStatus === 'loaded'">{{ draft.pokemons.length }} selected</small>
    </fieldset>

    <button type="submit" :disabled="!isValid || pokemonStatus !== 'loaded'">Save move</button>
  </form>
</template>

<style scoped>
form { display: grid; gap: .75rem; max-width: 28rem; }
label { display: grid; gap: .25rem; }
input, select, textarea { font: inherit; }
small { color: #b00020; }
fieldset { display: grid; gap: .4rem; border: 1px solid #aaa; }
.pokemon-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: .25rem .75rem; max-height: 14rem; overflow: auto; }
.pokemon-option { display: flex; align-items: center; gap: .4rem; }
.pokemon-option input { margin: 0; }
</style>
