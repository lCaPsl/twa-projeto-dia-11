<script setup>
// ItemForm.vue — o MESMO formulário para criar e editar. Rascunho reactive, v-model com modificadores,
// validação no cliente (computed) e, ao lado de cada campo, o erro 400 que a API devolveu.
// The SAME form for create and edit: a reactive draft, v-model modifiers, client-side validation (computed)
// and, next to each field, the 400 error the API returned.
import { reactive, computed, ref, watch } from 'vue'
import { useLoad } from '../../useLoad.js'
import { listMoves, POCKETS } from './api.js'

const props = defineProps({
  initial: { type: Object, default: null }, //   o item a editar (ausente ao criar)
  serverErrors: { type: Object, default: () => ({}) }, // { campo: mensagem } vindo da API
  submitting: { type: Boolean, default: false },
  submitLabel: { type: String, default: 'Save' },
})
const emit = defineEmits(['save'])

const draft = reactive({
  name: props.initial?.name ?? '',
  pocket: props.initial?.pocket ?? 'misc',
  category: props.initial?.category ?? '',
  cost: props.initial?.cost ?? 0,
  effect: props.initial?.effect ?? '',
  sprite: props.initial?.sprite ?? '',
  // a API devolve o move resolvido (objeto); o <select> quer só o id
  move: props.initial?.move?.id ?? props.initial?.move?._id ?? (typeof props.initial?.move === 'string' ? props.initial.move : ''),
})

// os moves para o <select> (a API do Pedro); se não houver, o campo fica só com "— none —"
const { data: moves } = useLoad((signal) => listMoves(signal))
const moveOptions = computed(() => {
  const list = moves.value ?? []
  // ao editar, garante que o move atual aparece mesmo que não venha na primeira página dos moves
  const current = props.initial?.move
  if (current && typeof current === 'object' && !list.some((m) => m.id === (current.id ?? current._id))) {
    return [{ id: current.id ?? current._id, name: current.name }, ...list]
  }
  return list
})

// erros do cliente (antes de enviar) + erros do servidor (depois de enviar)
const errors = computed(() => {
  const e = {}
  if (draft.name.trim().length < 2) e.name = 'Name needs at least 2 characters.'
  if (!draft.category.trim()) e.category = 'Category is required.'
  if (!Number.isFinite(draft.cost) || draft.cost < 0) e.cost = 'Cost must be a number ≥ 0.'
  return e
})
const isValid = computed(() => Object.keys(errors.value).length === 0)

// os erros do servidor mostram-se até o utilizador mexer nesse campo
const fromServer = ref({ ...props.serverErrors })
watch(() => props.serverErrors, (value) => (fromServer.value = { ...value }))
for (const field of Object.keys(draft)) {
  watch(() => draft[field], () => {
    if (field in fromServer.value) {
      const { [field]: _gone, ...rest } = fromServer.value
      fromServer.value = rest
    }
  })
}
const messageFor = (field) => errors.value[field] ?? fromServer.value[field]

function submit() {
  if (!isValid.value) return
  emit('save', { ...draft, move: draft.move || null })
}
</script>

<template>
  <form @submit.prevent="submit">
    <label>Name
      <input v-model.trim="draft.name" required minlength="2" maxlength="60" />
      <small v-if="messageFor('name')">{{ messageFor('name') }}</small>
    </label>

    <label>Pocket
      <select v-model="draft.pocket">
        <option v-for="p in POCKETS" :key="p" :value="p">{{ p }}</option>
      </select>
      <small v-if="fromServer.pocket">{{ fromServer.pocket }}</small>
    </label>

    <label>Category
      <input v-model.trim="draft.category" required maxlength="60" />
      <small v-if="messageFor('category')">{{ messageFor('category') }}</small>
    </label>

    <label>Cost
      <input v-model.number="draft.cost" type="number" min="0" required />
      <small v-if="messageFor('cost')">{{ messageFor('cost') }}</small>
    </label>

    <label>Effect
      <textarea v-model.trim="draft.effect" rows="3" maxlength="500" />
      <small v-if="fromServer.effect">{{ fromServer.effect }}</small>
    </label>

    <label>Sprite (image URL)
      <input v-model.trim="draft.sprite" type="url" placeholder="https://…" />
      <small v-if="fromServer.sprite">{{ fromServer.sprite }}</small>
    </label>

    <label>Teaches move (for TMs/HMs)
      <select v-model="draft.move">
        <option value="">— none —</option>
        <option v-for="m in moveOptions" :key="m.id" :value="m.id">{{ m.name }}</option>
      </select>
      <small v-if="fromServer.move">{{ fromServer.move }}</small>
    </label>

    <button type="submit" :disabled="!isValid || submitting">{{ submitting ? 'Saving…' : submitLabel }}</button>
  </form>
</template>

<style scoped>
form { display: grid; gap: .75rem; max-width: 28rem; }
label { display: grid; gap: .25rem; }
small { color: #b00020; }
</style>
