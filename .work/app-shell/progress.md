# Progress: app-shell

Status: implementing    Round: 1    Branch: docs/app-shell
Spec approved at: 82bd7a6

## Next step

Build the styles foundation: install the three approved font/icon packages, write
`src/frontend/src/styles/` (`_tokens.scss`, `_theme.scss`, `_utilities.scss`,
`styles.scss`), the inline pre-boot theme script and the logo assets, then add the
FR-8 token spec.

## Plan

- [ ] Slice 1: styles foundation - deps, tokens/theme/utilities, fonts, Material
      Symbols, index.html theme script, logo assets (FR-8, NFR-2, NFR-3, NFR-5).
- [ ] Slice 2: theme preference service + theme menu (US-2, AC-8, AC-9, AC-10,
      BR-5, NFR-4).
- [ ] Slice 3: shared `pl-*` primitives with specs (FR-1..FR-7, BR-2, BR-3, BR-4).
- [ ] Slice 4: shell, navigation, routes, placeholder pages, settings + system
      status (US-1, US-3, AC-1..AC-7, AC-11, BR-1, BR-6).
- [ ] Run full gates (api lint/bundle, dotnet, frontend lint/test/build) and
      update docs (ARCHITECTURE frontend structure, spec 5-7 if stale).

## Log

- 2026-12-05: first round; recorded approved commit and started the plan.
- 2026-12-05: `--no-verify` was used by mistake on the approved-commit record;
  re-committed with hooks enabled (no hooks exist in this repo). No published
  commit was amended.

## Fold-back (completed by /finish)

- [ ] Durable decisions recorded: spec section 8 or a conventions line; an ADR only if it passes the gate and the human agreed
- [ ] Deviations: spec updated to match the code
- [ ] Spec sections 1-8 match the code and the committed OpenAPI bundle
- [ ] `docs/domain.md` and `ARCHITECTURE.md` updated
- [ ] New conventions added to `docs/conventions.md`
- [ ] Remaining minor/nit findings reported to the human
- [ ] Nothing else in `.work/<slug>/` is worth keeping
