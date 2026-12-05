---
description: Orchestrate implement -> review rounds for an approved feature until the reviewer approves (max 3 rounds), then finish
---
You are the orchestrator for feature `$ARGUMENTS`. Follow `docs/workflow.md`.

1. Read `docs/features/$ARGUMENTS.md`. If status is not `approved`,
   `implementing` or `in-code-review`, or an "Open questions" section remains,
   stop and tell me. If `.work/$ARGUMENTS/progress.md` exists, read it: you are
   resuming.
2. Determine the current round N (highest
   `.work/$ARGUMENTS/reviews/round-*.json` + 1, or 1 if none).
3. Use the Task tool to invoke the `implementer` subagent for `$ARGUMENTS`.
   Pass along the path of the latest review JSON when N > 1.
4. Use the Task tool to invoke the `reviewer` subagent for `$ARGUMENTS`, round N.
5. Save the reviewer's JSON verbatim to
   `.work/$ARGUMENTS/reviews/round-N.json`. If it is not valid JSON or does not
   match `docs/review.schema.json`, ask the reviewer to re-emit it (once),
   otherwise stop and tell me.
6. If `verdict` is `approve`: run the finish steps from `docs/workflow.md`
   ("Finishing"), which fold back durable knowledge, report remaining
   minor/nit findings to me, set status `done`, update
   `docs/features/README.md`, delete `.work/$ARGUMENTS/`, and open the PR with
   the `pull-request` skill.
7. If `changes_requested` and N < 3: increment N and go to step 3.
8. If a finding indicates the spec is wrong, or N = 3 without approval: stop, set
   nothing to `done`, and report to me what is still open and your
   recommendation. Leave `.work/$ARGUMENTS/` in place.

Never edit code yourself in this command. Never set status `approved`.
