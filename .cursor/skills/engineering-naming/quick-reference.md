# Naming cheat sheet

One pattern per row. Details and exceptions: [standard.md](standard.md).

## Files and folders

| Item | Pattern | Example |
| --- | --- | --- |
| Folder | kebab-case | `features/user-management/` |
| Vue component | PascalCase + role | `UserForm.vue` |
| Page | `*Page.vue` | `UserCreatePage.vue` |
| Layout | `*Layout.vue` | `AppLayout.vue` |
| Base UI | `Base*.vue` | `BaseButton.vue` |
| Composable | `use*` camelCase | `useUsers.ts` |
| API module | plural + `.api.ts` | `users.api.ts` |
| HTTP client | kebab-case | `api-client.ts` |
| Route module | plural + `.routes.ts` | `users.routes.ts` |
| Controller | plural + `.controller.ts` | `users.controller.ts` |
| Service | plural + `.service.ts` | `users.service.ts` |
| Repository, when used | plural + `.repository.ts` | `users.repository.ts` |
| HTTP schema | plural + `.schema.ts` | `users.schema.ts` |
| Types | kebab-case or resource name | `user.ts` |
| Constants | `.constants.ts` or beside the owner | `pagination.constants.ts` |
| Utility | kebab-case | `format-date.ts` |
| Test | `*.test.ts` next to the unit | `users.service.test.ts` |
| Config | tool default | `vite.config.ts` |

## Vue

| Item | Pattern | Example |
| --- | --- | --- |
| Component tag in an SFC | PascalCase | `<UserForm />` |
| Prop in script | camelCase | `userId` |
| Prop in template | kebab-case | `user-id` |
| Emit in script | camelCase | `submit` |
| Listener in template | hyphenated | `@submit` |
| Handler | `handle*` | `handleSubmit` |
| Callback prop | `on*` | `onSubmit` |
| Slot | kebab-case | `header-actions` |
| Provide/inject key | camelCase symbol | `userFormKey` |

## TypeScript

| Item | Pattern | Example |
| --- | --- | --- |
| Variable, function, parameter | camelCase | `createUser` |
| Boolean | `is` / `has` / `can` / `should`, or the HTML name | `isActive`, `disabled` |
| Class, interface, type, enum | PascalCase | `User`, `CreateUserInput` |
| Generic | `T` or a descriptive PascalCase name | `T`, `TUser` |
| Type guard | `is*` | `isUser` |
| Constant binding | camelCase | `const defaultPageSize = 20` |
| Fixed environment-style constant | UPPER_CASE | `MAX_PAGE_SIZE` |
| Error code | snake_case | `email_taken` |

## HTTP and data

| Item | Pattern | Example |
| --- | --- | --- |
| Collection path | plural kebab-case | `POST /api/users` |
| Item path | `:param` camelCase | `/api/users/:userId` |
| JSON field | camelCase | `createdAt` |
| Query parameter | camelCase | `pageSize` |
| PostgreSQL table, column, index | plural snake_case, unquoted | `users`, `created_at`, `users_email_idx` |
| Foreign key | singular + `_id` | `user_id` |
| MongoDB collection | plural lowercase | `users` |
| MongoDB field | camelCase | `createdAt` |
| Document key exposed to the app | `id` after mapping | repository maps `_id` to `id` |

## Placement

| Responsibility | Home |
| --- | --- |
| Router, providers | `app/` |
| UI or helpers used by two features | `shared/` |
| One domain | `features/<feature>/` |
| Screen orchestration | `*Page.vue` and a composable |
| HTTP | `*.api.ts` or `*.routes.ts` + `*.controller.ts` |
| Business rules | `*.service.ts` |
| Driver and row mapping | service, or `*.repository.ts` when that port pays for itself |
