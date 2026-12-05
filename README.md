# payloop

Track recurring payments (subscriptions, memberships, standing costs) derived
from bank statements, and see what you pay, how often and since when.

The repo is a monorepo: .NET backend, Angular frontend, PostgreSQL and a
design-first OpenAPI contract. Start with `ARCHITECTURE.md` and `docs/`.

## Prerequisites

- .NET 10 SDK (`dotnet --version`)
- Node.js 22 LTS and npm 11
- Docker (PostgreSQL, and Testcontainers for the integration tests)

## Quick start

Run the API and the frontend in separate terminals.

```bash
# 1. Database
docker compose up -d db

# 2. Schema (DbUp; safe to rerun)
dotnet run --project src/backend/Payloop.Database

# 3. API -> http://localhost:5000
dotnet run --project src/backend/Payloop.Api

# 4. Frontend -> http://localhost:4200 (proxies /api to :5000)
cd src/frontend
npm ci
npm start
```

`npm start` regenerates the Angular client from `api/payloop.v1.yaml` first.

The defaults match `compose.yaml` (database, user and password are all
`payloop`). Copy `.env.example` to `.env` only if you change them; `.env` is
git-ignored. If you do change the database settings, also point the API and the
DbUp runner at the same database:

```bash
export ConnectionStrings__Payloop="Host=localhost;Port=5432;Database=payloop;Username=payloop;Password=payloop"
```

In PowerShell: `$env:ConnectionStrings__Payloop = "Host=localhost;Port=5432;Database=payloop;Username=payloop;Password=payloop"`.

## Build and test

```bash
# API contract (repo root)
npm --prefix api ci
npm --prefix api run lint
npm --prefix api run bundle

# Backend
dotnet build src/backend/Payloop.slnx
dotnet test src/backend/Payloop.slnx          # integration tests need Docker
dotnet format src/backend/Payloop.slnx --verify-no-changes

# Frontend
cd src/frontend
npm run lint
npm test -- --no-watch
npm run build
```

## Changing the API

The contract is the source of truth and is authored by hand:

1. Edit endpoints in `api/paths/<area>/` and models in `api/components/`;
   register new files in `api/openapi.yaml`.
2. Run `npm --prefix api run lint` and `npm --prefix api run bundle`.
3. Commit the source and `api/payloop.v1.yaml` together.
4. Run `cd src/frontend && npm run api:generate`.

Layout and naming rules are in `docs/conventions.md` (section API). Controllers
implement the contract; an endpoint-coverage test keeps the two in sync.

## Where things live

| Need | File |
| --- | --- |
| System structure | `ARCHITECTURE.md` |
| Domain terms and rules | `docs/domain.md` |
| Code style and testing | `docs/conventions.md` |
| Workflow and feature specs | `docs/workflow.md`, `docs/features/` |
| Decisions | `docs/decisions/` |
| UI tokens and components | `docs/design-system.md` |

Bank data is sensitive: never commit real statements or transactions. Fixtures
are synthetic; real data belongs in `data/private/` (git-ignored).
