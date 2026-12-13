# Adoption

Apply the standard to new work first. Rename existing code when a name causes a real mistake, or when that module is already being restructured.

## 1. Establish the baseline

Record the current layout in the module README if it differs from [standard.md](standard.md).

This client uses `client/src/features/<feature>/`. Course edits stay in `client/src/features/pokemon/` (`PokemonCreatePage.vue` and the rest of that feature). `HomePage.vue` is the shared home screen. Other feature folders are present and are not this member’s to change. The dev logger still lives at `client/src/entities/Pokemon/api/development/log.js` and is re-exported from `client/src/app/development/index.js`.

## 2. Approve the naming rules

Accept the file grammar in [SKILL.md](SKILL.md) and the records in [adr.md](adr.md). If the repository already uses one Vue filename case everywhere, keep that case (ADR-2 exit) and write it down.

## 3. Establish module boundaries

For each new feature, create `features/<feature>/` and put pages, components, composables, the API module, and types there. Add `shared/` only for code with two callers. On the server, start with routes, controller, schema, and service. Add a repository only for the reasons in ADR-5.

## 4. Configure tooling

When the package does not already lint:

1. Add ESLint, `eslint-plugin-vue`, and `typescript-eslint`.
2. Start from `plugin:vue` `flat/strongly-recommended` plus `typescript-eslint` recommended.
3. Enable the extra Vue casing rules listed in [standard.md](standard.md).
4. Add Prettier without a second formatter.
5. Add `tsc --noEmit` to CI.
6. Add Husky and lint-staged only after the same commands already pass locally and in CI.

Do not turn on a global boolean-prefix rule. Do not add an architecture linter in the same change as the formatter.

## 5. Apply conventions to new code

New files use the cheat sheet. In this repository they go under `client/src/features/pokemon/` (pages, components, and `pokemon.api.js`). That folder is Tiago Leite’s entity. Its public endpoint is `https://pokeapi.co/api/v2/pokemon/`. Use PascalCase components, `use*` composables, and one resource-module grammar. Do not recreate `client/src/entities/`.

Do not add or edit files under `features/moves/`, `features/items/`, or `features/abilities/`. Those endpoints are Pedro Silva, Diego Vilela, and Elber António. Caderno tasks for this work are applied to Pokémon only.

## 6. Improve existing code gradually

Rename when:

- two suffixes mean the same role in one feature (`UserPage.vue` and `UserView.vue`);
- a file name hides the wrong layer (HTTP inside `UserForm.vue`);
- a case-only duplicate can appear on disk.

Leave published URLs, collection names, table names, and stored JSON keys in place. Map them at the boundary.

One pull request should correct one feature or one rule, and it should leave the tree buildable.

## 7. Monitor in CI

CI fails on the lint and type commands. Review checks the items CI cannot see:

- the file sits in the feature that owns the vocabulary;
- the page does not call the database or the driver;
- the controller does not contain the business rule;
- the public error body matches the contract;
- a new abstraction replaces a real duplication.

A failed review comment names the rule and the file. It does not ask for a repository, a store, or a service layer by default.
