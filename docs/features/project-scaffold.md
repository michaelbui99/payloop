---
slug: project-scaffold
title: Monorepo skeleton - backend, frontend, DB and contract pipeline
status: done
tier: full
depends_on: []
adrs: [2, 3, 4, 6]
approved_on: 2026-12-04
approved_commit: 46484f3cd926b9512335f5b810cdfa808f2b0945
retired_ids: [2]
---

# Monorepo skeleton - backend, frontend, DB and contract pipeline

## 1. Problem and outcome

payloop is a set of specs with no code. Every later feature needs the same
foundation: a .NET solution and an Angular workspace that build and test with one
command per side, a real PostgreSQL schema managed by DbUp, the tenant boundary,
the error contract, the design-first OpenAPI pipeline and a generated client.

Outcome: a developer clones the repo, starts the database, applies the schema,
runs both sides' checks, and opens a page whose health status comes from the API
through the generated client.

## 2. Scope

### In scope

- Backend solution and projects, quality gates, and the four test projects.
- DbUp runner, `tenants` and `bank_profiles`, and the seeded default tenant.
- Tenant context, global query filter and insert stamping.
- `ProblemDetails` exception middleware.
- The `api/` contract source, Redocly lint and bundle, and the endpoint-coverage
  test.
- `GET /api/v1/health` end to end, plus the generated client.
- Angular workspace with a minimal health screen (later moved to Settings >
  System status by `app-shell`, AC-11).
- `compose.yaml` for PostgreSQL 18 and a committed `.env.example`.

### Out of scope

- CI pipeline. Deferred; the same checks are run manually (section 8).
- Authentication, tenant/user management (ADR-0003).
- Statement import, detection, categorization, history, dashboard.
- Raw statement retention and hosting.

### Assumptions

- Docker is available locally for `compose.yaml` and Testcontainers.
- .NET 10 SDK and Node 22 LTS are installed.
- No bank data exists in the repo yet; fixtures are synthetic.

## 3. Requirements

### 3.1 Functional

#### User stories

**US-1: Build and test the skeleton**
As a developer, I want the backend and the schema to build and test with warnings
as errors, so that every later feature starts from a green baseline.

Acceptance criteria:
- **AC-1** *(integration)*: Given a clean clone, when
  `dotnet build src/backend/Payloop.slnx` and
  `dotnet format src/backend/Payloop.slnx --verify-no-changes` run, then both
  succeed with nullable enabled, warnings as errors and analyzers on.
- **AC-2** *(unit)*: Given the solution, when the architecture tests run, then a
  controller depending on a repository or EF type fails, a `Payloop.Domain` type
  depending on any other project fails, and an `IQueryable` in a public
  Application signature fails.
- **AC-3** *(integration)*: Given a running PostgreSQL 18, when the DbUp runner
  runs twice, then all scripts apply, the second run is a no-op, and the default
  tenant exists exactly once.

**US-2: The tenant boundary holds**
As the system, every tenant-owned read and write stays inside the current tenant,
so that later features cannot leak data across tenants.

Acceptance criteria:
- **AC-4** *(integration)*: Given two tenants with one bank profile each, when
  the app context is scoped to tenant B, then only tenant B's profile is
  returned, and a profile inserted without a tenant id is stamped with tenant
  B's id.

**US-3: The contract pipeline works**
As a developer, I want the contract authored in `api/` and the client generated
from it, so that the frontend and backend cannot drift silently.

Acceptance criteria:
- **AC-5** *(integration)*: Given the `api/` sources, when
  `npm --prefix api run lint` and `bundle` run, then lint passes and
  `api/payloop.v1.yaml` is produced; bundling twice yields identical bytes.
- **AC-6** *(integration)*: Given the bundled contract and the running app, when
  the endpoint-coverage test runs, then every path and method in the bundle maps
  to a controller action and every controller action maps back to the bundle.
- **AC-7** *(integration)*: Given the bundle, when `npm run api:generate` runs in
  `src/frontend`, then the client is written under `src/app/api/generated/`, that
  directory stays git-ignored, and a second run with no contract change produces
  no diff.

**US-4: The health slice is visible end to end**
As a user, I want to see whether payloop's API and database are reachable, so
that I know the skeleton is alive.

Acceptance criteria:
- **AC-8** *(integration)*: Given the API and database, when
  `GET /api/v1/health` is called, then it returns 200 with
  `{ status: "ok", database: "ok" }`; with the database unreachable it returns
  503 with `{ status: "degraded", database: "down" }` within three seconds.
- **AC-9** *(unit)*: Given the health screen, when the API returns ok, degraded
  or an error, then the screen renders the matching state through the generated
  client, with a retry action for the degraded and error states. The screen now
  lives in Settings > System status; `app-shell` AC-11 specifies it.
- **AC-10** *(integration)*: Given the workspace, when `npm run lint`,
  `npm test -- --no-watch` and `npm run build` run in `src/frontend`, then all
  pass, and `start`, `build` and `test` regenerate the client first.

#### Additional requirements

- **FR-1** *(integration)*: The exception middleware maps `ValidationException`
  to 400, `NotFoundException` to 404, `ConflictException` to 409 and an unknown
  exception to 500 with no detail; every response is a `ProblemDetails`.
- **FR-2** *(integration)*: `docker compose up -d db` starts PostgreSQL 18 with
  credentials read from the environment; `.env` is git-ignored and
  `.env.example` is committed.

### 3.2 Non-functional

