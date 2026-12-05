# Feature index

One live document per feature, `docs/features/<slug>.md`. Copy `_template.md`
to start. Update this table whenever a status changes.

| Slug                  | Title                                              | Status | Depends on                                            |
| --------------------- | -------------------------------------------------- | ------ | ----------------------------------------------------- |
| `project-scaffold`    | Monorepo skeleton: backend, frontend, DB, gates     | done |                                                      |
| `app-shell`           | Design-system foundation + responsive navigation   | awaiting-approval | project-scaffold                                      |
| `statement-import`    | Upload statements + column mapping                 | idea   | project-scaffold, app-shell                           |
| `recurring-detection` | Detect recurring payments                          | idea   | statement-import                                      |
| `categorization`      | Categorize recurring payments                      | idea   | recurring-detection                                   |
| `history-overview`    | Historical overview of subscriptions               | idea   | recurring-detection                                   |
| `dashboard`           | Dashboard                                          | idea   | recurring-detection, categorization, history-overview |

Suggested order: project-scaffold -> app-shell -> statement-import ->
recurring-detection -> categorization -> history-overview -> dashboard.

Notes:
- `project-scaffold` is the walking skeleton: solution and Angular workspace,
  quality gates (nullable, warnings as errors, analyzers, `.editorconfig`,
  Central Package Management, `global.json`), `compose.yaml` for PostgreSQL,
  DbUp runner with the `tenants` table and default tenant, tenant context and
  query-filter infrastructure, error-handling middleware, the design-first
  OpenAPI source under `api/` with Redocly lint and bundle, client generation,
  test projects (including architecture tests). CI is deferred (spec section 8);
  the same checks are documented commands for now.
- `app-shell` delivers the design-system foundation that `project-scaffold` did
  not (`styles/` tokens and Material theme, self-hosted fonts and icons,
  light/dark toggle; see `docs/design-system.md` §12), the responsive navigation
  with placeholder destinations, and the first `pl-*` primitives. It moves the
  health screen from `/` to Settings > System status.
- `recurring-detection` was not in the original list, but is the core
  capability the other features build on, so it gets its own spec.
