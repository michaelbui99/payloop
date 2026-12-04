---
name: conventional-commits
description: Write and validate git commit messages and PR/squash titles in Conventional Commits format for payloop (type, feature-slug or area scope, breaking-change marking). Use whenever you create or amend a commit, suggest a commit message, or write a pull request title.
---

# Conventional Commits for payloop

Use this for every commit message and every PR title, including when you only
*suggest* a message (the spec-writer has no shell, so the human commits).

## Format

```
<type>(<scope>)!: <description>

<body>

<footers>
```

Only `<type>` and `<description>` are required. `(<scope>)` is strongly
preferred. `!` appears only for breaking changes. Header: at most 72 characters.

## Types

| Type       | Use for                                                                    |
| ---------- | -------------------------------------------------------------------------- |
| `feat`     | New user-visible capability, endpoint or field                             |
| `fix`      | Corrects behaviour that was a bug or violated the spec                     |
| `perf`     | Faster or lighter, same behaviour                                          |
| `refactor` | Structure change, same behaviour                                           |
| `docs`     | Specs, ADRs, conventions, comments only                                    |
| `test`     | Tests only, no production change                                           |
| `build`    | Build system, packages (`build(deps)`), `global.json`, `compose.yaml`      |
| `ci`       | CI configuration                                                           |
| `style`    | Formatting only (`dotnet format`, Prettier)                                |
| `chore`    | Housekeeping that fits nowhere else, including `.work/` state commits      |
| `revert`   | Reverts an earlier commit; body says `Reverts: <sha>`                      |

Tests and docs that belong to a change ship **in the same commit** and do not get
their own type. A spec edit for behaviour that is not built yet is `docs`; the
commit that implements it is `feat`. Choose the type by what the change does to
the product, not by which files changed.

## Scope

One scope, lower-case kebab-case, optional but preferred:

- **Feature slug** when the change belongs to one feature, even if it touches
  backend, frontend, database and API: `feat(statement-import): ...`.
- **Area** for cross-cutting or non-feature work: `backend`, `frontend`, `db`,
  `api`, `e2e`, `deps`, `harness` (`.opencode/`, `AGENTS.md`, workflow docs),
  `adr`.
- Omit the scope when a change genuinely spans areas with no feature.

## Description

Imperative, present tense ("add", not "added"), starts lower-case, no trailing
period. Say what the change does in domain terms ("detect monthly recurring
payments"), not which files moved. No "WIP", "misc" or "address review comments".

## Body and footers

- Body is optional: blank line after the header, then **why** and any notable
  trade-off, wrapped at about 100 characters.
- Footers (one per line, after a blank line): `Refs: AC-3, NFR-2` (requirement
  ids from the spec), `Reverts: <sha>`, `BREAKING CHANGE: <what breaks and how
  to migrate>`.

## Breaking changes

A change is breaking when existing clients or existing data stop working: a
removed, renamed or retyped API field, endpoint or status code; a DbUp script that
drops, renames or rewrites existing columns or data; a change to tenancy
semantics. Mark it **both** ways: `!` after the type/scope **and** a
`BREAKING CHANGE:` footer. The validator rejects one without the other.

## Commits in the feature workflow

| Event                                  | Message                                              |
| -------------------------------------- | ---------------------------------------------------- |
| Spec drafted or edited                 | `docs(<slug>): <what changed in the spec>`           |
| Spec approved (human)                  | `docs(<slug>): approve spec`                         |
| `approved_commit` recorded             | `docs(<slug>): record approved commit`               |
| Implementation slice                   | `feat(<slug>): ...`, `fix(<slug>): ...` as fits      |
| Review fixes                           | Describe the change (`fix`/`refactor`), not "review" |
| Work state / review round saved        | `chore(<slug>): update work state`, `chore(<slug>): save review round <N>` |
| `/finish`                              | `chore(<slug>): fold back and clean up work state`   |
| ADR drafted / accepted                 | `docs(adr): propose 0006 <title>`, `docs(adr): accept 0006 <title>` |
| Dependency added                       | `build(deps): add <package>`                         |

## Procedure

1. Run `git status` and `git diff --staged`. One logical change per commit; split
   a diff that mixes a refactor with a feature.
2. Pick the type, then the scope.
3. Write the message and validate its header:
   `bash .opencode/skills/conventional-commits/scripts/check-commit-msg.sh <file>`
   or `echo "<message>" | bash .opencode/skills/conventional-commits/scripts/check-commit-msg.sh -`.
4. Commit only when the workflow prescribes it or the human asks.

## Never

- Put real bank data in a message: no real merchant names, descriptions, amounts
  or account numbers from real statements.
- Use `--no-verify`, amend or rebase commits that were already pushed, force-push,
  or push at all unless the human asks. (The `pull-request` skill is the one
  exception: it pushes the feature branch when opening the PR.)
- Commit secrets, generated client code, build output or real bank data.

## Squash merges and PR titles

We merge with squash, so the **PR title is the commit that lands on main**. It
follows this format, with the type chosen by the dominant change (new behaviour is
`feat`). Its body is a short summary plus any `Refs:` and `BREAKING CHANGE:`
footers. Branch commits follow the format too, but only the squash message
survives.

## Examples

| Bad                                          | Good                                                          |
| -------------------------------------------- | ------------------------------------------------------------- |
| `Update stuff`                               | `refactor(backend): move tenant stamping into a DbContext interceptor` |
| `fix: bug`                                   | `fix(recurring-detection): treat 28-31 day gaps as monthly`   |
| `feat: Added CSV import.`                    | `feat(statement-import): map bank CSV columns to transactions` |
| `feat(statement-import, db): add tables`     | `feat(statement-import): add statements and transactions tables` |
| `feat(StatementImport): ...`                 | `feat(statement-import): ...`                                 |
| `address review comments`                    | `fix(statement-import): reject rows with unparsable dates`    |
| `chore: add csvhelper`                       | `build(deps): add CsvHelper`                                  |

Breaking change:

```
feat(api)!: rename amount to amountMinor in transaction responses

Money is now always integer minor units plus a currency code.

BREAKING CHANGE: the `amount` field is removed from transaction responses; use
`amountMinor` and `currency`. Regenerate the Angular client.
Refs: NFR-1
```
