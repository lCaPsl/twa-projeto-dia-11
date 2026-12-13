// router.js: uma rota por ecrã. Explicado na Aula 06; até lá, só acrescentar linhas como as do exemplo.
// One route per screen. Explained in Aula 06; until then, only add lines like the example ones.
import { createRouter, createWebHistory } from 'vue-router'
import Home from './Home.vue'
import ItemsList from './entities/items/ItemsList.vue'
import ItemDetail from './entities/items/ItemDetail.vue'
import ItemNew from './entities/items/ItemNew.vue'
import ItemEdit from './entities/items/ItemEdit.vue'
import PokemonList from './features/pokemon/pages/PokemonListPage.vue'
import PokemonDetail from './features/pokemon/pages/PokemonDetailPage.vue'
import PokemonSearch from './features/pokemon/pages/PokemonSearchPage.vue'
import PokemonCreate from './features/pokemon/pages/PokemonCreatePage.vue'
import PokemonEdit from './features/pokemon/pages/PokemonEditPage.vue'
import MovesList from './entities/moves/views/MovesList.vue'
import MoveDetail from './entities/moves/views/MoveDetail.vue'
import MoveNew from './entities/moves/views/MoveNew.vue'
import AbilitiesList from './entities/abilities/AbilitiesList.vue'
import AbilityDetail from './entities/abilities/AbilityDetail.vue'
import AbilityNew from './entities/abilities/AbilityNew.vue'

const routes = [
  { path: '/', name: 'home', component: Home },
  // Items (Diego): /items/new tem de vir antes de /items/:id. /items/new must come before /items/:id
  { path: '/items', name: 'items-list', component: ItemsList },
  { path: '/items/new', name: 'item-new', component: ItemNew },
  { path: '/items/:id', name: 'item-detail', component: ItemDetail },
  { path: '/items/:id/edit', name: 'item-edit', component: ItemEdit },
  // Pokémon (Tiago): /pokemon/new, /pokemon/search e /pokemon/:id/edit têm de vir antes de /pokemon/:id. /pokemon/new, /pokemon/search and /pokemon/:id/edit must come before /pokemon/:id
  { path: '/pokemon', name: 'pokemon-list', component: PokemonList },
  { path: '/pokemon/new', name: 'pokemon-new', component: PokemonCreate },
  { path: '/pokemon/search', name: 'pokemon-search', component: PokemonSearch },
  { path: '/pokemon/:id/edit', name: 'pokemon-edit', component: PokemonEdit },
  { path: '/pokemon/:id', name: 'pokemon-detail', component: PokemonDetail },
  // Moves (Pedro)
  { path: '/moves', name: 'moves-list', component: MovesList },
  { path: '/moves/new', name: 'move-new', component: MoveNew },
  { path: '/moves/:id', name: 'move-detail', component: MoveDetail },
  // Abilities (Elber): /abilities/new antes de /abilities/:id. /abilities/new before /abilities/:id
  { path: '/abilities', name: 'abilities-list', component: AbilitiesList },
  { path: '/abilities/new', name: 'ability-new', component: AbilityNew },
  { path: '/abilities/:id', name: 'ability-detail', component: AbilityDetail },
]

export default createRouter({ history: createWebHistory(), routes })
