# AGENTS.md

Instructions for AI agents (OpenCode) working in this repository.
Keep this file short. Detail lives in `docs/` and `ARCHITECTURE.md`.

## What payloop is

payloop tracks recurring payments (subscriptions, memberships, standing
costs) derived from bank statements, and gives the user an overview of them.

Core capabilities (each is a feature with its own doc in `docs/features/`):

1. Statement import: upload a bank statement (CSV first); map bank-specific
   columns onto payloop's normalized transaction model.
2. Recurring payment detection.
3. Categorization of recurring payments.
4. Historical overview: when the user was subscribed to what.
5. Dashboard.

Single-user today, **designed to be multi-tenant** (see ADR-0003).

## Read first

| Need                              | File                                   |
| --------------------------------- | -------------------------------------- |
| System structure, boundaries      | `ARCHITECTURE.md`                      |
| The HTTP contract                 | `api/openapi.yaml` (bundle: `api/payloop.v1.yaml`) |
| Terms, entities, money/date rules | `docs/domain.md`                       |
| Code style, testing, layering     | `docs/conventions.md`                  |
| UI: tokens, components, patterns  | `docs/design-system.md`                |
| The development workflow          | `docs/workflow.md`                     |
| The feature you are working on    | `docs/features/<slug>.md`              |
| Resuming interrupted work         | `.work/<slug>/progress.md`             |
| Why things are the way they are   | `docs/decisions/`                      |
| Approved dependencies, licences   | `docs/dependencies.md`                 |
| Commit messages and PR titles     | skill `conventional-commits`           |

## Tech stack

| Area               | Choice                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| Backend            | .NET 10 / C# 14, ASP.NET Core **Controllers**                          |
| Layering           | API (controllers) -> Service -> Repository. No mediator.               |
| Data access        | EF Core + Npgsql. **No EF migrations.**                                |
| Schema migrations  | DbUp (plain SQL scripts)                                               |
| Validation         | FluentValidation (in services)                                         |
| CSV                | CsvHelper behind our own parser interface                              |
| API contract       | OpenAPI 3.1, design-first in `api/`: paths and components in separate files, bundled and committed (ADR-0006) |
| Backend tests      | xUnit v3, Testcontainers (Postgres), NetArchTest, NSubstitute          |
| Frontend           | Angular (latest stable): standalone, signals, zoneless, Angular Material |
| API client         | ng-openapi-gen from `api/payloop.v1.yaml`                              |
| Frontend tests     | Vitest (Angular CLI default), Playwright for e2e                       |
| Database           | PostgreSQL 18                                                          |
| Repo               | Monorepo                                                               |

Decision: ADR-0002. Approved dependencies and licences: `docs/dependencies.md`.

## Repository layout

```
api/                         OpenAPI contract (ADR-0006)
  openapi.yaml               root: registers every path and component
  paths/<area>/              endpoints, one path item per file
  components/                models, parameters, responses, one per file
  payloop.v1.yaml            bundled output (committed, never hand-edited)
src/
  backend/
    Payloop.slnx
    Payloop.Domain/          entities, value objects, rules (no dependencies)
    Payloop.Application/     services, repository interfaces, validators
    Payloop.Infrastructure/  EF Core, repositories, CSV parsers, tenant context
    Payloop.Database/        DbUp scripts (embedded SQL) + runner
    Payloop.Api/             controllers, contracts, middleware
  frontend/                  Angular workspace
tests/
  backend/                   Domain, Application, Integration, Architecture tests
  e2e/                       Playwright
  fixtures/                  synthetic bank statements only
docs/  .opencode/  compose.yaml
.work/                       transient per-feature work state; deleted when done
data/private/                git-ignored; real data only
```

## Commands

> These exist once the `project-scaffold` feature is done. Until then they
> will fail; that is expected. Agents must not invent different commands.

```bash
# Database
docker compose up -d db
dotnet run --project src/backend/Payloop.Database      # apply DbUp scripts

# API contract (repo root)
npm --prefix api ci
npm --prefix api run lint                              # redocly lint
npm --prefix api run bundle                            # writes api/payloop.v1.yaml

# Backend (repo root)
dotnet build src/backend/Payloop.slnx
dotnet test src/backend/Payloop.slnx
dotnet format src/backend/Payloop.slnx --verify-no-changes
dotnet run --project src/backend/Payloop.Api

# Frontend (cd src/frontend)
npm ci
npm run api:generate                                   # client from api/payloop.v1.yaml
npm run lint
npm test -- --no-watch
npm run build
npm start

# E2E (cd tests/e2e)
npm ci && npx playwright test

# Once per clone: commit-message hook (Conventional Commits)
git config core.hooksPath .githooks
```

CI (`.github/workflows/ci.yml`) runs the same checks on every PR. The human may
also implement by hand; see `docs/workflow.md`, "Implementing by hand" and
"Changes without a spec".

After **any** API change: edit endpoints in `api/paths/<area>/` and models in
`api/components/`, register new files in `api/openapi.yaml`, run
`npm --prefix api run lint` and `npm --prefix api run bundle`, commit the source
and `api/payloop.v1.yaml`, then run `npm run api:generate` in `src/frontend`.
Layout and naming: `docs/conventions.md`, section API.

## Ground rules

1. **The feature doc is the source of truth.** Do not implement anything
   unless the feature doc has `status: approved` (or later). Only the human
   sets `approved`.
2. **No silent scope changes.** If the spec is wrong, ambiguous or
   incomplete, stop and propose a spec change. Do not "fix it in code".
