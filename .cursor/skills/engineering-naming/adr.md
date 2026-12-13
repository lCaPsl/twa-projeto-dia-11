# Architecture decision records

Status: accepted for new code. Each record can be revised when its exit condition is true. Record a module-level exception beside the code when only one feature differs.

## ADR-1. Organise by feature

**Decision.** Application code lives under `features/<feature>/`. `app/` is bootstrap. `shared/` is code with two or more feature clients and no single feature's vocabulary.

**Rationale.** A change to users then touches one directory. Layer-first trees (`components/`, `services/`, `stores/` at the root) split one change across the repo and invite a shared folder that is only shared by accident.

**Alternatives.** Classic layer folders. A fully domain-driven module with entities, value objects, and application services for every feature.

**Trade-offs.** Cross-cutting changes (the HTTP client, the error shape) still touch `shared/`. Feature folders can hide duplication until the second use.

**Exit.** A module boundary that is deployed, versioned, or staffed separately can become a package. Until then it stays a feature folder.

## ADR-2. Two filename grammars

**Decision.** Vue single-file components are PascalCase. Composable files match their `use*` export. Resource modules are plural lowercase with a dot role (`users.service.ts`). Every other TypeScript module is kebab-case.

**Rationale.** PascalCase matches Vue's recommended template tags and editor completion. Dot roles stay sortable and unambiguous (`users.controller.ts` beside `users.service.ts`). Kebab-case avoids case-only collisions on Windows and macOS default filesystems. The brief mixed `apiClient.ts` and `users.api.ts`; one grammar is required per kind of file.

**Alternatives.** All-kebab Vue files (allowed by the Vue style guide). Nest-style dots on every file, including utilities. camelCase for every TypeScript file.

**Trade-offs.** Contributors must learn two grammars. `useUsers.ts` remains camelCase because the filename is the public function; a second file that differs only by case is a review defect.

**Exit.** A repository that already standardised on kebab-case Vue files keeps that single grammar rather than converting filenames. It does not also introduce PascalCase components.

## ADR-3. Route screens are pages

**Decision.** A route-level component ends in `Page`. Layouts end in `Layout`. New code does not use `View`.

**Rationale.** Vue Router documentation uses "view" for a routed component, and many codebases use `pages/`. Using both suffixes in one app makes search and review guess the role.

**Alternatives.** `*View.vue`. Router-coupled names such as `*Route.vue`.

**Trade-offs.** This client already uses `*Page.vue` (`PokemonCreatePage.vue`, `MoveCreatePage.vue`). Search those names. Route paths and route `name` strings were not renamed.

**Exit.** A router convention that generates routes from a `views/` directory can keep `View` if the whole app uses it and `Page` is absent.

## ADR-4. Base is the only UI prefix

**Decision.** Domain-independent visual primitives use the `Base` prefix. Application chrome uses an explicit name (`AppHeader.vue`) only when it is the shell. Feature components use the domain word first (`UserForm.vue`).

**Rationale.** The Vue style guide strongly recommends a single prefix so primitives cluster in a file list. Allowing `Base`, `App`, and `V` at once removes that clustering.

**Alternatives.** `App*` for every shared control. A design-system package with its own prefix.

**Trade-offs.** `Base` is slightly noisy for a two-component app. The prefix still costs less than a later rename.

**Exit.** A published design system can use its package name as the prefix. The product app still uses one prefix internally.

## ADR-5. Repository is optional

**Decision.** Controllers and services are the default backend split. A repository file is added when persistence must be swapped, when the stored document differs from the domain object enough to isolate mapping, or when service tests need a port instead of a database.

**Rationale.** Express does not provide these layers. A repository that forwards one `collection.insertOne` call duplicates the driver API.

**Alternatives.** Mandatory repository for every resource. Active-record models that own HTTP. Query logic inside controllers.

**Trade-offs.** Teams can under-extract mapping and let drivers leak into services. Review should ask whether the service is still readable, not whether the file exists.

**Exit.** Two persistence technologies for the same entity, or a service that cannot be understood without hiding the driver, justify the port.

## ADR-6. Frontend HTTP stays in the API module

**Decision.** Feature HTTP lives in `users.api.ts`. The composable calls it. There is no default `services/` directory on the frontend.

**Rationale.** A service that only wraps `users.api.ts` adds a hop without a rule. Screen behaviour belongs in the composable or the page.

**Alternatives.** A global API service per resource. Pinia stores that perform every request.

**Trade-offs.** A composable can grow. Split it when it owns two unrelated behaviours, still inside the feature.

**Exit.** Client-side orchestration that is not HTTP (offline queue, multi-step draft sync) can have a feature-local module. Name it for the job (`users.drafts.ts`), not `users.service.ts`, so it is not mistaken for the backend service.

## ADR-7. Case follows the system that stores the name

**Decision.** TypeScript and JSON use camelCase. PostgreSQL uses unquoted snake_case. MongoDB collections are plural lowercase and document fields are camelCase. Mapping sits in the persistence module. The API exposes camelCase and `id`, including when MongoDB stored `_id`.

**Rationale.** PostgreSQL folds unquoted identifiers to lowercase, so camelCase columns require quotes forever. MongoDB documents are consumed by the Node driver as JavaScript objects. One casing across both databases fights one of the engines.

**Alternatives.** snake_case JSON. Quoted camelCase SQL. snake_case MongoDB fields.

**Trade-offs.** Reviewers must expect different names for the same fact at the boundary. That is cheaper than quoted SQL or a hand-rolled MongoDB mapper in every component.

**Exit.** An existing database already in another casing stays. Map at the edge. Do not rename a live collection or table to satisfy the standard.

## ADR-8. Enforce what tools can see

**Decision.** ESLint with eslint-plugin-vue and typescript-eslint enforces identifier and SFC template casing. Prettier enforces format. `tsc` enforces types. CI runs those commands. Filename roles and feature boundaries stay in review.

**Rationale.** There is no Vue rule that requires `Page` or `.service.ts`. `naming-convention` is feature-frozen and its boolean `types` filter needs type-aware lint, which also flags good names such as `disabled`. Pretending a hook enforces architecture creates false confidence.

**Alternatives.** Mandatory boolean-prefix lint. An import-boundary plugin on day one. Architecture tests for every folder.

**Trade-offs.** A wrong folder can merge. Review and the placement table are the control. Add an import restriction when a real cycle or a real cross-feature import appears.

**Exit.** A second broken boundary of the same kind justifies a mechanical rule. Add the narrowest rule that fails that case.
