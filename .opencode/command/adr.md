---
description: Check a decision against the ADR gate and draft an ADR only if it passes
agent: spec-writer
---
Topic: $ARGUMENTS

1. Read `docs/decisions/README.md` and the existing ADRs.
2. Write the gate check in a few lines, one per criterion (significant, real
   alternatives, not evident, not already covered), each answered concretely.
3. If any criterion fails: do not create an ADR. Say where the decision belongs
   instead (spec section 8 one-liner, a line in `docs/conventions.md`, or a row in
   `docs/dependencies.md`) and ask me whether I want to override.
4. If all pass (or I override): draft `docs/decisions/NNNN-short-title.md` from
   `docs/decisions/_template.md` with the next free number and status
   `proposed`, and add it to the index in `docs/decisions/README.md`. Keep it to
   one page. Ask the questions you need to fill Context, Options and
   Enforcement honestly.

Never set status `accepted`; only I do.
