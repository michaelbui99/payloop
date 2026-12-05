# Conventions

Language-agnostic rules first, then backend, API, database, frontend. Tooling
(analyzers, linters) enforces what it can; the reviewer checks the rest.

## General

- Small, pure functions in `Domain`; push IO to the edges.
- Names describe domain meaning (`RecurringSeries`), not mechanism (`DataHelper`).
- No dead code, no commented-out code, no TODOs without a linked feature.
- Errors carry context (which row, which rule) but never raw sensitive values.
- No bank-specific branching in code; use bank profiles (data).
- Capture a decision at the lowest level that fits: a one-liner in spec section 8
  (feature-local), a line in this file (project-wide rule), a row in
  `docs/dependencies.md` (library). An ADR only if it passes the gate in
  `docs/decisions/README.md`.
- Diagrams are **Mermaid only** (flows, sequences, states, ER, architecture).
  File-tree listings in code blocks are fine; anything showing flow, structure or
  relationships is Mermaid.
- Feature specs follow `docs/features/_template.md` and are living: they describe
  current behaviour, not history or delivery. No plans, logs or changelogs in
  them; that is `.work/<slug>/`, and git is the history.
- Requirement IDs (US, AC, FR, NFR, BR) are stable: never renumber or reuse.
- When a doc and code disagree, fix one of them in the same change.

## Backend (.NET 10 / C# 14)

Quality gates (set up by `project-scaffold`, never weaken them):
`Nullable` enabled, warnings as errors, `.editorconfig`, analyzers on,
Central Package Management (`Directory.Packages.props`), SDK pinned in
`global.json`.

Code style:
- File-scoped namespaces. `sealed` by default. `record` for DTOs and value objects.
- Every public async method takes a `CancellationToken` and passes it on. No
  `async void`, no `.Result` / `.Wait()`.
- Time via `TimeProvider`; ids via `Guid.CreateVersion7()`. No `DateTime.Now`.
- Money is the `Money` value object (`long` minor units + currency). Never
  `double`/`float`; avoid `decimal` for stored amounts.
- Dependency injection through constructors; no service locator, no static state.
- No MediatR or other mediator, no AutoMapper. Mapping is explicit code.

Layer rules (also enforced by architecture tests):
- Controllers depend on services only. Never on repositories, `DbContext` or
  EF types.
- Services depend on repository interfaces, `IUnitOfWork`, `ITenantContext`,
  `TimeProvider`, validators. Services never see HTTP types.
- Repositories do not call `SaveChanges`; services commit via `IUnitOfWork`.
- `IQueryable` never leaves a repository.
- `Payloop.Domain` references nothing.

Validation and errors:
- FluentValidation validators live in `Payloop.Application` next to the service
  that uses them; the service validates and throws `ValidationException`.
- Not-found and conflicts throw `NotFoundException` / `ConflictException`.
- One middleware maps these to RFC 9457 `ProblemDetails`. Controllers do not
  catch exceptions to shape responses.
- `ValidationException` / `NotFoundException` / `ConflictException` messages become
  `ProblemDetails.detail` and must be safe to display: ids and field names only,
  never bank values (merchant names, descriptions, amounts).

Logging: `ILogger` with message templates. Never log transaction descriptions,
counterparties, amounts or account numbers; log ids and counts.

## API (OpenAPI contract + controllers)

### Contract source

The contract is OpenAPI 3.1, authored by hand under `api/` in three layers
(ADR-0006). Endpoints and models never mix.

```
api/
  openapi.yaml                       root: info, servers, tags, security, registry
  paths/<area>/<file>.yaml           endpoints: one path item per file
  components/schemas/<area>/<Name>.yaml
  components/parameters/<Name>.yaml
  components/responses/<Name>.yaml
  components/requestBodies/<Name>.yaml   (only if a body is reused)
  payloop.v1.yaml                    bundled output, committed, never hand-edited
```

**Root (`api/openapi.yaml`)**

- Lists every path, mapped to its path file, and every component, mapped to its
  file. Nothing else defines paths or component names.
- Paths are listed grouped by area, in route order; components grouped by kind,
  then area.

**Paths (`api/paths/<area>/`)**

- `<area>` is the first route segment after `/api/v1` (kebab-case plural:
  `subscriptions`, `bank-profiles`).
