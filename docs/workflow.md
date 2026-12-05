# Development workflow

Work is organized **per feature**. Each feature has one living spec at
`docs/features/<slug>.md`. Transient work state lives in `.work/<slug>/` and is
deleted when the feature is done. The code is the truth about *how*; the spec is
the truth about *what*, and both are kept in sync.

## Artifacts and lifetimes

| Artifact                          | Location                              | Lifetime                    |
| --------------------------------- | ------------------------------------- | --------------------------- |
| Feature spec                      | `docs/features/<slug>.md`             | Permanent, living           |
| ADRs                              | `docs/decisions/`                     | Permanent                   |
| Domain and architecture docs      | `docs/domain.md`, `ARCHITECTURE.md`   | Permanent, living           |
| Plan, log, next step              | `.work/<slug>/progress.md`            | Until the feature is done   |
| Review rounds                     | `.work/<slug>/reviews/round-N.json`   | Until the feature is done   |
| Review JSON schema                | `docs/review.schema.json`             | Permanent                   |

There is no changelog in the spec. `git log -- docs/features/<slug>.md` is the
history.

## States

```mermaid
stateDiagram-v2
    [*] --> idea
    idea --> draft: /spec
    draft --> awaiting_approval: open questions empty
    awaiting_approval --> draft: human requests changes
    awaiting_approval --> approved: human approves
    approved --> implementing: /implement
    implementing --> in_code_review: implementer done
    in_code_review --> implementing: reviewer requests changes
    in_code_review --> awaiting_approval: spec flaw found
    in_code_review --> done: reviewer approves, then /finish
    done --> awaiting_approval: behaviour change requested
    done --> [*]
```

Frontmatter values: `idea | draft | awaiting-approval | approved |
implementing | in-code-review | done`.

## Roles

| Role         | Who      | Responsibilities                                                            |
| ------------ | -------- | --------------------------------------------------------------------------- |
| Human        | you      | Approves specs, resolves escalations, reviews and squash-merges PRs         |
| spec-writer  | agent    | Drafts and amends the spec, asks questions, adds diagrams (usually in Claude Code, see `CLAUDE.md`) |
| implementer  | subagent | Implements the approved spec, keeps `.work/<slug>/progress.md` current      |
| reviewer     | subagent | Read-only review; emits JSON findings                                       |
| orchestrator | primary  | Runs `/feature-loop` and `/finish`: calls the agents, saves review JSON, cleans up, opens the PR |

## Steps

