// app/router.js — uma rota por ecrã. Explicado na Aula 06; até lá, só acrescentar linhas como as do exemplo.
// One route per screen. Explained in Aula 06; until then, only add lines like the example ones.
import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import ItemListPage from '../features/items/pages/ItemListPage.vue'
import ItemDetailPage from '../features/items/pages/ItemDetailPage.vue'
import ItemCreatePage from '../features/items/pages/ItemCreatePage.vue'
import PokemonListPage from '../features/pokemon/pages/PokemonListPage.vue'
import PokemonDetailPage from '../features/pokemon/pages/PokemonDetailPage.vue'
import PokemonSearchPage from '../features/pokemon/pages/PokemonSearchPage.vue'
import PokemonCreatePage from '../features/pokemon/pages/PokemonCreatePage.vue'
import MoveListPage from '../features/moves/pages/MoveListPage.vue'
import MoveDetailPage from '../features/moves/pages/MoveDetailPage.vue'
import MoveCreatePage from '../features/moves/pages/MoveCreatePage.vue'
import AbilityListPage from '../features/abilities/pages/AbilityListPage.vue'
import AbilityDetailPage from '../features/abilities/pages/AbilityDetailPage.vue'
import AbilityCreatePage from '../features/abilities/pages/AbilityCreatePage.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  // Items (Diego) — /items/new tem de vir antes de /items/:id · /items/new must come before /items/:id
  { path: '/items', name: 'items-list', component: ItemListPage },
  { path: '/items/new', name: 'item-new', component: ItemCreatePage },
  { path: '/items/:id', name: 'item-detail', component: ItemDetailPage },
  // Pokémon (Tiago) — /pokemon/new e /pokemon/search têm de vir antes de /pokemon/:id · /pokemon/new and /pokemon/search must come before /pokemon/:id
  { path: '/pokemon', name: 'pokemon-list', component: PokemonListPage },
  { path: '/pokemon/new', name: 'pokemon-new', component: PokemonCreatePage },
  { path: '/pokemon/search', name: 'pokemon-search', component: PokemonSearchPage },
  { path: '/pokemon/:id', name: 'pokemon-detail', component: PokemonDetailPage },
  // Moves (Pedro)
  { path: '/moves', name: 'moves-list', component: MoveListPage },
  { path: '/moves/new', name: 'move-new', component: MoveCreatePage },
  { path: '/moves/:id', name: 'move-detail', component: MoveDetailPage },
  // Abilities (Elber) — /abilities/new antes de /abilities/:id · /abilities/new before /abilities/:id
  { path: '/abilities', name: 'abilities-list', component: AbilityListPage },
  { path: '/abilities/new', name: 'ability-new', component: AbilityCreatePage },
  { path: '/abilities/:id', name: 'ability-detail', component: AbilityDetailPage },
]

export default createRouter({ history: createWebHistory(), routes })