| ID    | Quality | Requirement (measurable) | Applies to | Verified by |
| ----- | ------- | ------------------------ | ---------- | ----------- |
| NFR-1 | Consistency and integrity | Re-running DbUp changes nothing; the health probe times out at two seconds and never throws | US-1, US-4 | AC-3, AC-8 |
| NFR-3 | Security and privacy | No secrets or real data committed; a failed probe logs no connection string | all | review |
| NFR-4 | Tenant isolation | Every tenant-owned table has `tenant_id`; filter and stamping live in `PayloopDbContext` | US-2 | AC-4, review |
| NFR-5 | Observability | Structured log on probe failure and on unhandled exceptions; no sensitive values | US-4 | review |
| NFR-6 | Accessibility | Health status is announced as a status region (`role="status"`/`role="alert"`); the retry control is labeled | US-4 | app-shell AC-11 |
| NFR-7 | Compatibility | SDK pinned in `global.json`; Node 22 LTS; PostgreSQL 18; Angular stable version recorded in `package.json` | all | review |
| NFR-8 | Reproducibility | Lockfiles for both npm roots committed; `npm ci` works in `api/` and `src/frontend/` | US-3, US-4 | AC-5, AC-10 |

Performance: no requirement. The health probe timeout (NFR-1, AC-8) is the only
bound this stage needs.

## 4. Business rules

| ID   | Rule |
| ---- | ---- |
| BR-1 | The tenant comes only from `ITenantContext`; never from a route, query string or body. |
| BR-2 | Every tenant-owned table has `tenant_id` with a foreign key, and the leading column of its unique indexes; `PayloopDbContext` filters and stamps it. |
| BR-3 | Schema changes are new DbUp scripts; EF Core maps to the schema and never creates or migrates it. |
| BR-4 | `api/payloop.v1.yaml` is bundled from `api/` and never hand-edited; controllers implement the contract. |
| BR-5 | No secrets, real statements or real transactions in the repo; fixtures are synthetic. |

## 5. Domain and data

The scaffold creates two tables. `tenants` is the isolation boundary and is not
tenant-owned. `bank_profiles` is the first `ITenantOwned` entity and exists so the
tenant filter is real; `statement-import` owns its mapping semantics and extends
this table in its own spec.

```mermaid
erDiagram
    TENANT ||--o{ BANK_PROFILE : owns

    TENANT {
        uuid id PK
        text name
        timestamptz created_at
    }
    BANK_PROFILE {
        uuid id PK
        uuid tenant_id FK
        text name
        jsonb column_mapping
        text delimiter
        text date_format
        text decimal_separator
        timestamptz created_at
    }
```

- DbUp scripts:
  `202612041200_create_tenants.sql`,
  `202612041201_seed_default_tenant.sql`,
  `202612041202_create_bank_profiles.sql`.
- The default tenant id is the fixed UUID
  `00000000-0000-0000-0000-000000000001`, seeded with
  `ON CONFLICT (id) DO NOTHING` and configured as `Tenancy:DefaultTenantId`.
- `bank_profiles` has `unique (tenant_id, name)` and a foreign key to `tenants`
  with `on delete cascade`.
- EF configurations map both tables; `BankProfile` implements `ITenantOwned`.
- Ids are UUIDv7 generated by the application.

## 6. API (intent level)

### `GET /api/v1/health`

- operationId: `getHealth`
- Purpose: liveness plus database reachability for the walking skeleton.
- Key request/response fields: none in; `status` and `database` as string enums.
- Errors (ProblemDetails): none expected; an unreachable database is a 503 with
  the health schema.
- Serves: US-4.

Contract files: `api/paths/health/collection.yaml`, the
`api/components/schemas/health/HealthResponse.yaml` schema, and the shared
`api/components/schemas/common/ProblemDetails.yaml` and
`api/components/schemas/common/ValidationProblemDetails.yaml`.

```mermaid
sequenceDiagram
    participant UI
    participant Ctl as HealthController
    participant Svc as HealthService
    participant Repo as HealthRepository
    participant DB as PostgreSQL
    UI->>Ctl: GET /api/v1/health
    Ctl->>Svc: GetHealthAsync
    Svc->>Repo: DatabaseAvailableAsync (2s timeout)
    Repo->>DB: SELECT 1
    DB-->>Repo: ok / error
    Repo-->>Svc: bool
    Svc-->>Ctl: HealthResponse
    Ctl-->>UI: 200 ok | 503 degraded
```

## 7. UI

The health UI is Settings > System status (`app-shell` AC-11), not `/`: a
skeleton while loading, ok, or a degraded/error `pl-banner` with the message from
the `ProblemDetails` interceptor and a labeled retry button. This section
describes the screen `project-scaffold` shipped; the shell and Settings page are
specified in `docs/features/app-shell.md`.

```mermaid
stateDiagram-v2
    [*] --> loading
    loading --> ok: 200 ok
    loading --> degraded: 503
    loading --> error: network or other
    degraded --> loading: retry
    error --> loading: retry
```

## 8. Decisions

- CI is deferred; the gates are the documented commands in `AGENTS.md` and are
  run manually. Revisit when hosting or CI is decided.
- The walking skeleton includes the health slice and a minimal Angular screen,
  because an unexercised frontend and client generation would hide breakage.
- `bank_profiles` is created now, minimal and with no API, so the tenant filter
  has a real table; `statement-import` extends it.
- The default tenant id is a fixed UUID in configuration and seeded by DbUp.
- The health endpoint answers 503 with a `HealthResponse`, not `ProblemDetails`,
  because it is a probe; all other errors use `ProblemDetails`.
- OpenAPI 3.1 and Redocly per ADR-0006; the Angular version is recorded in
  `package.json` rather than pinned in this spec.
- Tests reference requirement ids; integration tests use Testcontainers
  PostgreSQL and the real DbUp scripts.
