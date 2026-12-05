# Architecture

> Status: initial architecture. Update this file whenever boundaries change.
> Rationale lives in `docs/decisions/` (ADR-0002 to ADR-0006).

## Purpose

Turn raw bank statements into a clear picture of the user's recurring
payments: what they pay, how often, since when, and what category.

## System context

```mermaid
flowchart LR
    User((User)) --> UI["Angular SPA"]
    UI -->|"HTTPS JSON, /api/v1"| API["ASP.NET Core API (Controllers)"]
    API --> DB[("PostgreSQL")]
    Bank["Bank CSV export"] -.manual download.-> User
```

## Repository layout (monorepo)

```
api/            OpenAPI source (paths, components) + bundled contract
src/backend/    .NET solution (Payloop.slnx)
src/frontend/   Angular workspace
tests/          backend tests, e2e (Playwright), synthetic fixtures
docs/           living feature specs, ADRs, workflow
.work/          transient per-feature work state (deleted when a feature is done)
compose.yaml    local PostgreSQL
```

One build per side (`dotnet`, plus npm in `api/` and `src/frontend/`). No monorepo
orchestrator for now; CI uses path filters. Revisit if the repo grows.

## Backend structure

```mermaid
flowchart TD
    Api["Payloop.Api<br/>controllers, contracts, middleware"] --> App
    Api -. "DI wiring only" .-> Infra
    Infra["Payloop.Infrastructure<br/>EF Core, repositories, CSV parsers, tenant context"] --> App
    App["Payloop.Application<br/>services, repository interfaces, validators"] --> Dom
    Infra --> Dom
    Dom["Payloop.Domain<br/>entities, value objects, rules"]
    Db["Payloop.Database<br/>DbUp SQL scripts and runner"]
```

Request path: **Controller -> Service -> Repository**.

| Layer          | Owns                                                                        | Must not                                              |
| -------------- | --------------------------------------------------------------------------- | ----------------------------------------------------- |
| Controller     | HTTP, routing, request/response contracts, mapping contract <-> service model, OpenAPI annotations | contain business logic, touch repositories or EF   |
| Service        | Use cases, validation (FluentValidation), transactions via `IUnitOfWork`, orchestration | know about HTTP; use `IQueryable` or EF types       |
| Repository     | Persistence of aggregates, queries, EF Core mapping                          | contain business rules; call `SaveChanges`            |
| Domain         | Entities, value objects (`Money`), pure rules (e.g. recurrence detection)   | depend on anything (no EF, no ASP.NET, no IO)         |

- Repository **interfaces** live in `Payloop.Application`; implementations in
  `Payloop.Infrastructure`. `Payloop.Api` references Infrastructure only in the
  composition root.
- Contracts (request/response DTOs) live in `Payloop.Api` and are never domain
  entities. Mapping is hand-written (no AutoMapper).
- Bank-specific knowledge is data (bank profiles / column mappings), never
  `if (bank == ...)` code.
- Layering is enforced by architecture tests (NetArchTest).

### Request flow

```mermaid
sequenceDiagram
    participant C as Client
    participant Ctl as Controller
    participant Svc as Service
    participant Repo as Repository
    participant DB as PostgreSQL
    C->>Ctl: HTTP request (no tenant id anywhere)
    Note over Ctl,Repo: ITenantContext resolved per request (default tenant today)
    Ctl->>Svc: call with service model
    Svc->>Svc: validate (FluentValidation), apply rules
    Svc->>Repo: query / add
    Repo->>DB: SQL with tenant_id filter
    DB-->>Repo: rows
    Repo-->>Svc: domain objects
    Svc-->>Ctl: result (or exception)
    Ctl-->>C: contract response or ProblemDetails
```

Errors: services throw `ValidationException`, `NotFoundException` or
`ConflictException`; one exception-handling middleware maps them to RFC 9457
`ProblemDetails` (400/404/409). Unknown exceptions become 500 with no detail.

