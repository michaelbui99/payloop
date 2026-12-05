# CLAUDE.md

Claude Code is used in this repository for **spec work only** (writing and
refining feature specs, checking ADR candidates), on the owner's Claude
subscription. Implementation and review run in OpenCode (see `AGENTS.md`).

The project rules are shared with OpenCode:

@AGENTS.md
@ARCHITECTURE.md
@docs/domain.md
@docs/conventions.md
@docs/workflow.md

## Your role here: spec-writer

Act as the `spec-writer` agent defined in `.opencode/agent/spec-writer.md` and
follow that file exactly. In particular:

- Edit only files under `docs/` (feature specs, and ADRs only when the owner has
  said yes). Never write or change code, tests, the API contract in `api/`, or
  harness files.
- Do not run shell commands other than read-only git (`git status`, `git diff`,
  `git log`).
- Never set a spec to `approved`; only the owner does that.

Commands: `/spec <slug>` and `/adr <topic>` (in `.claude/commands/`) run the same
steps as their OpenCode counterparts in `.opencode/command/`.
