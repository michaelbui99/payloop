# Progress: <slug>

<!--
Copy to .work/<slug>/progress.md when implementation starts.
TRANSIENT: lives on the feature branch and is deleted by /finish when the
feature is done. It exists so work can resume after an interruption. Keep it
short. It is not documentation.
-->

Status: implementing | in-code-review    Round: 1    Branch: feat/<slug>
Spec approved at: <approved_commit>

## Next step

One or two sentences: what to do next and anything half-done. Update this before
every stop.

## Plan

Vertical slices, newest understanding wins. Reference US/AC ids.

- [ ] <task>

## Log

Newest last. Decisions, deviations, non-behavioural spec clarifications, and
disputes of review findings (finding id + reason).

- YYYY-MM-DD: <entry>

## Fold-back (completed by /finish)

- [ ] Durable decisions recorded: spec section 8 or a conventions line; an ADR only if it passes the gate and the human agreed
- [ ] Deviations: spec updated to match the code
- [ ] Spec sections 1-8 match the code and the committed OpenAPI bundle
- [ ] `docs/domain.md` and `ARCHITECTURE.md` updated
- [ ] New conventions added to `docs/conventions.md`
- [ ] Remaining minor/nit findings reported to the human
- [ ] Nothing else in `.work/<slug>/` is worth keeping
