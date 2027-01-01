# Frontend structure

```
src/app/
  core/       singletons: config, auth, http, access
  shared/     presentational components, directives, pipes (no business logic)
  features/   vertical slices: [feature]/{pages,components,data-access,state} + [feature].routes.ts
  app.routes.ts      lazy-loads features
  app.component.ts
```

- Dependencies: `features → core, shared`. `core` and `shared` never import `features`.
- Names: `*.page.ts`, `*.component.ts`, `*.service.ts`, `*.api.ts`, `*.store.ts`, `*.guard.ts`, `*.interceptor.ts`, `*.pipe.ts`, `*.directive.ts`.
- No `services/`, `helpers/`, `managers/` folders.
- API URL: `core/config/app-config.ts`.
