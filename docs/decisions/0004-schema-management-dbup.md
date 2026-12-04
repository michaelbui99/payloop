---
number: 4
title: Schema management with DbUp; EF Core for data access only
status: accepted
supersedes: []
superseded_by:
features: []
date: 2026-12-04
---

## Gate

- **Significance:** it defines how every schema change is written, reviewed and
  deployed for the life of the project, and is hard to swap once scripts exist.
- **Real alternatives:** EF Core migrations, Flyway, Liquibase.

## Context

The owner wants EF Core for data access and DbUp for database changes. DbUp is
MIT-licensed (checked 2026-12-04). Its release cadence is slow, but it is a small,
stable library and the scripts are plain SQL, so replacing it later is cheap.

## Decision

We will define the schema with SQL scripts in
`src/backend/Payloop.Database/Scripts/`, embedded as resources and run by DbUp in
filename order, each in its own transaction. Names are
`YYYYMMDDHHmm_<snake_case_description>.sql`. Scripts are forward-only and
immutable once merged; mistakes are fixed with a new script. EF Core maps to the
existing schema through `IEntityTypeConfiguration<T>`; there are no EF migrations
and no `EnsureCreated`.

`Payloop.Database` has a runner (`dotnet run --project ...Database`). Local
development and integration tests run it against PostgreSQL; deployments run it
before starting the API.

## Options considered

- **EF Core migrations:** convenient, but the owner prefers explicit SQL.
- **Flyway or Liquibase:** mature, but add a non-.NET runtime or a second tool.

## Consequences

- Full control over PostgreSQL features (`jsonb`, partial indexes, `char(3)`, RLS
  later) without fighting a migration generator.
- Developers write SQL by hand and keep EF mappings in sync manually; a drift
  test is the safety net.
- `dotnet ef` tooling is not used.

## Enforcement

Integration tests run all scripts on a clean Testcontainers PostgreSQL and query
every EF entity type against the result, so EF/SQL drift fails the build.
Reviewer checklist: new script only, existing scripts untouched, naming, types.

## Revisit when

DbUp becomes unmaintained or incompatible with a new .NET or Npgsql version, or
hand-written SQL becomes a bottleneck.
