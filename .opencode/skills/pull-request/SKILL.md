---
name: pull-request
description: Push a finished feature branch and open its pull request against main for payloop, with a Conventional Commits title and the standard PR body. Use at the end of /finish, after .work/<slug>/ is deleted, or when the human asks to open or update the PR for a feature.
---

# Pull requests for payloop

One feature = one branch (`feat/<slug>`) = one PR against `main`, merged by the
human with **squash**. The PR title becomes the commit on `main`.

## Who uses this, and when

- The **orchestrator**, as the last step of `/finish` (also when `/finish` runs
  inside `/feature-loop`).
- Any agent, but only when the human explicitly asks to open or update a PR.
- The `implementer`, `reviewer` and `spec-writer` never open PRs on their own.

This skill is the **only** place an agent may push (AGENTS.md rule 15). Only a
plain `git push -u origin feat/<slug>`. Never force-push, never push `main`,
never rebase or amend to make a push succeed.

## Procedure

1. **Check readiness.**
   `bash .opencode/skills/pull-request/scripts/check-pr-ready.sh <slug>`

   | Exit | Meaning                                  | Do                                      |
   | ---- | ---------------------------------------- | --------------------------------------- |
   | 0    | Ready                                    | Continue                                |
   | 1    | Not ready (reasons on stderr)            | Stop; tell the human what failed        |
   | 2    | An open PR already exists (URL printed)  | Go to "Updating an existing PR"         |
   | 3    | `gh` missing or not authenticated        | Do steps 2-3, then hand the title and body to the human |

2. **Write the title** with the `conventional-commits` skill: scope = the slug,
   type = the dominant change (new behaviour is `feat`), `!` if anything is
   breaking. Validate it:
   `echo "<title>" | bash .opencode/skills/conventional-commits/scripts/check-commit-msg.sh -`

3. **Write the body** from `assets/pr-body.md` into a temp file outside the repo
   (`mktemp`), never into the working tree. Fill it from:
   - the spec (`docs/features/<slug>.md`): section 1 for the summary, section 3
     for the requirement IDs;
   - `git diff --stat origin/main...HEAD` and `git diff origin/main...HEAD --
     api/ src/backend/Payloop.Database/Scripts/ docs/decisions/
     docs/dependencies.md` for what changed;
   - the minor and nit findings you reported in `/finish` step 3 that were not
     fixed.

   Write "None" in a section that does not apply; never delete a section.

4. **Push:** `git push -u origin feat/<slug>`. If it is rejected (the remote
   moved), stop and tell the human. Do not pull, rebase or force.

5. **Open the PR:**
   `gh pr create --base main --head feat/<slug> --title "<title>" --body-file <tmp>`

6. **Report** the PR URL to the human and remind them: squash-merge, and use the
   "Squash commit message" block from the body as the commit body. Do not
   merge, enable auto-merge, approve, or request reviewers.

## Updating an existing PR

If the branch already has an open PR (exit 2), push new commits with step 4 and
refresh the title and body with
`gh pr edit <url> --title "<title>" --body-file <tmp>`. Never close and reopen.

## Body rules

- Summary in domain terms: what the user can now do, not which files moved.
- List requirement IDs exactly as in the spec; never invent or renumber.
- Breaking changes: `!` in the title **and** a `BREAKING CHANGE:` footer in the
  squash commit block, same as for commits.
- No real bank data anywhere: no real merchant names, descriptions, amounts or
  account numbers, and no screenshots of real statements.
- No review JSON, plans or logs; link nothing under `.work/`.

## Never

- Open a PR before `/finish` has deleted `.work/<slug>/` (CI fails on it).
- Open a PR from `main` or into anything but `main`.
- Merge, auto-merge, approve, or force-push.
