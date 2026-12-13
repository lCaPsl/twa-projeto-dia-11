---
name: vue-scope-id
description: >-
  Dev Vue scoped-style ids for this app (data-v-component-name) and the rule
  that each element keeps one component id. Use when adding or reviewing Vue
  components, subcomponents, data-v attributes, scope ids, or inspector names.
---

# Vue scope ids

Development scope ids are readable component names. Production keeps Vite's short hash. Do not invent a second identifier.

## Rule

`componentIdGenerator` in `client/src/app/development/component-id.js` builds the id:

1. Drop `src/`, then drop the folders `features`, `pages`, `entities`, `components`, and `views`.
2. Kebab-case the file name (`PokemonListItem` → `pokemon-list-item`). HTML lowercases attribute names, so the split has to happen first.
3. The nearest remaining folder is the parent. Prefix it only when the file id does not already start with that parent.
4. The attribute is `data-v-` plus that id.

A subcomponent does not repeat its parent when the file name already contains it: `features/pokemon/components/PokemonForm.vue` is `data-v-pokemon-form`, not `data-v-pokemon-pokemon-form`. A file that does not start with the folder name keeps the folder: `features/moves/components/MoveForm.vue` is `data-v-moves-move-form`. That Moves path shows the generator only. Pokémon work does not edit `features/moves/`, `features/items/`, or `features/abilities/`. Route screens use the page file name: `PokemonListPage.vue` is `data-v-pokemon-list-page`.

## One id per element

Vue copies the parent scope id onto a child component's root. `scope-id.js` keeps the child's id and drops the later parent id. A list row is `data-v-pokemon-list-item` only. The `<ul>` stays `data-v-pokemon-list-page`.

On `/pokemon/new`, page nodes carry `data-v-pokemon-create-page` only. The form and its fields carry `data-v-pokemon-form` only.

`data-v-app` on the mount wrapper is the root component. Nav links in `App.vue` have no scope id because that file has no scoped style.

`data-cursor-ref` is added by the Cursor IDE inspector and does not exist outside it. Leave it. It is not a component id, and app code must not strip it or mention it.