- One path item per file. File names: `collection.yaml` for the area root,
  `item.yaml` for `/{id}`, then the remaining static segments appended with dots:

  | Route                              | File                                      |
  | ---------------------------------- | ----------------------------------------- |
  | `/subscriptions`                   | `paths/subscriptions/collection.yaml`     |
  | `/subscriptions/{id}`              | `paths/subscriptions/item.yaml`           |
  | `/statements/{id}/transactions`    | `paths/statements/item.transactions.yaml` |
  | `/bank-profiles/defaults`          | `paths/bank-profiles/collection.defaults.yaml` |

  A further path parameter adds another `item`
  (`/a/{id}/b/{bId}` -> `a/item.b.item.yaml`).
- A path file holds operations, parameters and responses only. Every request and
  response body is a `$ref` to a component schema; inline object schemas are not
  allowed (checked in review - Redocly has no built-in rule for it). Inline
  primitive schemas on parameters are fine.
- Every operation has a unique camelCase `operationId` (`listSubscriptions`,
  `getSubscription`) and one tag, the area. Errors use the shared
  `ProblemDetails` responses.

**Components (`api/components/`)**

- One component per file. The file name is the component name, PascalCase:
  `components/schemas/subscriptions/Subscription.yaml` is registered as
  `Subscription`. Names are global and must be unique across areas.
- Schemas live in the folder of the area that owns them; anything used by more
  than one area goes in `components/schemas/common/` (`Money`, `ProblemDetails`,
  `PageInfo`).
- Request and response models are separate schemas
  (`CreateSubscriptionRequest`, `Subscription`).
- Components do not reference path files. Schemas reference other schemas only.

**References**

- Between files, `$ref` is a relative file path
  (`../../components/schemas/common/Money.yaml`). Inside a split file `#/...`
  points at that file, not the root, so never use `#/components/...` there.
- Every component file must be registered in the root; an unregistered file is
  inlined by the bundler and becomes an anonymous type in the client.

**Workflow**

- Route keys, component names and `operationId`s are stable: they become client
  method and type names. Renaming one is an API change.
- Edit the source, run `npm --prefix api run lint` and
  `npm --prefix api run bundle`, and commit the source and `api/payloop.v1.yaml`
  together. `api/redocly.yaml` extends the recommended ruleset and adds
  `no-unused-components` and unique `operationId`s. Inline body schemas are
  caught by review, not lint.

### Controllers

- Controllers implement the contract: no endpoint, status code or field the
  contract does not declare. The endpoint-coverage integration test must pass.
- `[ApiController]`, route prefix `api/v1/<resource>`, plural kebab-case nouns.
- Controllers are thin: map contract -> service call -> map result -> contract.
- Request/response contracts are `record`s in `Payloop.Api/Contracts/<Feature>/`.
  No domain entities, no EF entities, no anonymous types in responses.
- Every action declares: `[HttpX(..., Name = "<operationId>")]` mirroring the
  camelCase `operationId` authored in the contract (it is the generated client
  method name, so keep it stable and unique), `[ProducesResponseType<T>(...)]`
  for every status it can return, and `ProblemDetails` for errors.
- Enums serialize as strings. Money is `{ amountMinor: integer, currency: "EUR" }`.
  Dates are ISO 8601 (`date` or `date-time`).
- List endpoints are paginated; the feature spec defines the style.
- File uploads: `multipart/form-data` with `IFormFile`, size limit configured,
  content type checked.
- The tenant id is never a parameter, route segment or body field.

## Database and EF Core

- Schema changes are **new DbUp scripts** in
  `src/backend/Payloop.Database/Scripts/`, named
  `YYYYMMDDHHmm_<snake_case_description>.sql`. Forward-only. A script that has
  been merged is never edited; fix forward with a new script.
- Tables and columns are `snake_case`; primary key `id uuid`; every
  tenant-owned table has `tenant_id uuid not null references tenants(id)`.
- Unique indexes and lookup indexes on tenant-owned tables start with
  `tenant_id`.
- Money: `bigint` + `char(3)` currency. Booking date: `date`. Instants:
  `timestamptz` (UTC).
