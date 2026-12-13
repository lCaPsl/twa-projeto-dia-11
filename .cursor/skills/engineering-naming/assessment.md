# Critical assessment

The brief asked for a standard derived from "supplied copied text". The message contained the brief and its examples, not a separate convention list. Findings below assess that brief. Source-derived means the brief stated it. Expert means this standard resolves or extends it. Verified means an official document supports the technical claim.

Nothing here was executed against ESLint or a compiler. Rule names were checked against the published eslint-plugin-vue rule index and the typescript-eslint `naming-convention` page.

## What the brief got right

- Feature-oriented structure is a proportionate default, and layers should be justified.
- `Page` and `View` should not both be live suffixes. The brief's preferred `*Page.vue` is a sound project rule. It is not a Vue requirement. Vue Router describes routed components as views; the style guide does not define `Page`.
- A repository must not be mandatory. Express routing documentation describes `Router` and middleware, not controllers, services, or repositories ([Express routing](https://expressjs.com/en/guide/routing.html)).
- The user flow (page, form, composable, API module, client) is a clear ownership chain.
- Formatting, naming, and architecture are different enforcement problems.
- Mass renaming is a poor adoption plan.
- Boolean, handler, callback, and composable prefixes match widely used Vue and TypeScript practice. The `use` prefix is the Vue composables convention ([Composables](https://vuejs.org/guide/reusability/composables.html)).

## Inconsistencies

| Issue | Why it fails | Resolution |
| --- | --- | --- |
| `useUsers.ts`, `apiClient.ts`, and `users.api.ts` in one flow | Three filename grammars for TypeScript modules | Composables match `use*`. Resource modules use a plural dot role. Other modules are kebab-case, so the client is `api-client.ts` |
| `userService.ts`, `user.service.ts`, `user-service.ts`, `users.service.ts` left open | One responsibility cannot have four legal names | `users.service.ts` only |
| Component table lists Page and View, then says to pick one | The table reads as if both types exist | `Page` is the route screen. `View` is documented as a retired alias |
| Dialog and Modal are separate rows | No distinct responsibility | One dialog component. Modal is how it behaves |
| Section, widget, card, table, empty state, skeleton as peer types of Page and Layout | They are content roles, not architectural homes | They are component names inside a feature or `shared/ui`, not top-level folders |
| Frontend `api/` and `services/` both required | Identical HTTP wrappers | `api/` is the HTTP module. No default frontend service folder |
| Backend diagram always includes a repository | Contradicts the "omit a layer" instruction | The diagram in the standard shows the repository as optional |
| `Base`, `App`, and `V` presented together | The style guide's point is one prefix so files cluster | `Base` only for primitives |

## Technical corrections

| Brief implication | Verified position |
| --- | --- |
| Vite organisation can be prescribed as framework structure | Vite's project rule is that `index.html` at the project root is the entry. Folders under `src/` are a project choice ([Vite guide](https://vite.dev/guide/)) |
| A single component filename case is universally mandatory | Vue strongly recommends picking PascalCase **or** kebab-case for all SFC filenames, for editor completion and case-insensitive disks ([Style guide](https://vuejs.org/style-guide/rules-strongly-recommended.html)) |
| Vue event names should follow Vue 2 kebab-case in script | Vue 3 treats camelCase emits as the natural JavaScript form. Templates still hyphenate under `vue/v-on-event-hyphenation`, which is in the Vue 3 strongly-recommended preset ([eslint-plugin-vue rules](https://eslint.vuejs.org/rules/)) |
| Every listed English casing belongs in the stack | Hungarian notation, Train-Case identifiers, and flatcase are excluded. HTTP header names stay in their protocol form |
| `IUser` or a DTO suffix is required TypeScript | The TypeScript handbook does not require an `I` prefix. This standard forbids it. `naming-convention` can ban `^I[A-Z]` if a team wants a mechanical check |
| ESLint can enforce architecture | `vue/multi-word-component-names` is an essential rule. Casing rules exist. No official rule enforces `*Page.vue`, `.service.ts`, or feature imports. `vue/match-component-file-name` exists and is uncategorized; it checks the component `name`, not the architectural role |
| Boolean prefixes should be linted globally | The published example uses `types: ['boolean']`, `prefix`, and `format: ['PascalCase']` because the prefix is stripped before the format check. That option needs type information. It also rejects `disabled` and `loading` ([naming-convention](https://typescript-eslint.io/rules/naming-convention/)) |
| One database casing for MongoDB and SQL | PostgreSQL folds unquoted identifiers to lowercase ([lexical structure](https://www.postgresql.org/docs/current/sql-syntax-lexical.html)). MongoDB documents restrictions (`$`, `.`, `system.`), not a casing standard ([naming restrictions](https://www.mongodb.com/docs/manual/reference/limits/)) |
| Prettier participates in naming | Prettier formats. It does not rename symbols |

`@typescript-eslint/naming-convention` is feature-frozen. New naming ideas will not become new options in that rule. The page banner says the rule requires type information; the same page then says type information is needed for specific options, including `types`. Treat any config that uses `types` as type-aware lint. This standard does not claim a format-only config was executed.

## Architectural weaknesses in the brief

- Global and feature folders overlap (`components/`, `composables/`, `api/`, `services/`, `stores/`, `types/` at both levels) without an ownership test. The test is: one feature's word stays in that feature; the second caller promotes the file.
- The classification invites a folder per UI pattern (modals, tables, skeletons). Those folders age into junk drawers.
- Identical verbs at every layer (`createUser`) are useful only if the standard says the work differs. The brief asked for that explanation; the standard supplies it.
- Security and accessibility were goals without rules. The standard places input validation at the HTTP boundary, keeps `vue/no-v-html` available through the recommended Vue preset, and treats authorization as a service decision.

## Missing pieces the standard adds

Test filenames, error-code casing, barrel-file limits, case-insensitive filesystems, singular types versus plural modules, SQL/Mongo/JSON mapping, and the difference between an environment variable name and a camelCase config property.

## Recommendations that are project choices

These are expert decisions, not framework requirements: feature folders, the `Page` suffix, `Base` as the only primitive prefix, dot-role resource files, optional repositories, camelCase JSON, snake_case SQL, camelCase MongoDB fields, and unversioned `/api` until a breaking change must coexist with the old contract.