## Multi-tenancy (see ADR-0003)

- Today: one seeded default tenant, no authentication. Designed so adding
  tenants and auth later is an additive change.
- `tenants` table; every tenant-owned table carries `tenant_id uuid not null`
  with a foreign key, and `tenant_id` is the leading column of unique indexes.
- `ITenantContext` (scoped) exposes `TenantId`. Today's implementation returns
  the configured default tenant; later it reads the authenticated principal.
- `PayloopDbContext` applies a global query filter on `ITenantOwned` entities
  and stamps `TenantId` on inserts. `IgnoreQueryFilters()` is forbidden outside
  an explicit allow-list.
- The tenant id never appears in routes, query strings or payloads.
- Deferred: Postgres row-level security as defense in depth; tenant/user
  management; auth.

## Data and schema management (see ADR-0004)

- PostgreSQL. Money as `bigint` minor units + `char(3)` currency; booking dates
  as `date`; ids as `uuid` (v7).
- Schema is owned by **DbUp**: forward-only, immutable SQL scripts embedded in
  `Payloop.Database`, run in filename order. EF Core maps to the schema but
  **does not create or migrate it**.
- Integration tests run all scripts against a real PostgreSQL (Testcontainers)
  and check that every EF entity can be queried, so EF/SQL drift fails the build.
- Bank profiles keep their column mapping as `jsonb`.

## API contract and client generation (see ADR-0006)

```mermaid
flowchart LR
    subgraph Source["api/ (hand-written)"]
        Root["openapi.yaml<br/>(registry)"]
        Paths["paths/&lt;area&gt;/*.yaml<br/>(endpoints)"]
        Comp["components/**<br/>(models, params, responses)"]
        Root -->|"$ref"| Paths
        Root -->|"$ref"| Comp
        Paths -->|"$ref"| Comp
    end
    Source -->|"redocly lint + bundle"| Spec["api/payloop.v1.yaml<br/>(committed)"]
    Spec -->|"ng-openapi-gen"| Client["src/app/api/generated<br/>(git-ignored)"]
    Client --> Feat["Angular features"]
    Ctl["Controllers + contracts"] -. "endpoint-coverage test" .-> Spec
```

The contract is authored by hand under `api/` in three layers with one concern
each: the root `openapi.yaml` registers every path and component; `paths/<area>/`
holds endpoints only, one path item per file; `components/` holds models and
shared parameters and responses only, one per file. References run root ->
paths -> components and root -> components, never back. Redocly lints the source
and bundles it into `api/payloop.v1.yaml`. Layout and naming rules are in
`docs/conventions.md`. The bundle is the single source of truth for the HTTP API: it is
committed, consumed by the client generator, and diffed in CI so it cannot drift
from its source. Controllers implement it; an integration test asserts every
operation in the bundle is implemented and vice versa. Feature docs describe the
intended API, the bundle the actual one.

## Frontend structure

```
src/frontend/src/app/
  core/        app config, interceptors (ProblemDetails -> UI errors),
               layout (responsive shell), theme, navigation, title strategy
  shared/      reusable presentational components (shared/ui/pl-*), pipes
  features/    one folder per feature slug (statement-import, dashboard, ...)
  api/generated/   generated client (git-ignored, never edited)
```

Standalone components, signals, zoneless change detection, `OnPush`, Angular
Material. Features call the backend only via the generated client.

## Logical components

```mermaid
flowchart TD
    subgraph Ingestion
      P["Statement parsers<br/>CSV first"] --> M["Column mapping<br/>bank profile -> normalized fields"]
    end
    M --> N["Normalization<br/>dates, money, merchant cleanup"]
    N --> D["Deduplication<br/>fingerprint"]
    D --> T[("Transactions")]
    T --> R["Recurring detection"]
    R --> S[("Recurring series")]
    S --> C["Categorization"]
    S --> H["History / timeline"]
    C --> API["API"]
    H --> API
    S --> API
    API --> UI["Dashboard"]
```

