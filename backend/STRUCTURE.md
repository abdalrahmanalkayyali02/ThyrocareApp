# Backend structure

```
src/
  core/          infra: config, database, audit, auth (guard, refresh tokens)
  common/        shared types, pipes, decorators
  integrations/  external service clients (cloudinary)
  modules/       business features (auth, user, file, health)
  events/        event listeners
  commands/      CLI jobs, cron
  app.module.ts
  main.ts
test/            e2e
```

## Naming
- Domain folders singular (`user/`), reusable folders plural (`pipes/`).
- `[name].service.ts`, `[name].module.ts`, `[name].schema.ts`, `[action]-[entity].dto.ts`, `[provider]-[entity].client.ts`, `[name].guard.ts`.
- Unit test beside the file (`*.spec.ts`), e2e in `test/` (`*.e2e-spec.ts`).

## Placement
Feature → `modules/[feature]/`. DTO → `modules/[feature]/dto/`. Module-only util → `modules/[feature]/utils/`, shared → `common/utils/`. Auth/DB config → `core/`. External API → `integrations/`. Job → `commands/`.

## Database rules
- Business collections extend `AuditedDocument` and use `timestamps: true`; services set `createdBy` / `updatedBy`.
- Soft delete (`deletedAt`, `deletedBy`); every read filters `deletedAt: null`.
- Writes worth tracing call `AuditService.record()` (`audit_logs`, append-only). No secrets in metadata.
- Index what you query. `updateOne` does not run optimistic concurrency; put the expected state in the filter.

## Seed
`npm run seed:admin` creates `admin@admin.com` / `admin` (role admin) in `DB_NOSQL`. Local development only.

`npm run seed:content` inserts the pages from `website.docx` (missing ones only).

## Endpoints
| Method | Path | Auth |
|---|---|---|
| GET | `/` | public (keep-alive) |
| POST | `/auth/register`, `/auth/login` | public, throttled |
| POST | `/auth/refresh`, `/auth/logout` | refresh token |
| GET | `/auth/me` | access token |
| POST | `/auth/change-password` | access token |
| GET | `/pages`, `/pages/:slug` | public, published only |
| GET/POST/PUT/DELETE | `/admin/pages[/:id]` | admin |
| GET | `/pages/search?q=&topic=` | public, full text |
| GET | `/settings` | public |
| PUT | `/admin/settings` | admin |
| POST | `/admin/media` (public website photo) | admin |
| POST/GET/DELETE | `/files` (private files) | admin |

Access token 1 day, refresh token 30 days (single use, rotated).