- EF Core maps to the existing schema through `IEntityTypeConfiguration<T>`
  classes. No EF migrations, no `EnsureCreated`.
- Reads use `AsNoTracking()`. Avoid N+1; project to what the use case needs.
- `IgnoreQueryFilters()` is forbidden except in an allow-listed place with a
  comment explaining why.
- Every new tenant-owned aggregate gets a cross-tenant isolation integration
  test (tenant B cannot read, update or delete tenant A's rows).

## Backend tests

- xUnit v3. Use xUnit's built-in `Assert`; NSubstitute for test doubles.
  Do **not** use FluentAssertions 8+ (commercial licence).
- Unit tests for Domain and Application. Integration tests use
  `WebApplicationFactory` + Testcontainers PostgreSQL and the real DbUp scripts.
  No in-memory EF provider, no SQLite substitutes.
- Architecture tests (NetArchTest) guard the layer rules above.
- One integration test checks that every EF entity type can be queried
  against the migrated schema (catches EF/SQL drift).
- Every acceptance criterion has at least one test referencing its `AC-n` id.
- Deterministic: inject `TimeProvider`; no real network, no randomness without a seed.
- Fixtures are synthetic: `tests/fixtures/<area>/`.
- Bug fix = failing test first.

## Frontend (Angular)

- Standalone components only. Signals for state, `inject()` for DI,
  `ChangeDetectionStrategy.OnPush`, built-in control flow (`@if`, `@for`),
  zoneless change detection. No NgModules, no `any`.
- Typed reactive forms. Angular Material for UI; theming in one place.
- UI follows `docs/design-system.md`: tokens only (`--mat-sys-*`, `--pl-*`), no
  raw colours, font sizes, radii or shadows, no `::ng-deep` or `.mat-mdc-*`
  overrides; amounts via `pl-money`; shared presentational components in
  `src/app/shared/ui/` with the `pl-` prefix.
- Structure: `core/`, `shared/`, `features/<feature-slug>/` (see ARCHITECTURE.md).
- The backend is called **only** through the generated client in
  `src/app/api/generated/`. No hand-written `HttpClient` calls to our API and
  no edits to generated files (they are git-ignored and regenerated).
- Errors: one HTTP interceptor turns `ProblemDetails` into user-visible
  messages. Every screen handles loading, empty and error states.
- Money stays in integer minor units; sum in integers; format only for display
  with `Intl.NumberFormat`.
- Subscriptions: prefer signals / `toSignal` / `async` pipe; otherwise
  `takeUntilDestroyed`.
- Accessibility: WCAG 2.2 AA (see `docs/design-system.md` §11): Material's a11y
  features, labelled inputs, keyboard navigable, visible focus, never colour alone.
- Lint: angular-eslint + Prettier, zero warnings.

## Frontend tests

- Vitest for components and services (Angular CLI default runner). Test
  behaviour, not implementation. Name tests after the AC they cover.
- Playwright (`tests/e2e`) covers the key flows (upload + column mapping,
  dashboard) against synthetic fixtures.

## Dependencies and licences

- Only dependencies listed in `docs/dependencies.md` may be used without asking.
  Anything else: ask, state the reason, check the licence, and add a row there in
  the same change.
- Allowed licences: MIT, Apache-2.0, BSD, PostgreSQL licence and similar
  permissive OSI licences. A licence exception needs an ADR.
- Prefer the standard library and the framework over a new package. Anything
  that handles money, dates or CSV must be well-maintained.

## Git

- One feature per branch: `feat/<slug>`. Changes without a spec (refactors,
  tooling, docs) use `<type>/<short-description>` (see `docs/workflow.md`).
- `git config core.hooksPath .githooks` once per clone: the `commit-msg` hook runs
  the `conventional-commits` skill's checker. Never skip it.
- Commit messages and PR titles follow Conventional Commits (skill
  `conventional-commits`): `<type>(<scope>)!: <description>`, scope = the feature
  slug or an area. Small commits, one logical change each, tests and docs in the
  same commit as the change. Because we squash-merge, the PR title is the commit
  that lands on main.
- `.work/<slug>/` is committed on the feature branch and deleted by `/finish`
  before merge. Merge with squash. CI fails if `.work/` holds anything but its
  README.
- Never commit secrets, generated client code, build output or real bank data.
