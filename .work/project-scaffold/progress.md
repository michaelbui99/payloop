# Progress: project-scaffold

Status: in-code-review    Round: 1    Branch: feat/project-scaffold
Spec approved at: 46484f3cd926b9512335f5b810cdfa808f2b0945

## Next step

Docker-backed verification is complete and the whole backend suite is green (19/19).
Implementation is handed back for review; nothing is half-done.

## Plan

- [x] Backend foundation: SDK pin, quality gates, solution + 5 projects (AC-1)
- [x] Database: DbUp runner and the three scripts, `compose.yaml`, `.env.example` (AC-3, FR-2)
- [x] Tenancy: entities, `PayloopDbContext` filter/stamping, tenant context (AC-4, BR-1, BR-2)
- [x] Errors: domain exceptions + ProblemDetails middleware (FR-1)
- [x] Contract: `api/` sources, Redocly lint + bundle (AC-5)
- [x] Health slice backend: probe, service, controller against the bundle (AC-8, AC-6)
- [x] Backend tests: domain, application, architecture, integration incl. tenant isolation and endpoint coverage (AC-2, AC-3, AC-4, AC-6, FR-1)
- [x] Frontend: Angular workspace, generated client, health screen and tests (AC-7, AC-9, AC-10)
- [x] Docs sync (`ARCHITECTURE.md`, `docs/domain.md` if stale) and full check run

## Log

- 2026-12-04: Started. Docker is not installed in this environment, so
  Testcontainers integration tests are written but cannot be executed here;
  build/format/unit tests and both npm sides are verified. Recorded in the
  hand-back summary.
- 2026-12-04: Non-behavioural spec clarification (section 6): operationId is
  `getHealth`, not `GetHealth`, to follow the camelCase operationId rule in
  `docs/conventions.md`. Only the casing changes; route and payload are unchanged.
- 2026-12-04: `appsettings.json` carries the local compose credentials as a dev
  default so `dotnet run` works after `docker compose up`; they are not secrets
  (`.env.example` publishes the same values) and deployments override
  `ConnectionStrings:Payloop`.
- 2026-12-04: Added YamlDotNet (MIT, verified 2026-12-04) as a test-only
  dependency to parse the bundled contract in the endpoint-coverage test; row
  added to `docs/dependencies.md`.
- 2026-12-04: Redocly `info-license` and `operation-4xx-response` are off: the
  repo has no licence file yet and the health probe deliberately has no 4xx.
- 2026-12-04: `npm run lint` runs angular-eslint plus `prettier --check`; the
  generated client is excluded from both (never edit generated code).
- 2026-12-04: `.nvmrc` pins Node 22 LTS (NFR-7); this machine runs Node 26, so
  the lockfiles were produced with npm 11 there.
- 2026-12-04: Checks: backend build + format clean; Domain/Application/
  Architecture tests green; integration tests except the four Docker-backed ones
  green (middleware FR-1, endpoint coverage AC-6, degraded health AC-8);
  `npm --prefix api lint` and `bundle` green and byte-identical on rerun;
  `npm ci` works in both npm roots; frontend lint, 4 tests and build green.
  `dotnet test src/backend/Payloop.slnx` fails only on the Docker socket
  (`npipe://./pipe/docker_engine`).
- 2026-12-04: `ARCHITECTURE.md` and `docs/domain.md` were checked against the
  code and needed no change: project layout, tenancy, DbUp, contract pipeline and
  the bank_profiles entity already match.
- 2026-12-05: Docker became available (server 29.10.1) and the four
  Testcontainers tests ran for real: `dotnet test src/backend/Payloop.slnx` is
  green, 19 passed / 0 failed / 0 skipped across the four test projects
  (Integration 10/10: AC-3 migrations, AC-4 tenant isolation, AC-8 ok and
  degraded, AC-6 coverage, FR-1 middleware). No code or test change was needed.
  Build and `dotnet format --verify-no-changes` re-run clean.
- 2026-12-05: Angular check (read-only): `package.json` declares `^22.3.0`,
  installed and latest stable are both 22.3.2, so nothing to upgrade.

## Fold-back (completed by /finish)

- [ ] Durable decisions recorded: spec section 8 or a conventions line; an ADR only if it passes the gate and the human agreed
- [ ] Deviations: spec updated to match the code
- [ ] Spec sections 1-8 match the code and the committed OpenAPI bundle
- [ ] `docs/domain.md` and `ARCHITECTURE.md` updated
- [ ] New conventions added to `docs/conventions.md`
- [ ] Remaining minor/nit findings reported to the human
- [ ] Nothing else in `.work/<slug>/` is worth keeping
