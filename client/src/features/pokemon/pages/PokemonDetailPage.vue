<script setup>
// PokemonDetailPage.vue: simple detail layout (nav palette, no fill backgrounds).
defineOptions({ name: 'PokemonDetailPage' })

import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useLoad } from '../../../useLoad.js'
import {
  get,
  formatId,
  formatName,
  heightMeters,
  weightKg,
  loadFailure,
  remove,
} from '../pokemon.api.js'
import { getMovesItemsAbilities } from '../api/get-moves-items-abilities.js'
import { createLogger } from '../../../app/development/index.js'

const log = createLogger('PokemonDetail')

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id)
const deleteError = ref('')
const requestKey = ref(String(route.params.id ?? ''))
const canonicalName = ref('')

watch(id, (next) => {
  const value = String(next ?? '')
  if (!value || value === requestKey.value || value === canonicalName.value) return
  canonicalName.value = ''
  requestKey.value = value
})

const { status, error, data: pokemon, reload } = useLoad(async (signal) => {
  const key = requestKey.value
  log.log('ui:detail-load', { path: route.fullPath, id: key })
  try {
    const result = await get(key, { signal })
    const linked = await getMovesItemsAbilities([{ id: result.id, name: result.name }], signal)
    const row = linked[result.id] ?? { moves: [], abilities: [], items: [] }
    log.log('ui:detail-ready', { id: result.id, name: result.name })
    canonicalName.value = result.name
    if (String(route.params.id ?? '') !== result.name) {
      router.replace({ name: 'pokemon-detail', params: { id: result.name } })
    }
    return { ...result, moves: row.moves, abilities: row.abilities, items: row.items }
  } catch (err) {
    const message = loadFailure(err, signal)
    if (message == null) {
      log.log('ui:detail-aborted')
      throw err
    }
    const text = message === 'HTTP 404' ? `Pokémon "${key}" not found` : message
    log.error('ui:detail-error', text)
    throw new Error(text)
  }
}, requestKey)

const hasStats = computed(() => (pokemon.value?.stats ?? []).some((stat) => stat.value != null))

async function handleDelete() {
  deleteError.value = ''
  if (!window.confirm('Delete this Pokémon?')) return
  try {
    await remove(pokemon.value.id)
    router.push({ name: 'pokemon-list' })
  } catch (err) {
    deleteError.value = err?.message || 'Could not delete'
  }
}
</script>

<template>
  <p class="back"><RouterLink to="/pokemon">← Pokémon</RouterLink></p>

  <p v-if="status === 'loading'" class="status">Loading…</p>
  <p v-else-if="status === 'error'" class="status">
    Error: {{ error }} <button type="button" @click="reload">Retry</button>
  </p>

  <article v-else class="detail">
    <header class="hero">
      <div class="hero-left">
        <h2 class="title">{{ formatName(pokemon.name) }}</h2>
        <div class="sprites">
          <img v-if="pokemon.sprite" :src="pokemon.sprite" :alt="formatName(pokemon.name)" />
          <img
            v-if="pokemon.spriteShiny"
            :src="pokemon.spriteShiny"
            :alt="formatName(pokemon.name) + ' shiny'"
          />
        </div>
      </div>

      <div class="hero-right">
        <div class="hero-meta">
          <span class="id">{{ formatId(pokemon.id, pokemon.pokeNumber) }}</span>
          <span v-for="t in pokemon.types" :key="t" class="tag">{{ formatName(t) }}</span>
        </div>
        <p class="actions">
          <RouterLink :to="{ name: 'pokemon-edit', params: { id: pokemon.name } }">Edit</RouterLink>
          ·
          <button type="button" class="linkish" @click="handleDelete">Delete</button>
        </p>
        <p v-if="deleteError" class="status">{{ deleteError }}</p>

        <dl class="attrs">
          <dt>Height</dt><dd>{{ heightMeters(pokemon.height) }}</dd>
          <dt>Weight</dt><dd>{{ weightKg(pokemon.weight) }}</dd>
          <dt>Moves</dt>
          <dd>
            <template v-for="(move, index) in pokemon.moves" :key="move.id">
              <span v-if="index">, </span>
              <RouterLink :to="{ name: 'move-detail', params: { id: move.id } }">{{ formatName(move.name) }}</RouterLink>
            </template>
            <template v-if="!pokemon.moves.length">—</template>
          </dd>
          <dt>Abilities</dt>
          <dd>
            <template v-for="(ability, index) in pokemon.abilities" :key="ability.id">
              <span v-if="index">, </span>
              <RouterLink :to="{ name: 'ability-detail', params: { id: ability.id } }">{{ formatName(ability.name) }}</RouterLink>
            </template>
            <template v-if="!pokemon.abilities.length">—</template>
          </dd>
          <dt>Items</dt>
          <dd>
            <template v-for="(item, index) in pokemon.items" :key="item.id">
              <span v-if="index">, </span>
              <RouterLink :to="{ name: 'item-detail', params: { id: item.id } }">{{ formatName(item.name) }}</RouterLink>
            </template>
            <template v-if="!pokemon.items.length">—</template>
          </dd>
        </dl>
      </div>
    </header>

    <section v-if="hasStats">
        <h3>Base Stats</h3>
        <ul class="stats">
          <li v-for="s in pokemon.stats" :key="s.key">
            <span class="stat-label">{{ s.label }}</span>
            <span class="stat-value">{{ s.value == null ? 'n/a' : s.value }}</span>
          </li>
        </ul>
        <p class="total"><span>Total</span><strong>{{ pokemon.statsTotal }}</strong></p>
    </section>
  </article>
