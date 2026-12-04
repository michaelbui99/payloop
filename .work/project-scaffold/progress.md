# Progress: project-scaffold

Status: implementing    Round: 1    Branch: feat/project-scaffold
Spec approved at: 46484f3cd926b9512335f5b810cdfa808f2b0945

## Next step

Create the backend foundation: `global.json`, `Directory.Build.props`,
`Directory.Packages.props`, `.editorconfig`, the solution and the five backend
projects, so `dotnet build` passes (AC-1).

## Plan

- [ ] Backend foundation: SDK pin, quality gates, solution + 5 projects (AC-1)
- [ ] Database: DbUp runner and the three scripts, `compose.yaml`, `.env.example` (AC-3, FR-2)
- [ ] Tenancy: entities, `PayloopDbContext` filter/stamping, tenant context (AC-4, BR-1, BR-2)
- [ ] Errors: domain exceptions + ProblemDetails middleware (FR-1)
- [ ] Contract: `api/` sources, Redocly lint + bundle (AC-5)
- [ ] Health slice backend: probe, service, controller against the bundle (AC-8, AC-6)
- [ ] Backend tests: domain, application, architecture, integration incl. tenant isolation and endpoint coverage (AC-2, AC-3, AC-4, AC-6, FR-1)
- [ ] Frontend: Angular workspace, generated client, health screen and tests (AC-7, AC-9, AC-10)
- [ ] Docs sync (`ARCHITECTURE.md`, `docs/domain.md` if stale) and full check run

## Log

- 2026-12-04: Started. Docker is not installed in this environment, so
  Testcontainers integration tests are written but cannot be executed here;
  build/format/unit tests and both npm sides are verified. Recorded in the
  hand-back summary.

## Fold-back (completed by /finish)

- [ ] Durable decisions recorded: spec section 8 or a conventions line; an ADR only if it passes the gate and the human agreed
- [ ] Deviations: spec updated to match the code
- [ ] Spec sections 1-8 match the code and the committed OpenAPI bundle
- [ ] `docs/domain.md` and `ARCHITECTURE.md` updated
- [ ] New conventions added to `docs/conventions.md`
- [ ] Remaining minor/nit findings reported to the human
- [ ] Nothing else in `.work/<slug>/` is worth keeping
