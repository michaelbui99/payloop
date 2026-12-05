---
description: Finish a reviewed feature - fold back durable knowledge, report leftovers, mark done, delete .work/<slug>/
---
Finish feature `$ARGUMENTS`, following "Finishing" in `docs/workflow.md`.

1. Precondition: the latest `.work/$ARGUMENTS/reviews/round-N.json` has
   `verdict: "approve"`. If not, stop and tell me.
2. Walk the fold-back checklist in `.work/$ARGUMENTS/progress.md`. Make the
   edits: ADRs or spec section 8 for durable decisions, the spec for deviations
   (non-behavioural only; if a deviation changes behaviour, stop and tell me),
   `docs/domain.md`, `ARCHITECTURE.md`, `docs/conventions.md`. Verify spec
   sections 1-8 against the code and the committed OpenAPI bundle.
3. Tell me every remaining `minor` and `nit` finding, and any log entry that
   looks worth keeping, before anything is deleted. Wait for my reply if any
   look worth keeping; otherwise continue.
4. Set `status: done` in the spec and update `docs/features/README.md`.
5. `git rm -r .work/$ARGUMENTS/` and commit with the message
   `chore($ARGUMENTS): fold back and clean up work state` (see the
   `conventional-commits` skill).
6. Open the pull request with the `pull-request` skill (push `feat/$ARGUMENTS`,
   create the PR against `main`) and give me its URL. If the skill reports the
   feature is not ready or the push is rejected, stop and tell me.

Never set status `approved`. Never leave anything in `.work/$ARGUMENTS/`.
Never merge the PR.