</template>

<style scoped>
/* Palette from global nav: text #222, accent #5b1f2e, muted #666, line #ddd */
.back { margin-bottom: .75rem; }
.back a,
.detail a { color: #5b1f2e; text-decoration: none; }
.back a:hover { text-decoration: underline; }

.detail { display: flex; flex-direction: column; gap: 1.5rem; }

.hero {
  display: grid;
  grid-template-columns: minmax(140px, 200px) 1fr;
  gap: 1.25rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #ddd;
}

.title { margin: 0 0 .5rem; font-size: 1.5rem; text-align: center; color: #222; }
.sprites { display: flex; justify-content: center; gap: .25rem; }
.sprites img { width: 96px; height: 96px; image-rendering: pixelated; }

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .5rem .75rem;
  margin-bottom: .75rem;
}
.id { color: #666; font-weight: 600; }
.actions { margin: 0 0 .75rem; }
.actions a,
.linkish { color: #5b1f2e; text-decoration: none; background: none; border: 0; padding: 0; font: inherit; cursor: pointer; }
.actions a:hover,
.linkish:hover { text-decoration: underline; }

.tag {
  color: #5b1f2e;
  border: 1px solid #ddd;
  border-radius: 999px;
  padding: .15rem .55rem;
  font-size: .8rem;
}

.attrs {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: .25rem 1rem;
  margin: 0 0 .85rem;
}
.attrs dt { color: #666; }
.attrs dd { margin: 0; color: #222; }

.detail h3 {
  margin: 0 0 .75rem;
  font-size: 1.05rem;
  color: #222;
  padding-bottom: .35rem;
  border-bottom: 1px solid #ddd;
}

.stats { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .5rem; max-width: 24rem; }
.stats li {
  display: grid;
  grid-template-columns: 1fr max-content;
  gap: .5rem;
  align-items: baseline;
  padding: .25rem 0;
  border-bottom: 1px solid #ddd;
}
.stat-label { font-size: .85rem; color: #666; }
.stat-value { font-weight: 600; font-size: .85rem; color: #222; }
.total {
  display: flex;
  justify-content: space-between;
  margin: .85rem 0 0;
  padding-top: .65rem;
  border-top: 1px solid #ddd;
  color: #222;
}

@media (max-width: 720px) {
  .hero { grid-template-columns: 1fr; }
  .title { text-align: left; }
  .sprites { justify-content: flex-start; }
}
</style>
