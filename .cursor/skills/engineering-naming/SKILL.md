---
name: engineering-naming
description: >-
  Engineering naming and architecture standard for Vite, Vue 3, TypeScript,
  Node.js, Express, REST, MongoDB, and PostgreSQL. Use when naming files,
  folders, components, composables, types, APIs, database objects, controllers,
  services, or repositories; when placing code in features or shared modules;
  or when reviewing structure, boundaries, and lint enforcement for this stack.
  In this repository, apply it only inside client/src/features/pokemon/
  (Tiago Leite, Pokémon, https://pokeapi.co/api/v2/pokemon/). Do not use it
  to rename or restructure moves, items, or abilities.
---

# Engineering naming and architecture

Apply this standard when designing, implementing, reviewing, or maintaining Vite, Vue 3, TypeScript, Node.js, and Express code. The rules below are binding. Detail, citations, and the casing catalogue live in the linked references. Read only the reference that the task needs.

## Assumptions

- The stack is Vite, Vue 3 single-file components, TypeScript, Node.js, and Express, with MongoDB, PostgreSQL, or both.
- Feature folders are the default organisation. Extra layers are added only when a named responsibility appears.
- No separate naming-convention source was attached to the skill. Examples in the original brief (`UserCreatePage.vue`, `users.service.ts`, optional repositories) are source-derived. Resolutions of conflicts are marked in [assessment.md](assessment.md).
- This client uses `src/features/<feature>/`, `src/shared/`, `src/app/`, and `*Page.vue` screens. URLs and route names are unchanged. See [adoption.md](adoption.md).
- In this repository the only entity this work may change is Pokémon, owned by Tiago Leite (22508572). Client code is `client/src/features/pokemon/`. Server code is `server/src/entities/pokemon/`. The group API is `/api/pokemon`. The PokéAPI URL is only the source of `server/data/pokemon.json`. Moves, Items, and Abilities belong to the other members. The binding statement is `.cursor/rules/pokemon-member-scope.mdc`. Caderno filenames `model.js`, `router.js`, `schema.js`, and `map.js` stay; do not rename them to `pokemon.routes.js` or `pokemon.service.js`. `schema.js` is the only definition of `LIST_PAGE_SIZE`, `LIST_PAGE_SIZE_MAX`, `MAX_PAGE`, `STORED_PER_FORM_UNIT`, and the name, type, document-id, and Pokédex patterns.

## Read next

- [quick-reference.md](quick-reference.md) for a naming decision during implementation.
- [standard.md](standard.md) for the full rule, trees, and samples.
- [assessment.md](assessment.md) when judging whether a convention is official, source-derived, or a project choice.
- [adr.md](adr.md) when a choice needs its rationale or an exit condition.
- [adoption.md](adoption.md) when rolling the standard into a repository.

`vue-scope-id` still owns `data-v-*` values. Do not invent a second component id.

## File names

| Kind | Pattern | Example |
| --- | --- | --- |
| Vue single-file component | PascalCase, general word first, one role suffix | `UserCreatePage.vue`, `UserForm.vue`, `BaseButton.vue` |
| Composable | camelCase file matching the `use*` export | `useUsers.ts` |
| Resource module | plural lowercase + dot role | `users.service.ts`, `users.api.ts`, `users.routes.ts` |
| Other TypeScript module | kebab-case | `api-client.ts`, `format-date.ts` |
| Directory | kebab-case | `features/user-management/` |
| Test | same stem + `.test.ts` | `users.service.test.ts` |
| Tooling config | the tool's own filename | `vite.config.ts`, `eslint.config.js` |

Use one pattern per responsibility. `userService.ts`, `user-service.ts`, and `user.service.ts` are not alternatives in the same codebase. The resource form is `users.service.ts`.

Route screens use the `Page` suffix. `View` is not a second suffix for new files.

## Identifiers

- Variables, functions, parameters, JSON fields, and MongoDB fields: camelCase.
- Types, interfaces, classes, Vue components: PascalCase. No `I` prefix. No Hungarian notation.
- Booleans read as predicates: `isActive`, `hasAccess`, `canEdit`, `shouldRetry`. Keep native attribute names (`disabled`, `open`) when the prop mirrors HTML.
- Component-local handlers: `handleSubmit`. Callback props: `onSubmit`. Emits declared in script: camelCase (`submit`). Template listeners follow `vue/v-on-event-hyphenation` (`@submit`).
- Composables start with `use`. Async functions do not gain an `Async` suffix.
- Module-level fixed numbers and environment variable names: `MAX_PAGE_SIZE`, `DATABASE_URL`. Ordinary `const` bindings stay camelCase.
- HTTP paths: plural kebab-case nouns (`/api/users`, `/api/users/:userId`). JSON keys: camelCase. PostgreSQL identifiers: unquoted plural snake_case (`users`, `created_at`).

## Where code goes

Frontend:

- `app/` bootstraps the shell: router, providers, app-wide error UI. No feature rules.
- `shared/` holds code used by two or more features and free of one feature's vocabulary.
- `features/<feature>/` owns that feature's pages, components, composables, API module, and types.
- A page composes. A feature component performs one domain interaction. `Base*` is reusable UI with no domain and no store access.
- HTTP calls live in an `api` module. A composable orchestrates the screen. Do not add a frontend `services/` layer for a single endpoint.

Backend:

- Routes bind method, path, and middleware.
- The controller reads the request, validates the HTTP shape, calls one service operation, and maps the result to a status and response body.
- The service owns business rules.
- Persistence mapping lives in one place. Add `users.repository.ts` only when the service must be tested or reused without the database driver, or when the stored shape differs enough to deserve a port.
- Validate HTTP input once, at the controller boundary. Domain checks stay in the service. The database constraint is the backstop.

A name can recur (`createUser`) because each layer owns a different step. The page does not talk to the database. The repository does not choose HTTP status codes.

## Enforcement

ESLint, eslint-plugin-vue, and typescript-eslint can enforce identifier and template casing. Prettier enforces formatting. The TypeScript compiler enforces types. Husky, lint-staged, and CI run those checks. None of them can prove that a feature boundary is correct.

Do not add a linter, a Git hook, or an architecture package until it catches a rule this standard actually made. Boolean-prefix lint is a poor global rule because `disabled` and `loading` are valid names. Filename roles such as `.service.ts` and `Page.vue` are review rules, not built-in ESLint rules.

## Exceptions

Record a departure in the module README or a short ADR: what differs, why, and what would make the standard apply again. Consistency inside the module still holds.

## While editing

1. Name the responsibility before choosing a folder or suffix.
2. Place the file with the feature that owns the vocabulary. Promote it to `shared/` only on the second real use.
3. Match existing public contracts. Do not rename a published route, collection, or table as a drive-by.
4. Keep samples and new code on the patterns in the table above.
5. Skip mass renames. [adoption.md](adoption.md) describes a gradual path.
6. In this repository, put new client files under `client/src/features/pokemon/` and new server files under `server/src/entities/pokemon/`. `/api/pokemon` returns identity, types, size, sprites, and base stats. It does not return an ability, species text, gender, catch rate, evolutions, or weaknesses. Import list limits, patterns, and the ×10 size factor from `schema.js`. Never edit `client/src/entities/moves/`, `client/src/entities/items/`, or `client/src/entities/abilities/`.

## Do not

- Mix `Page` and `View`, or `Base`, `App`, and `V`, for the same kind of component.
- Create parallel `pages/`, `services/`, and `components/` trees that split one feature.
- Treat Dialog and Modal as two component types. The component is a dialog.
- Put secrets, authorization decisions, or persistence details in Vue components.
- Present a project choice as a Vue, Vite, Express, or MongoDB requirement. The authority for each rule is in [standard.md](standard.md).
- Edit another member’s entity to satisfy a Caderno row. Those rows are met on `/api/pokemon`, `client/src/features/pokemon/`, and `server/src/entities/pokemon/` only. Do not seed Moves, Items, or the full Abilities catalogue.