| Component           | Responsibility                                                       | Owning feature      |
| ------------------- | -------------------------------------------------------------------- | ------------------- |
| Statement parsers   | Read a file format into raw rows (no business meaning)               | statement-import    |
| Column mapping      | Map bank-specific columns to normalized fields; saved as bank profiles | statement-import  |
| Normalization       | Parse dates/amounts, sign convention, merchant name cleanup          | statement-import    |
| Deduplication       | Make re-uploads and overlapping statements idempotent                | statement-import    |
| Recurring detection | Group transactions into recurring series with interval + amount      | recurring-detection |
| Categorization      | Assign category to a series (rules first, user overrides win)        | categorization      |
| History             | Per-series active periods (start, end, price changes)                | history-overview    |
| Dashboard           | Aggregations: monthly total, upcoming, by category, changes          | dashboard           |

## Import data flow

```mermaid
sequenceDiagram
    actor U as User
    participant UI
    participant API
    participant Map as Mapping
    participant Dom as Domain (normalize + dedupe)
    participant DB
    U->>UI: Upload CSV
    UI->>API: POST statement file
    API->>Map: Detect/lookup bank profile
    alt unknown format
        API-->>UI: Preview + column mapping needed
        U->>UI: Confirm mapping (save as profile)
        UI->>API: Mapping
    end
    API->>Dom: Raw rows + mapping
    Dom-->>API: Normalized transactions + rejected rows
    API->>DB: Upsert (dedupe by tenant + fingerprint)
    API-->>UI: Import summary
```

(Simplified: in the code, "API" here is controller -> service -> repository.)

## Cross-cutting concerns

- **Privacy.** Statements are sensitive. Minimize retention (whether the raw
  file is stored at all is an open decision), never log raw descriptions or
  amounts, synthetic fixtures only. Uploads: enforce max size, validate content
  type, never trust file names, parse as a stream.
- **Money.** Integer minor units + ISO 4217 currency, in the database, the API
  and the frontend. No floats. Format with `Intl.NumberFormat` only for display.
- **Time.** Booking dates are calendar dates (no time zone games); instants are
  UTC `timestamptz`. Code uses `TimeProvider`, never `DateTime.Now`.
- **Idempotency.** Re-importing the same or overlapping statement must not
  create duplicates (unique `(tenant_id, fingerprint)`).
- **Determinism.** Detection and categorization are deterministic and
  explainable ("why was this flagged as recurring?").
- **Errors.** Bad rows are reported per row with a reason; one bad row does not
  fail the whole import unless the feature doc says otherwise.
- **Observability.** Structured logging via `ILogger`; no sensitive values.

## Testing strategy

| Level            | Tooling                                         | Covers                                              |
| ---------------- | ----------------------------------------------- | --------------------------------------------------- |
| Domain unit      | xUnit v3                                        | Pure rules (normalization, recurrence detection)    |
| Application unit | xUnit v3 + NSubstitute                          | Service orchestration and validation                |
| Integration      | xUnit v3 + WebApplicationFactory + Testcontainers | API -> DB through real PostgreSQL, DbUp scripts, EF mapping, tenant isolation |
| Architecture     | NetArchTest                                     | Layering, controller and repository rules           |
| Frontend unit    | Vitest                                          | Components, services, formatting                    |
| E2E              | Playwright                                      | Upload + mapping flow, dashboard                    |

An integration test loads `api/payloop.v1.yaml`, enumerates the ASP.NET Core
endpoints and fails when an operation exists on one side only. Golden-file tests
per bank profile use synthetic statements in `tests/fixtures/`. Test names or
comments reference AC IDs.

## Decisions

See `docs/decisions/`. Still open: auth model, raw-statement retention,
hosting. CI: GitHub Actions, `.github/workflows/ci.yml` (see `docs/workflow.md`).