3. **Docs ship with code, and the feature spec is living.** A change that
   alters behavior, API, domain model or architecture updates the relevant doc
   in the same change. A spec always describes current behaviour; where spec and
   code disagree, one of them is a bug.
4. **Privacy first.** Bank data is sensitive personal data.
   - Never commit real statements or real transactions. Fixtures are synthetic.
   - Never log raw transaction descriptions, account numbers or amounts.
   - Real data only under `data/private/` (git-ignored).
5. **Money is never a float.** Integer minor units + ISO 4217 currency.
   See `docs/domain.md`.
6. **Multi-tenant by design.** Every tenant-owned table has `tenant_id`.
   The tenant is never taken from a request path, query or body; it comes
   from `ITenantContext`. Never bypass the tenant query filter. See ADR-0003.
7. **Layering is strict:** controllers call services; services call
   repositories; nothing skips a layer. No MediatR/mediator, no AutoMapper.
8. **OpenAPI is the contract.** The YAML in `api/` is the source of truth:
   endpoints in `paths/`, models in `components/`, never mixed (no inline body
   schemas in path files). `api/payloop.v1.yaml` is bundled from it and
   committed. Controllers implement the contract and may not expose endpoints or
   fields it lacks; an endpoint-coverage test keeps them in sync. The frontend calls the backend only
   through the generated client. Never edit generated code. See ADR-0006.
9. **Schema changes are new DbUp scripts.** Never edit a merged script. No EF
   migrations. See ADR-0004.
10. **Small, verifiable steps.** Write tests alongside code. Reference
    acceptance criteria IDs (e.g. `AC-3`) in test names or comments.
11. **Dependencies:** only those in `docs/dependencies.md` without asking. For any
    other, ask first, check the licence (permissive OSS only), and add it there in
    the same change.
12. **Transient work state** (plan, log, next step, review rounds) lives only in
    `.work/<slug>/` and is deleted when the feature is done. Never put plans,
    logs, changelogs or review notes into a feature spec. Never edit review JSON.
13. **All diagrams are Mermaid.**
14. **ADRs are a tight gate.** Most decisions are a one-liner in spec section 8, a
    line in `docs/conventions.md` or a row in `docs/dependencies.md`. Agents never
    create an ADR on their own: they propose a candidate with a short justification
    against the gate in `docs/decisions/README.md`, and the human decides.
15. **Conventional Commits** for every commit message and PR title, via the
    `conventional-commits` skill. Commit only as the workflow prescribes or when
    asked. Never push, force-push, skip hooks or rewrite published commits. The
    one exception: the `pull-request` skill pushes the feature branch (plain push,
    never force) when it opens the PR at the end of `/finish`.
16. **UI follows `docs/design-system.md`.** Tokens only (no raw colours, font
    sizes, radii or shadows); Angular Material first, `pl-*` components for the rest.

## Agents (`.opencode/agent/`)

| Agent         | Mode        | Model                             | Purpose                                               | Can edit code  |
| ------------- | ----------- | --------------------------------- | ----------------------------------------------------- | -------------- |
| `spec-writer` | primary/sub | `opencode-go/kimi-k3` (fallback)  | Interviews the human, drafts and refines feature docs | No (docs only) |
| `implementer` | subagent    | `opencode-go/deepseek-v4.1-flash` | Implements an approved feature doc                    | Yes            |
| `reviewer`    | subagent    | `opencode-go/glm-5.3`             | Reviews the implementation; outputs JSON findings     | No (read-only) |

Models are set in each agent's frontmatter, never in commands. The reviewer uses
a different model family from the implementer on purpose; keep it that way.
Spec work is normally done in Claude Code (Opus, on the owner's Claude
subscription) via `CLAUDE.md` and `.claude/commands/`; the OpenCode
`spec-writer` is the fallback, on `opencode-go/kimi-k3`.

## Commands (`.opencode/command/`)

| Command                | What it does                                                  |
| ---------------------- | ------------------------------------------------------------- |
| `/spec <slug>`         | Create or refine `docs/features/<slug>.md` with `spec-writer` |
| `/implement <slug>`    | Run `implementer` against an approved spec                    |
| `/review <slug>`       | Run `reviewer` once and print the JSON                        |
| `/feature-loop <slug>` | Orchestrate implement -> review rounds until approved, then finish |
| `/finish <slug>`       | Fold back durable knowledge, mark done, delete `.work/<slug>/`, open the PR |
| `/adr <topic>`         | Check a decision against the ADR gate; draft an ADR only if it passes |

## Skills (`.opencode/skills/`)

| Skill                  | Use when                                                             |
| ---------------------- | -------------------------------------------------------------------- |
| `conventional-commits` | Creating or amending a commit, suggesting a message, writing a PR title |
| `pull-request`         | Last step of `/finish`: push `feat/<slug>` and open its PR against `main` |

## Definition of done (feature)

- All requirements in the spec (AC, FR, NFR, BR) are met and verified.
- Backend build, tests and format check pass; frontend lint, tests and build pass.
- `api/payloop.v1.yaml` is bundled from `api/` and committed; the endpoint-coverage test passes.
- Cross-tenant isolation tests exist for any new tenant-owned data.
- Reviewer's latest round has `verdict: "approve"` (no open blocker/major).
- The spec, `ARCHITECTURE.md` and `docs/domain.md` match the code.
- `/finish` has run: durable knowledge folded back, status `done` in the spec and
  in `docs/features/README.md`, `.work/<slug>/` deleted, and the PR opened.
