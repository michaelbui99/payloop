# Feature index

One live document per feature, `docs/features/<slug>.md`. Copy `_template.md`
to start. Update this table whenever a status changes.

| Slug                  | Title                                              | Status | Depends on                                            |
| --------------------- | -------------------------------------------------- | ------ | ----------------------------------------------------- |
| `project-scaffold`    | Monorepo skeleton: backend, frontend, DB, CI, gates | idea   |                                                       |
| `statement-import`    | Upload statements + column mapping                 | idea   | project-scaffold                                      |
| `recurring-detection` | Detect recurring payments                          | idea   | statement-import                                      |
| `categorization`      | Categorize recurring payments                      | idea   | recurring-detection                                   |
| `history-overview`    | Historical overview of subscriptions               | idea   | recurring-detection                                   |
| `dashboard`           | Dashboard                                          | idea   | recurring-detection, categorization, history-overview |

Suggested order: project-scaffold -> statement-import -> recurring-detection ->
categorization -> history-overview -> dashboard.

Notes:
- `project-scaffold` is the walking skeleton: solution and Angular workspace,
  quality gates (nullable, warnings as errors, analyzers, `.editorconfig`,
  Central Package Management, `global.json`), `compose.yaml` for PostgreSQL,
  DbUp runner with the `tenants` table and default tenant, tenant context and
  query-filter infrastructure, error-handling middleware, OpenAPI generation
  and client generation, the design-system foundation (`styles/` tokens and
  Material theme, self-hosted fonts and icons, light/dark toggle; see
  `docs/design-system.md` §12), test projects (including architecture tests), CI
  (with checks that fail when `.work/` holds anything but its README, or when a
  PR title is not a Conventional Commit; the skill's `check-commit-msg.sh` can be
  reused for the latter).
- `recurring-detection` was not in the original list, but is the core
  capability the other features build on, so it gets its own spec.
