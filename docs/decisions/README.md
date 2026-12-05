# Architecture decision records

ADRs are a **tight gate**. Most decisions do not need one, and most features
produce none. A record that nobody needed is noise that hides the ones that matter.

## The gate

An ADR is justified only if **all** of these hold:

1. **Significant.** The decision is hard or costly to reverse (data model or
   storage, tenancy, auth, public contracts, security or privacy policy), **or**
   it binds several features or layers and cannot be changed locally.
2. **Real alternatives.** At least two credible options existed and the choice
   is not obvious.
3. **Not evident.** The reason cannot be recovered from the code, the spec or
   the conventions, and a future agent seeing only the code would be likely to
   undo or contradict it.
4. **Not already covered** by an existing ADR or convention.

The default answer is **no**. When in doubt, do not write one.

## Where decisions go instead

| Decision                                           | Capture it in                                   |
| -------------------------------------------------- | ----------------------------------------------- |
| Feature-local choice                               | One line with the reason, in spec section 8     |
| Project-wide rule without a real trade-off         | A line in `docs/conventions.md`                 |
| A new library                                      | A row in `docs/dependencies.md` (licence checked) |
| Significant, real alternatives, not evident        | An ADR                                          |

**Not ADRs:** libraries (including test and UI libraries), patterns used inside
one feature, naming and style, version bumps, refactors, tooling configuration,
visual or UI choices, anything reversible in a day or two, and "we picked X
because it is the standard option".

**ADR-worthy:** the tenancy model, the schema management approach, the auth model,
whether raw statements are retained, the hosting model, replacing a foundational
part (ORM, UI framework, schema tool, auth provider), a licence exception.

## Process

1. **Agents never create ADRs on their own.** If one sees a candidate it proposes
   it in three lines: the decision, how it meets each gate criterion, the
   alternatives. Otherwise it records a one-liner in spec section 8.
2. **You decide.** If yes, `/adr <topic>` checks the gate in writing and drafts
   the ADR from `_template.md` with status `proposed`. If the gate fails, it says
   where to capture the decision instead and asks whether you want to override.
3. **You accept it** (status `accepted`). A spec cannot be approved while an ADR
   it references is still `proposed`.
4. **The implementer does not make ADR-level decisions.** If it hits one, it stops,
   logs it in `.work/<slug>/progress.md` and escalates.
5. **Review.** The reviewer flags an ADR-level decision made without an ADR
   (major) and an ADR in the diff that fails the gate (minor, with a suggested
   downgrade). `/finish` catches anything that slipped through.
6. If a spec raises more than one candidate, re-check it against the gate.

## Rules for ADRs

- One decision per ADR, at most one page. File: `NNNN-short-title.md`, next free
  number.
- Once accepted, the body is immutable. Only `status`, `superseded_by` and links
  change; typo and link fixes are allowed.
- Changing a decision means a new ADR with `supersedes`; the old one becomes
  `superseded`.
- A declined proposal is deleted, unless the rejected option is likely to come up
  again; then keep it with status `rejected`.
- Every ADR states how it is enforced and when to revisit it.

## Index

| ADR                                         | Title                                           | Status   |
| ------------------------------------------- | ----------------------------------------------- | -------- |
| [0001](0001-spec-driven-workflow.md)        | Spec-driven, per-feature workflow               | accepted |
| [0002](0002-tech-stack.md)                  | Tech stack                                      | accepted |
| [0003](0003-multi-tenancy.md)               | Multi-tenancy: single tenant now, tenant-ready  | accepted |
| [0004](0004-schema-management-dbup.md)      | Schema management with DbUp; EF Core for access | accepted |
| [0005](0005-openapi-contract-and-client.md) | OpenAPI contract; generated Angular client      | superseded |
| [0006](0006-design-first-openapi.md)        | Design-first OpenAPI; paths/components split    | accepted   |

## Likely future ADRs

Open decisions that will probably pass the gate when they are made:
authentication and tenant management, raw statement retention, hosting and CI/CD.
(The charting library will not; it is a `dashboard` spec decision.)
