---
slug: <kebab-case-slug>
title: <Feature title>
status: draft          # idea | draft | awaiting-approval | approved | implementing | in-code-review | done
tier: full             # light | full (see the note below)
depends_on: []         # feature slugs
adrs: []               # ADR numbers that govern this feature, e.g. [3, 4]
approved_on:           # YYYY-MM-DD, set by the human at approval
approved_commit:       # SHA of the commit that set status: approved (recorded by the implementer)
retired_ids: []        # requirement IDs that were removed and must never be reused
---

# <Feature title>

<!--
HOW TO USE THIS TEMPLATE (delete these comments once a section is filled)

- This spec is LIVING: it describes the feature's current behaviour, not its
  history and not its delivery. No plans, logs, changelogs or review notes
  here; those live in .work/<slug>/ and disappear when the feature is done.
  Git is the history.
- All diagrams are Mermaid, inline where they clarify. Any multi-step flow or
  lifecycle needs at least one.
- Tiers. light = sections 1-4 + Open questions (small changes with no API,
  database or UI impact). full = every section; a section that does not apply
  says "N/A: <reason>".
- Requirement IDs (US, AC, FR, NFR, BR) are stable: never renumber, never
  reuse. Removing one adds it to `retired_ids`.
- Size: one feature should fit one reviewable change. Past ~12 acceptance
  criteria, split it.
- Drafting is collaborative (docs/workflow.md, "Drafting a spec together").
  Leave `<!-- to-ai: ... -->` notes for the spec-writer; it leaves
  `<!-- to-human: ... -->` notes for you. None may remain at awaiting-approval.
-->

## 1. Problem and outcome

Why this exists, who it is for, and how we will know it worked.

## 2. Scope

### In scope
-

### Out of scope
-

### Assumptions
-

## 3. Requirements

### 3.1 Functional

#### User stories

**US-1: <short name>**
As a <role>, I want <capability>, so that <benefit>.

Acceptance criteria:
- **AC-1** *(unit | integration | e2e)*: Given <context>, when <action>, then <outcome>.
- **AC-2** *(...)*: Given ..., when ..., then ...

#### Additional requirements (optional)

For behaviour with no human actor, or that does not fit a story.

- **FR-1** *(unit | integration | e2e)*: The system <does something observable>.

### 3.2 Non-functional

Qualities of the functional requirements above. Each requirement is measurable,
or says "No requirement: <reason>". Do not write "should be fast".

| ID    | Quality | Requirement (measurable) | Applies to | Verified by |
| ----- | ------- | ------------------------ | ---------- | ----------- |
| NFR-1 |         |                          | US-1       |             |

Qualities to address (drop the ones that do not apply, with a reason):
- **Consistency and integrity:** transaction boundaries, idempotency, concurrency
  (e.g. two simultaneous imports).
- **Availability and failure handling:** partial failure, retries, what the user sees.
- **Scalability and capacity:** expected volumes (rows per file, transactions per
  tenant, tenants).
- **Performance:** latency or throughput targets at those volumes.
- **Security and privacy:** sensitive data handling, logging, retention, upload safety.
- **Tenant isolation:** see ADR-0003.
- **Observability:** what is logged or measured (never sensitive values).
- **Accessibility and usability.**
- **Compatibility:** browsers, bank and file formats.

We run a single PostgreSQL primary: strongly consistent, availability best
effort. Do not invent distributed-systems requirements.

## 4. Business rules

Always-true rules that stories and tests refer to. Shared terms live in
`docs/domain.md`.

| ID   | Rule |
| ---- | ---- |
| BR-1 |      |

## 5. Domain and data

New or changed entities, fields and invariants; tenant handling (`tenant_id`,
index prefix); DbUp script names. Include an ER diagram (Mermaid) when entities
are involved. Update `docs/domain.md` when the feature is done.

## 6. API (intent level)

What each endpoint is for. Exact request and response schemas live in `api/`
(bundled to `api/payloop.v1.yaml`); do not duplicate them here. Name the path
file (`api/paths/<area>/<file>.yaml`) and the component schemas each endpoint
touches. The tenant is never a parameter. Money is
`{ amountMinor, currency }`.

### `METHOD /api/v1/<resource>`
- operationId:
- Purpose:
- Key request/response fields:
- Errors (ProblemDetails): status, condition
- Serves: US-n / FR-n

Add a Mermaid sequence diagram for multi-step flows.

## 7. UI

Screens, loading/empty/error states, key interactions. Add a Mermaid diagram for
navigation or state when it clarifies. Name the Material and `pl-*` components
from `docs/design-system.md`; a new shared component or token is listed here and
added to the design system in the same change.

## 8. Decisions

Decisions made while specifying this feature, as one-liners with their rationale.
Link an ADR only if one exists; ADRs are a tight gate (`docs/decisions/README.md`)
and most features have none. If you think a decision qualifies, propose it to the
human in three lines; do not write the ADR.

- <decision>, because <reason>.
- ADR-NNNN: <title> (only if it exists)

## Open questions

Must be empty before `awaiting-approval`. Delete this section at approval.

- [ ]
