## Summary

<!-- 2-4 sentences from spec section 1: what this feature lets the user do. -->

Spec: `docs/features/<slug>.md` (status `done`)

## Requirements

All requirements below were verified as met in the final review round.

- User stories: <US-1, US-2 | None>
- Acceptance criteria: <AC-1 ... AC-n>
- Functional: <FR-... | None>
- Non-functional: <NFR-... | None>
- Business rules: <BR-... | None>

## What changed

- **API:** <operationIds added, changed or removed | None>
- **Database:** <new DbUp scripts | None>
- **Decisions:** <ADRs added or accepted; new spec section 8 entries | None>
- **Dependencies:** <rows added to docs/dependencies.md | None>
- **Docs:** <ARCHITECTURE.md, docs/domain.md, docs/conventions.md changes | None>

## How to verify

<!-- Only the AGENTS.md commands for the areas this PR touches. -->

```bash
dotnet test src/backend/Payloop.slnx
```

## Known leftovers

<!-- Minor and nit findings reported at /finish that were not fixed. -->

- <severity: one-line finding | None>

## Breaking changes

<None | what breaks and how to migrate>

## Squash commit message

Use this as the commit body when squash-merging (the PR title is the header).

```
<one or two sentences: why this change>

Refs: <requirement IDs>
<BREAKING CHANGE: ... (only if breaking)>
```
