# Progress: app-shell

Status: in-code-review    Round: 2    Branch: docs/app-shell
Spec approved at: 82bd7a6

## Next step

Round 1 findings are addressed (R1-01 fixed, R1-04 commented, R1-03 strengthened,
R1-02/05/06 recorded for /finish) and the gates were re-run. Next is review round
2.

## Plan

- [x] Slice 1: styles foundation - deps, tokens/theme/utilities, fonts, Material
      Symbols, index.html theme script, logo assets (FR-8, NFR-2, NFR-3, NFR-5).
- [x] Slice 2: theme preference service + theme menu (US-2, AC-8, AC-9, AC-10,
      BR-5, NFR-4).
- [x] Slice 3: shared `pl-*` primitives with specs (FR-1..FR-7, BR-2, BR-3, BR-4).
- [x] Slice 4: shell, navigation, routes, placeholder pages, settings + system
      status (US-1, US-3, AC-1..AC-7, AC-11, BR-1, BR-6).
- [x] Run frontend gates and update docs (ARCHITECTURE frontend structure,
      design-system §12 file list).

## Log

- 2026-12-05: first round; recorded approved commit and started the plan.
- 2026-12-05: `--no-verify` was used by mistake on the approved-commit record;
  re-committed with hooks enabled (no hooks exist in this repo). No published
  commit was amended.
- 2026-12-05: Angular Material 22 built-in `$orange-palette` is used as the seed
  and every design-system §3.1 role is overridden with the exact values, instead
  of generating a `theme-colors` file. Same visual result, no generated file.
- 2026-12-05: Fraunces ships no Latin-only stylesheet, so `_fonts.scss` declares
  the face against the package's Latin woff2 directly (NFR-3).
- 2026-12-05: `eslint.config.js` component-selector prefixes are `app` and `pl`
  so the design-system `pl-*` shared components lint cleanly.
- 2026-12-05: FR-8 token test reads the styles sources with `node:fs` because the
  Angular unit-test build does not inject global styles into jsdom; it also
  asserts the prebuilt Material theme and Roboto/grey scaffold are gone.
- 2026-12-05: backend and API gates skipped: this feature changes only
  `src/frontend` (spec §6: no API change) and does not touch the contract.
- 2026-12-05: docs updated non-behaviourally: ARCHITECTURE frontend structure and
  design-system §12 file list (adds `_fonts.scss`, notes app-shell implemented it).
- 2026-12-05: `pl-merchant-avatar` with no category uses the outline colour at
  the same 18 % tint as a category, because solid `outline` under `on-surface`
  initials would fail text contrast (NFR-1).
- 2026-12-05: removed the `outline: none` rule on the focused page heading and
  main region so the global 2 px focus ring applies to every focusable element
  (NFR-1, design-system §11).
- 2026-12-05 (round 1): R1-01 fixed with
  `mat.strong-focus-indicators((border-color: var(--mat-sys-primary), border-width: 2px))`
  in the `html` block of `_theme.scss`; the compiled CSS contains
  `--mat-focus-indicator-display: block`, the 2 px border width and the primary
  colour. The global `:focus-visible` rule stays for non-Material elements. A
  source-level regression test asserts the mixin and values.
- 2026-12-05 (round 1): R1-03 kept the source-read test but now covers all eight
  category tokens and the strong-focus-indicator mixin. Reading `dist/` from a
  unit test would depend on build order and hashed filenames, so the FR-8
  wording adjustment is recorded for /finish instead.
- 2026-12-05 (round 1): R1-04 took the cheap option: the ambient `node:fs` shim
  keeps a `shortcut:` comment instead of a second tsconfig include.
- 2026-12-05 (round 1): R1-02, R1-05 and R1-06 are docs fold-back items; added
  explicitly to the checklist below rather than editing those living docs before
  /finish.
- 2026-12-05 (round 1): gates re-run after the fixes: `npm run lint` pass,
  `npm test -- --no-watch` 49/49 pass, `npm run build` pass (no budget warning);
  the built `styles-*.css` contains `--mat-focus-indicator-display: block`,
  `--mat-focus-indicator-border-width: 2px` and
  `--mat-focus-indicator-border-color: var(--mat-sys-primary)`.

## Fold-back (completed by /finish)

- [ ] Durable decisions recorded: spec section 8 or a conventions line; an ADR only if it passes the gate and the human agreed
- [ ] Deviations: spec updated to match the code
- [ ] Spec sections 1-8 match the code and the committed OpenAPI bundle
- [ ] `docs/domain.md` and `ARCHITECTURE.md` updated
- [ ] New conventions added to `docs/conventions.md`
- [ ] **R1-02:** amend `docs/features/project-scaffold.md` §2 ("minimal health
      screen"), §7 US-4/AC-9 and NFR-6 so the health UI lives in Settings >
      System status and points to app-shell AC-11 (app-shell §8 decision).
- [ ] **R1-03:** amend app-shell FR-8 wording to "asserts the `--pl-*` token names
      exist in the styles source files" (non-behavioural), since the test reads
      the styles sources, not the compiled stylesheet.
- [ ] **R1-05:** amend app-shell FR-2 to say "outline colour at the same 18 %
      tint when no index" (non-behavioural, locks in the contrast-safe reading).
- [ ] **R1-06:** fix the `docs/design-system.md` header note that still credits
      `project-scaffold` for the styles implementation.
- [ ] Remaining minor/nit findings reported to the human
- [ ] Nothing else in `.work/<slug>/` is worth keeping
