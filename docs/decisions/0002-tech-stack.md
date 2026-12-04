---
number: 2
title: Tech stack
status: accepted
supersedes: []
superseded_by:
features: []
date: 2026-12-04
---

## Gate

- **Significance:** language, framework and database choices bind every feature
  and are very expensive to change.
- **Real alternatives:** other backend and frontend stacks were possible; the
  owner chose Angular, .NET 10 and PostgreSQL.

## Context

payloop is a web app: upload bank statements, detect and categorize recurring
payments, show history and a dashboard. Single-user today, multi-tenant later.
Monorepo for now.

## Decision

We will use:

| Area              | Choice                                                               |
| ----------------- | -------------------------------------------------------------------- |
| Backend           | .NET 10 / C# 14, ASP.NET Core with Controllers                       |
| Layering          | Controller -> Service -> Repository; no mediator, no AutoMapper     |
| Data access       | EF Core with Npgsql, used without EF migrations                      |
| Schema management | DbUp (ADR-0004)                                                      |
| Validation        | FluentValidation, invoked from services                              |
| CSV parsing       | CsvHelper behind interfaces we own                                   |
| API contract      | OpenAPI generated from controllers (ADR-0005)                        |
| Backend tests     | xUnit v3, Testcontainers for PostgreSQL, NetArchTest, NSubstitute    |
| Frontend          | Angular (latest stable at scaffold time), Angular Material           |
| API client        | ng-openapi-gen from the committed OpenAPI spec                       |
| Frontend tests    | Vitest (Angular CLI default) and Playwright for e2e                  |
| Database          | PostgreSQL 18                                                        |
| Repository        | Monorepo, no orchestrator tool for now; `.slnx` solution format      |

Quality gates: nullable reference types, warnings as errors, `.editorconfig`,
analyzers, Central Package Management, pinned SDK, architecture tests.
Approved dependencies and their licences: `docs/dependencies.md`.

## Options considered

- **Minimal APIs:** rejected by the owner in favour of Controllers.
- **Mediator pattern:** rejected to keep the request flow simple.
- **EF Core migrations:** replaced by DbUp (ADR-0004).
- **Nx or Turborepo:** unnecessary with one .NET solution and one Angular workspace.

## Consequences

- One language per tier, mainstream tooling, strong typing end to end through the
  generated client.
- DbUp owns the schema, EF only maps it, so no second schema tool.
- The charting library is not decided here; the `dashboard` spec chooses it.

## Enforcement

`docs/dependencies.md` and the reviewer checklist for dependencies; architecture
tests for layering; analyzers and `dotnet format` for style.

## Revisit when

We need more than one deployable service, the frontend needs server-side
rendering, or the single PostgreSQL primary stops being sufficient.
