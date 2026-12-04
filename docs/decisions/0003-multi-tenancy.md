---
number: 3
title: Multi-tenancy - single tenant now, tenant-ready design
status: accepted
supersedes: []
superseded_by:
features: []
date: 2026-12-04
---

## Gate

- **Significance:** tenant isolation touches every table, query and test.
  Retrofitting it later is a cross-cutting migration of financial data.
- **Real alternatives:** no tenancy until needed, schema- or database-per-tenant,
  row-level security as the primary mechanism.

## Context

payloop is a single-user application today but is expected to become
multi-tenant.

## Decision

We will design for multi-tenancy from day one, with one seeded default tenant.

1. **Shared database, shared schema, `tenant_id` column.** A `tenants` table
   exists. Every tenant-owned table has `tenant_id uuid not null references
   tenants(id)`, and `tenant_id` is the leading column of unique and lookup
   indexes (e.g. unique `(tenant_id, fingerprint)` on transactions).
2. **`ITenantContext`** (scoped, in `Payloop.Application`) exposes `TenantId`.
   Today it returns the configured default tenant, seeded by a DbUp script. Later
   it resolves from the authenticated principal; nothing else changes.
3. **Enforced in one place.** Tenant-owned entities implement `ITenantOwned`.
   `PayloopDbContext` applies a global query filter on `TenantId` and stamps it on
   inserts; changing `TenantId` on an existing entity is rejected.
4. **Never from the client.** The tenant id is not a route segment, query
   parameter or body field.
5. **`IgnoreQueryFilters()` is forbidden** outside an explicit allow-list with a
   comment.
6. Each new tenant-owned aggregate has an integration test proving tenant B
   cannot read, update or delete tenant A's data.
7. Background work (later) sets the tenant explicitly through `ITenantContext`.

Deferred: authentication, users, tenant onboarding, and Postgres row-level
security (`SET LOCAL app.tenant_id`) as defense in depth.

## Options considered

- **No tenancy until needed:** cheapest now, but a cross-cutting migration later.
- **Schema- or database-per-tenant:** strong isolation, but heavy operations and
  migration cost; unjustified for this app.
- **Row-level security as the primary mechanism:** good defense in depth, but
  harder to test and operate; kept as a later addition.

## Consequences

- Small constant cost now: one column, one filter, one test per aggregate.
- Adding auth later is additive: swap the `ITenantContext` implementation.
- Single-user performance is unaffected.

## Enforcement

Global query filter in `PayloopDbContext`; architecture and integration tests
(cross-tenant isolation); reviewer checklist (`tenant_id`, `ITenantOwned`, no
`IgnoreQueryFilters()`, no tenant id in API inputs).

## Revisit when

A second real tenant appears, authentication is introduced, or isolation
requirements become contractual (then add row-level security).
