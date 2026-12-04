# payloop docs

| Path                       | Contents                                                          | Lifetime            |
| -------------------------- | ----------------------------------------------------------------- | ------------------- |
| `../ARCHITECTURE.md`       | Components, boundaries, data flow, cross-cutting concerns         | Permanent, living   |
| `domain.md`                | Glossary, entities, invariants, money/date rules                  | Permanent, living   |
| `design-system.md`         | UI tokens (colour, type, spacing), components, patterns, voice    | Permanent, living   |
| `conventions.md`           | Code style, layering, testing, naming, git rules                  | Permanent, living   |
| `workflow.md`              | Spec -> approve -> implement -> review -> finish                  | Permanent           |
| `features/`                | One living spec per feature, `_template.md`, `_progress-template.md`, index | Permanent, living |
| `decisions/`               | ADRs, only for decisions that pass the gate                       | Permanent           |
| `dependencies.md`          | Approved dependencies with licences                               | Permanent, living   |
| `review.schema.json`       | JSON schema for reviewer output                                   | Permanent           |
| `../.work/<slug>/`         | Plan, log, next step and review rounds for features in progress   | Deleted when done   |

Rule of thumb: *what and why* is a feature spec or ADR; *how the system is
shaped* is `ARCHITECTURE.md`; *a term or invariant* is `domain.md`. Anything
that only matters while a feature is being built is in `.work/` and not
documentation.