1. **Spec.** `/spec <slug>`. You and the spec-writer draft
   `docs/features/_template.md` together, one section at a time (see "Drafting a
   spec together"). Unknowns go in "Open questions"; nothing is guessed.
2. **Approve.** You read the spec (for an amendment, read
   `git diff <approved_commit> -- docs/features/<slug>.md`). You set
   `status: approved` and `approved_on` and commit. Approval freezes sections
   1-8. Changing them later sends the feature back to `awaiting-approval`;
   typo fixes and non-behavioural clarifications are allowed and are logged. A spec
   cannot be approved while an ADR it references is still `proposed`.
3. **Implement.** `/implement <slug>` or `/feature-loop <slug>`, or by hand (see
   "Implementing by hand"). The implementer
   refuses unless status is `approved` or later. Its first action records
   `approved_commit` (the SHA of the approval commit) in its own small commit,
   creates `.work/<slug>/progress.md` from `docs/features/_progress-template.md`,
   and writes the plan there.
4. **Review.** The reviewer inspects the code diff and the spec diff since
   `approved_commit`, against the spec, conventions and architecture, and returns
   JSON conforming to `docs/review.schema.json`. The orchestrator saves it to
   `.work/<slug>/reviews/round-<N>.json`.
5. **Loop.** If `verdict` is `changes_requested`, the implementer addresses every
   open finding (fix, or dispute with reasoning in `progress.md`), then the
   reviewer runs again.
6. **Finish.** When the reviewer approves, `/finish <slug>` folds durable
   knowledge back and deletes `.work/<slug>/` (see "Finishing").

## Drafting a spec together

The spec-writer is a co-author, not an interviewer. It works in four phases and
stops at a checkpoint after each step, so you can steer, edit the file yourself,
or take over a section.

```mermaid
flowchart LR
    F["Frame<br/>you describe it, AI plays it back"] --> K["Skeleton<br/>story titles + rule candidates"]
    K --> S["Section by section<br/>AI drafts or you draft"]
    S -->|next section| S
    S --> R["Read-through<br/>no markers, no open questions"]
    R --> A["awaiting-approval"]
```

- **Frame.** You describe the feature in your own words. The spec-writer plays it
  back (problem, outcome, out of scope, tier) and writes sections 1-2 only once
  you agree.
- **Skeleton.** User story titles and business-rule candidates, no ACs yet. You
  add, cut, split and reorder.
- **Section by section.** One section, or one story with its ACs, per turn. For
  each, either the spec-writer drafts and you react, or you draft and it
  critiques (gaps, ambiguity, testability, conflicts with domain and ADRs) with
  concrete suggestions. Design choices come as 2-3 options with trade-offs; you
  pick, and the pick goes into section 8.
- **Read-through.** It lists what is left. The spec goes to `awaiting-approval`
  only when nothing is.

**Edit the file directly whenever you like.** The spec-writer re-reads the spec
every turn and never rewrites your text without asking. To talk to it inside
the spec, leave `<!-- to-ai: ... -->` notes; it addresses and removes them. It
marks its own guesses with `<!-- to-human: ... -->`; you resolve and remove
those. No marker of either kind may remain at `awaiting-approval`.

Commit at checkpoints (the spec-writer suggests messages), so `git diff` shows
your edits and its edits separately.

## Implementing by hand

You can be the implementer for a whole feature or part of one. Everything
downstream (review, finish, CI) works the same, because it only looks at the
branch.

1. Branch `feat/<slug>`; the spec must be `approved`.
2. Do the implementer's bookkeeping: record `approved_commit` in the spec
   frontmatter (`docs(<slug>): record approved commit`), copy
   `docs/features/_progress-template.md` to `.work/<slug>/progress.md`, write a
   short plan, and set the spec status to `implementing`.
3. Write the code. Tests reference requirement ids (`AC-n`). Run the commands in
   `AGENTS.md`; CI runs them again on the PR.
4. When you discover the spec is wrong or incomplete, stop and amend it with
   `/spec <slug>` (back to `awaiting-approval`). Do not fix it in code.
5. Set status `in-code-review` and run `/review <slug>`. Save the JSON to
   `.work/<slug>/reviews/round-<N>.json`. Fix each finding, or dispute it in the
   progress log. Repeat until `approve` (same loop rules as below).
6. `/finish <slug>`.

**Mixing.** A common split: you write the domain logic and its tests in
`Payloop.Domain`; the implementer writes the layers around it (DbUp script, EF
mapping, repository, contract, controller, isolation tests, frontend). To hand
over in either direction, update "Next step" in `progress.md` and commit; the
implementer resumes from it with `/implement <slug>`, and so can you.

**One owner per branch at a time.** Never edit a branch while an agent is
working on it. Hand over through a commit.

## Changes without a spec

Not every change needs the spec flow. The test is whether behaviour changes.

| Change | Process |
| ------ | ------- |
| Refactor, rename, performance, tooling, test-only; no behaviour, API, schema or domain change | Branch + PR; CI must pass; `/review` optional. Type `refactor`, `perf`, `test`, `build`, `ci` or `chore` |
| Bug: the code does not do what the spec says | Failing test first, then the fix. Type `fix(<slug>)`. The spec stays as it is, because it was right |
| Anything that changes behaviour, the API, the schema or the domain model | Spec amendment first (`light` tier is fine), then the normal flow |
| Docs that describe existing behaviour more clearly | Branch + PR. Type `docs` |

If you notice yourself thinking "the spec does not quite say this", that is the
third row.

## CI

`.github/workflows/ci.yml` runs on every PR to `main` and every push to `main`:
the contract lint and a check that `api/payloop.v1.yaml` matches its source, the
backend build, tests and format check, the frontend lint, tests and build, the
PR title against the Conventional Commits rules, and the `.work/` check. It runs
the same commands as `AGENTS.md`, so humans and agents meet the same gate.

Locally, enable the commit-message hook once per clone:

```bash
git config core.hooksPath .githooks
```

## Resuming interrupted work

Any agent starting on a feature checks for `.work/<slug>/progress.md` first and
continues from its "Next step". The implementer updates "Next step" before every
stop. If the file is missing but the status is `implementing` or
`in-code-review`, reconstruct state from `git log`, `git status` and the spec
before doing anything, and write a fresh `progress.md`.

## Changing a finished feature

Same flow, smaller scope: the spec-writer amends the spec (status returns to
`awaiting-approval`), you approve the diff, then implement, review and finish as
usual. A new `.work/<slug>/` is created and deleted again. Removed requirement
IDs go into `retired_ids` and are never reused.

## Loop rules

- The reviewer approves only when there are **no open `blocker` or `major`
  findings**, every AC, FR, BR and NFR is `met`, and the spec still matches the
  code.
- `minor` and `nit` findings may remain; they are reported to you at finish.
- Each round the reviewer first re-checks all findings from the previous round
  (`previous_findings`), then reviews the new state.
- **Maximum 3 rounds.** After round 3 without approval, stop and escalate to you
  with a summary of what is still open.
- If a finding shows the spec is wrong or ambiguous, stop the loop and send the
  feature back to `awaiting-approval` instead of coding around it.
- The reviewer never edits files. The implementer never edits review JSON.

## Finishing (`/finish`)

Precondition: the latest review round has `verdict: "approve"`.

1. **Fold back.** Walk the fold-back checklist in `progress.md`:
   - durable decisions go into spec section 8 or `docs/conventions.md`, and into
     an ADR only if the gate in `docs/decisions/README.md` is met (propose it to
     the human; do not just write it);
   - deviations from the spec are written into the spec (via the approval flow if
     they change behaviour);
   - spec sections 1-8 are verified against the code and the committed OpenAPI
     bundle;
   - `docs/domain.md` and `ARCHITECTURE.md` are updated;
   - new conventions go into `docs/conventions.md`.
2. **Report.** Tell the human any remaining `minor` and `nit` findings. They
   disappear with the folder, so the human decides what to keep as an issue.
3. Set `status: done`; update `docs/features/README.md`.
4. Delete `.work/<slug>/` (`git rm -r`) and commit:
   `chore(<slug>): fold back and clean up work state`.
5. **Open the PR.** The orchestrator uses the `pull-request` skill: it checks
   readiness, pushes `feat/<slug>` (the only push an agent makes) and opens the PR
   against `main` with a Conventional Commits title and the standard body.
6. **Merge (human).** Review the PR and merge with **squash**, using the body's
   "Squash commit message" block. The PR title is the commit that lands on main.
   CI fails if anything but `.work/README.md` remains.

## Severity

| Severity | Meaning                                                                    |
| -------- | -------------------------------------------------------------------------- |
| blocker  | Wrong behavior, data loss/leak, security/privacy issue, breaks build/tests |
| major    | Spec deviation or drift, likely regression, missing tests for a requirement, design that will hurt soon |
| minor    | Maintainability/readability issue worth fixing, not urgent                 |
| nit      | Style/preference                                                           |

## Review categories

`correctness`, `regression`, `spec-conformance`, `maintainability`,
`readability`, `tests`, `security`, `privacy`, `performance`, `docs`.
