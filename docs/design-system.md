# Design system

> Status: initial. Living document. Values in this file are the source of truth;
> `src/frontend/src/styles/` implements them (implemented by `app-shell`).
> When the two disagree, one of them is a bug (fix in the same change).
> Visual choices are not ADRs (`docs/decisions/README.md`); change them here.
> Browsable visual reference (tokens, live component previews, logo):
> https://claude.ai/artifact/SfC19CPB3xaheiG3JgPeEq (private until shared). This file wins if they differ.

payloop is **warm and friendly**: soft off-white surfaces, a terracotta accent,
rounded shapes, a friendly serif for headings and a clear sans for everything
else. It talks about money calmly. Spending is not an error, so payloop never
uses alarm colours for ordinary payments.

## 1. Principles

1. **Calm over alarm.** Amounts are neutral text. Colour signals *change*
   (a price went up, a subscription ended), never "you spend money".
2. **Numbers are exact and aligned.** Money uses tabular figures, the user's
   locale and the currency's minor units. No rounding unless the label says so.
3. **Explain, don't just show.** Every detected or categorized item can answer
   "why?" (matching transactions, rule that fired). Design leaves room for it.
4. **One primary action per view.** One filled button; everything else is
   tonal, outlined or text.
5. **Every state is designed.** Loading, empty, error and partial-success are
   part of each screen, not afterthoughts.
6. **Private by default.** No third-party logos, fonts or trackers loaded at
   runtime. Merchant avatars are initials, not fetched images.

## 2. Token architecture

```mermaid
flowchart LR
    V["Values in this doc"] --> S["styles/_tokens.scss<br/>(light-dark() pairs)"]
    S --> M["Angular Material system tokens<br/>--mat-sys-*"]
    S --> P["payloop extension tokens<br/>--pl-*"]
    M --> C["Components"]
    P --> C
```

- **Material system tokens (`--mat-sys-*`)** cover everything Material knows:
  surfaces, primary, secondary, error, outline, typescale, shape. Set via
  `mat.theme(...)` + `mat.theme-overrides(...)` in **one** place
  (`src/frontend/src/styles/_theme.scss`).
- **payloop extension tokens (`--pl-*`)** cover only what Material lacks:
  success, warning, info, categories, money, layout, spacing, elevation, motion.
- Colours are declared with CSS `light-dark()` and `color-scheme`, so light and
  dark are one set of tokens, not two stylesheets.

Rules:

- Components never use raw hex, rgb, px font sizes or ad-hoc shadows. Use a
  `--mat-sys-*` or `--pl-*` token. (Layout px values from the spacing scale are
  fine through `--pl-space-*`.)
- Do not override Material component internals with `::ng-deep` or by
  targeting `.mdc-*` / `.mat-mdc-*` classes. Use the component's
  `mat.<component>-overrides(...)` mixin in `_theme.scss`.
- A new token needs a row in this file in the same change.

## 3. Colour

### 3.1 Core roles

Light / dark. All text pairs meet WCAG 2.2 AA (contrast in the last column,
lowest of the two modes against its background).

| Role (token)                                    | Light     | Dark      | Use                                     | Min. contrast |
| ----------------------------------------------- | --------- | --------- | --------------------------------------- | ------------- |
| `--mat-sys-background`                          | `#FBF7F2` | `#1A1512` | App background                          |               |
| `--mat-sys-surface`                             | `#FFFFFF` | `#241E1A` | Cards, tables, dialogs                  |               |
| `--mat-sys-surface-container`                   | `#F4ECE2` | `#302822` | Inset areas, nav rail, table header     |               |
| `--mat-sys-on-surface`                          | `#2B2420` | `#F2EAE2` | Body text                               | 13.8:1        |
| `--mat-sys-on-surface-variant`                  | `#685C53` | `#BFB2A7` | Secondary text, captions                | 5.5:1         |
| `--mat-sys-outline`                             | `#8C7D71` | `#A3968B` | Input borders, focusable outlines       | 3.9:1         |
| `--mat-sys-outline-variant`                     | `#E6DBCE` | `#463C35` | Dividers, card borders (decorative)     |               |
| `--mat-sys-primary`                             | `#B8481F` | `#FF9C72` | Primary actions, links, focus ring      | 4.9:1         |
| `--mat-sys-on-primary`                          | `#FFFFFF` | `#4A1500` | Text on primary                         | 5.3:1         |
| `--mat-sys-primary-container`                   | `#FFE1D3` | `#7A2E10` | Selected nav item, tonal buttons        |               |
| `--mat-sys-on-primary-container`                | `#5A1E07` | `#FFDBCB` | Text on primary container               | 7.3:1         |
| `--mat-sys-secondary`                           | `#8A5A00` | `#F2BE5C` | Amber accent for small highlights       | 5.5:1         |
| `--mat-sys-secondary-container`                 | `#FBE3B5` | `#5E4000` | Highlights, "new" badges                |               |
| `--mat-sys-on-secondary-container`              | `#3D2700` | `#FFE3AE` | Text on secondary container             | 7.6:1         |
| `--mat-sys-error`                               | `#B3261E` | `#FFB4AB` | Errors, destructive actions             | 6.5:1         |
| `--mat-sys-error-container`                     | `#FADAD5` | `#690005` | Error banners                           |               |

Primary is the terracotta seed `#C4532B`, darkened to `#B8481F` for text
contrast. Secondary is amber `#E0A23B`.

### 3.2 Status (payloop extensions)

| Token                    | Light     | Dark      | Use                                           |
| ------------------------ | --------- | --------- | --------------------------------------------- |
| `--pl-success`           | `#2F6B48` | `#8DD3A6` | Price decrease, import succeeded              |
| `--pl-success-container` | `#D8EEDD` | `#1E4A31` | Success banner / chip background              |
| `--pl-warning`           | `#8F5A00` | `#F2BE5C` | Needs review, rows skipped, price increase    |
| `--pl-warning-container` | `#FBE7C2` | `#4F3500` | Warning banner / chip background              |
| `--pl-info`              | `#2F6280` | `#94CCEE` | Neutral notices, "upcoming" markers           |
| `--pl-info-container`    | `#D6E9F5` | `#163F57` | Info banner / chip background                 |

On a `*-container` background, text is `--mat-sys-on-surface` (≥ 8.4:1).
Errors use Material's `error` roles.

**Coral vs. red:** primary (terracotta) and error (red) are close in hue. Error
and destructive states must therefore *always* carry an icon and a word
(e.g. `error` icon + "Import failed"), never colour alone.

### 3.3 Category palette

Used for category chips, merchant avatars and chart series. Assigned in this
order; a category keeps its colour for its lifetime (stored as an index 1–8, not
a hex). All ≥ 3:1 against `surface` (non-text graphics). Category *labels* are
always `on-surface` text next to a colour dot, never coloured text.

| Token          | Name       | Light     | Dark      |
| -------------- | ---------- | --------- | --------- |
| `--pl-cat-1`   | Terracotta | `#C4532B` | `#FF9C72` |
| `--pl-cat-2`   | Amber      | `#B07A12` | `#EDC060` |
| `--pl-cat-3`   | Sage       | `#4F7F4F` | `#9DCB8F` |
| `--pl-cat-4`   | Teal       | `#2F7A78` | `#7FD0C9` |
| `--pl-cat-5`   | Cornflower | `#3E6BA8` | `#9CBCF0` |
| `--pl-cat-6`   | Plum       | `#7B5AA6` | `#C8AAF0` |
| `--pl-cat-7`   | Rose       | `#B04A78` | `#F2A0C6` |
| `--pl-cat-8`   | Olive      | `#6F6A2E` | `#D2CB86` |

Uncategorized uses `--mat-sys-outline`. More than 8 categories wrap around; the
chip label disambiguates. Charts with more than 6 series group the rest into
"Other".

## 4. Typography

| Family                      | Use                                      | Package (self-hosted)        |
| --------------------------- | ---------------------------------------- | ---------------------------- |
| **Fraunces** (variable)     | Display and headline roles only          | `@fontsource-variable/fraunces` |
| **Figtree**                 | Everything else (title, body, label)     | `@fontsource/figtree`        |

Both are SIL OFL. Fonts are bundled, never loaded from a CDN (privacy, offline).
Material: `typography: (brand-family: 'Fraunces Variable', plain-family: 'Figtree')`.

| Material role     | Family   | Size / line | Weight | payloop use                          |
| ----------------- | -------- | ----------- | ------ | ------------------------------------ |
| display-small     | Fraunces | 36 / 44     | 500    | Dashboard hero amount ("4.212 kr./mo") |
| headline-medium   | Fraunces | 28 / 36     | 500    | Page titles                          |
| headline-small    | Fraunces | 24 / 32     | 500    | Section titles, dialog titles        |
| title-medium      | Figtree  | 16 / 24     | 600    | Card titles, merchant names          |
| title-small       | Figtree  | 14 / 20     | 600    | Table headers, stat-tile labels      |
| body-large        | Figtree  | 16 / 24     | 400    | Default body text                    |
| body-medium       | Figtree  | 14 / 20     | 400    | Table cells, secondary text          |
| label-large       | Figtree  | 14 / 20     | 600    | Buttons, tabs                        |
| label-small       | Figtree  | 11 / 16     | 600    | Chips, badges                        |

Rules:

- Use Material typescale tokens (`font: var(--mat-sys-body-medium)`), not raw sizes.
- Any element showing an amount, date or count in a column uses
  `font-variant-numeric: tabular-nums` (utility class `.pl-num`).
- Sentence case everywhere ("Upload statement", not "Upload Statement").
- Fraunces only at 24 px and above; it gets muddy small.

## 5. Spacing, shape, elevation, layout

**Spacing** (4 px base): `--pl-space-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 24,
`-6` 32, `-7` 48, `-8` 64. Default gap inside a card is 16, between cards 24,
page padding 24 (16 on compact).

**Shape** (rounded and friendly; mapped to Material `--mat-sys-corner-*`):

| Token                          | Radius | Use                                  |
| ------------------------------ | ------ | ------------------------------------ |
| `--mat-sys-corner-small`       | 8 px   | Inputs, chips, menus                 |
| `--mat-sys-corner-medium`      | 12 px  | Small cards, snackbars               |
| `--mat-sys-corner-large`       | 16 px  | Cards, stat tiles                    |
| `--mat-sys-corner-extra-large` | 24 px  | Dialogs, bottom sheets, dropzone     |
| `--mat-sys-corner-full`        | 9999   | Buttons, avatars, status chips       |

**Elevation:** prefer a 1 px `outline-variant` border over shadows. Two warm
shadows only:

- `--pl-elevation-1`: `0 1px 2px rgb(43 36 32 / 6%), 0 1px 3px rgb(43 36 32 / 8%)` (hover on cards)
- `--pl-elevation-2`: `0 4px 12px rgb(43 36 32 / 10%), 0 2px 4px rgb(43 36 32 / 6%)` (menus, dialogs)

In dark mode shadows are replaced by a lighter surface (`surface-container`).

**Skeleton highlight:** `--pl-shimmer`
`light-dark(rgb(255 255 255 / 35%), rgb(255 255 255 / 6%))`, the moving
highlight over `pl-skeleton` blocks.

**Layout** (Material 3 window classes):

| Class     | Width        | Navigation          | Columns | Gutter |
| --------- | ------------ | ------------------- | ------- | ------ |
| compact   | < 600 px     | Bottom navigation   | 4       | 16     |
| medium    | 600–839 px   | Navigation rail     | 8       | 24     |
| expanded  | ≥ 840 px     | Navigation rail     | 12      | 24     |
| large     | ≥ 1200 px    | Navigation drawer   | 12      | 24     |

Content max width 1200 px, centred. Primary destinations (in order):
Dashboard, Subscriptions, History, Imports, Settings.

**Density:** Material density `0` by default; data tables use `-2`.

## 6. Motion

- Durations: `--pl-motion-short` 150 ms (hover, press), `--pl-motion-medium`
  250 ms (expand, enter), `--pl-motion-long` 400 ms (page/route).
- Easing: `--pl-ease-standard` `cubic-bezier(0.2, 0, 0, 1)`,
  `--pl-ease-emphasized` `cubic-bezier(0.3, 0, 0, 1)`.
- `prefers-reduced-motion: reduce` sets all durations to 0 (except progress
  indicators). Numbers never "count up".

## 7. Iconography

- **Material Symbols Rounded**, self-hosted (`material-symbols` package), weight
  400, fill 0 (fill 1 for the selected nav item), optical size 24.
- Icon-only buttons have an `aria-label`. Decorative icons have `aria-hidden="true"`.
- Fixed meanings: `autorenew` recurring, `trending_up` price increase,
  `trending_down` price decrease, `event_upcoming` next charge, `upload_file`
  import, `help` "why?", `check_circle` success, `warning` needs review,
  `error` error.

## 8. Components

Angular Material first. payloop components live in `src/app/shared/ui/` with the
`pl-` selector prefix, are standalone, `OnPush`, presentational (inputs and
outputs, no services), and have a Vitest spec.

### 8.1 Material usage

| Need                  | Use                                     | Notes                                           |
| --------------------- | --------------------------------------- | ----------------------------------------------- |
| Primary action        | `matButton="filled"`                    | One per view                                    |
| Secondary actions     | `matButton="tonal"` / `"outlined"`      |                                                 |
| Low emphasis          | `matButton` (text)                      | Cancel, "Show all"                              |
| Destructive           | `matButton="filled"` with `error` overrides | Only inside a confirm dialog              |
| Forms                 | `mat-form-field appearance="outline"`   | Always a visible label; hint for format         |
| Lists of series       | `mat-table` (expanded) / card list (compact) | Sortable headers, sticky header           |
| Filters               | `mat-chip-listbox`                      | Category and status filters                     |
| Feedback after action | `MatSnackBar`                           | Short, with "Undo" where possible               |
| Persistent problems   | `pl-banner`                             | Not snackbar; stays until resolved              |
| Confirmations         | `MatDialog`                             | Only for destructive or irreversible actions    |
| Progress              | `mat-progress-bar` (import), skeletons (content) | No spinners for page content            |

### 8.2 payloop components

| Component              | Purpose                                                                 | Key rules |
| ---------------------- | ----------------------------------------------------------------------- | --------- |
| `pl-money`             | Display a `{ amountMinor, currency }`                                   | `Intl.NumberFormat(locale, { style: 'currency', currency })` with the currency's minor digits; `.pl-num`; never coloured by sign; optional `per` input ("/mo", "/yr") |
| `pl-cadence`           | "Monthly", "Every 3 months", "Yearly", "Irregular"                      | Optional normalized monthly equivalent in secondary text |
| `pl-merchant-avatar`   | 40 px circle with 1–2 initials                                          | Background `--pl-cat-n` at 18 % on surface, initials in `on-surface`; never fetched logos |
| `pl-category-chip`     | Colour dot + category name                                              | Dot is `--pl-cat-n`; label `on-surface`; `label-small` |
| `pl-status-chip`       | Series status: Active, Ended, Price changed, Needs review               | Icon + word; container colours from 3.2; never colour alone |
| `pl-price-change`      | Old → new price with delta                                              | `trending_up` + `--pl-warning` for increase, `trending_down` + `--pl-success` for decrease, signed delta and % |
| `pl-series-row` / `pl-series-card` | One recurring series                                        | Avatar, merchant, category chip, cadence, next charge date, `pl-money`, status chip, "why?" action |
| `pl-stat-tile`         | Dashboard KPI                                                           | `title-small` label, `display-small` value, optional delta and sparkline; `corner-large`, outlined |
| `pl-timeline`          | History: active periods per series                                      | One row per series, bar in category colour, ended periods at 40 % opacity, price changes as tick marks; accessible table alternative |
| `pl-dropzone`          | Statement upload                                                        | Dashed `outline` border, `corner-extra-large`; keyboard-operable "Choose file" button; shows accepted types and max size |
| `pl-column-mapper`     | Map bank CSV columns to payloop fields                                  | Preview table of first rows + a `mat-select` per required field; required fields marked; unmapped required fields block "Import" |
| `pl-banner`            | Inline persistent message (info, success, warning, error)              | Icon + title + text + optional action; `role="status"` (or `alert` for errors) |
| `pl-empty-state`       | Empty screens                                                           | Small illustration-free icon (48 px), one sentence, one action |
| `pl-skeleton`          | Loading placeholders                                                    | `surface-container` blocks with a subtle shimmer (off under reduced motion) |

## 9. Patterns

**Money and numbers**

- Amounts are integer minor units end to end; format only in `pl-money`.
- Locale: the user's browser locale until a settings feature exists; currency
  from the data. Mixed currencies are never summed; totals are shown per currency.
- Right-align amounts in tables; left-align text.
- Payments are shown as positive costs ("129,00 kr."), not negative numbers.

**States** (every screen, see `docs/conventions.md`)

| State            | Pattern                                                                  |
| ---------------- | ------------------------------------------------------------------------ |
| Loading          | Skeletons in the shape of the content; never a full-page spinner         |
| Empty            | `pl-empty-state` explaining what will appear and the next action ("Upload your first statement") |
| Error            | `pl-banner` (error) from the `ProblemDetails` interceptor, with retry    |
| Partial success  | `pl-banner` (warning): "Imported 212 rows, skipped 3", link to details   |

**"Why?" explanations:** every detected series and every category assignment has
a `help` text button opening a side sheet that lists the evidence (matching
transactions by date and amount, rule that fired). Detection confidence is shown
as words ("Likely", "Needs review"), not percentages.

## 10. Voice and tone

- Friendly, plain and short. Second person ("You pay 12 subscriptions").
- No judgement about spending. Say "You pay 4.212 kr. a month", not "You spend
  too much".
- Buttons are verbs ("Upload statement", "Save mapping"). Errors say what
  happened and what to do ("We couldn't read row 14: the date is missing.
  Fix the file or skip the row.").
- Never show raw transaction descriptions in logs, errors or toasts beyond the
  screen that needs them (see privacy rule in `AGENTS.md`).

## 11. Accessibility (WCAG 2.2 AA)

- Contrast: text ≥ 4.5:1, large text and UI graphics ≥ 3:1 (values in §3 comply;
  re-check any new colour).
- Visible focus on everything focusable: 2 px `--mat-sys-primary` outline,
  2 px offset. Never remove outlines without a replacement.
- Never encode meaning in colour alone (status, category, price change).
- Targets ≥ 24 × 24 px (Material default 48 is preferred).
- Charts and the timeline have a table or text alternative.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`; the manual theme
  toggle (System / Light / Dark) overrides the latter.
- Playwright e2e runs an axe scan on key screens (once an a11y checker is
  approved in `docs/dependencies.md`).

## 12. Implementation (frontend)

Implemented by `app-shell` (the `project-scaffold` stub only
had a bare `styles.scss`):

```
src/frontend/src/styles/
  _fonts.scss         self-hosted Fraunces Latin subset (Figtree via @fontsource)
  _tokens.scss        --pl-* tokens (light-dark() values from this doc)
  _theme.scss         mat.theme(...) + mat.theme-overrides(...) + component overrides
  _utilities.scss     .pl-num, focus ring, visually-hidden
  styles.scss         imports fonts, the files above
src/app/shared/ui/    pl-* components
```

Material controls get the 2 px `primary` focus ring from
`mat.strong-focus-indicators(...)` (enabled in `_theme.scss`); every other
focusable element uses the global `:focus-visible` rule in `_utilities.scss`.
Both satisfy §11. Text and icon buttons and menu items hug the control box;
filled, tonal, raised and outlined buttons get the ring outside the box with a
2 px gap.

Sketch of `_theme.scss` (Angular Material 3 theming API):

```scss
@use '@angular/material' as mat;
@use './theme-colors' as pl; // generated once: ng generate @angular/material:theme-color (seed #C4532B)

html {
  color-scheme: light dark;
  @include mat.theme((
    color: (primary: pl.$primary-palette, tertiary: pl.$tertiary-palette, theme-type: color-scheme),
    typography: (brand-family: 'Fraunces Variable', plain-family: 'Figtree'),
    density: 0,
  ));
  // Exact values from §3 win over the generated palette.
  @include mat.theme-overrides((
    background: light-dark(#FBF7F2, #1A1512),
    surface: light-dark(#FFFFFF, #241E1A),
    primary: light-dark(#B8481F, #FF9C72),
    // ... every role in §3.1 and the corner radii in §5
  ));
}
html.theme-light { color-scheme: light; }
html.theme-dark  { color-scheme: dark; }
```

## 13. Review checklist (UI changes)

- No raw colours, font sizes, radii or shadows; tokens only.
- No `::ng-deep` or `.mat-mdc-*` overrides; component override mixins only.
- Amounts via `pl-money`, tabular figures, right-aligned in tables.
- Loading, empty, error (and partial-success where relevant) states exist.
- Status, category and price change are never colour-only.
- Works in light and dark, at compact and expanded widths.
- Keyboard: every action reachable, focus visible, dialogs trap and restore focus.
- Copy follows §10 (sentence case, verbs on buttons, no judgement).

## 14. Logo

The mark is a terracotta ring with an amber disc riding on it: a payment coming
round again. Two SVG files, in `src/frontend/public/` (`payloop-mark.svg` for
light surfaces, `payloop-mark-dark.svg` for dark):

```svg
<!-- payloop-mark.svg -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="payloop mark"><circle cx="30" cy="34" r="20" fill="none" stroke="#C4532B" stroke-width="9"/><circle cx="46" cy="16" r="9" fill="#E0A23B"/></svg>
<!-- payloop-mark-dark.svg: stroke #FF9C72, fill #F2BE5C, otherwise identical -->
```

- The wordmark is "payloop" in lowercase, Fraunces 500, `on-surface`, set as
  live text to the right of the mark (no wordmark file).
- Minimum size 16 px; clear space is half the mark's width.
- Don't recolour, outline or animate it. Use the dark mark on dark surfaces.
- The logo files are the one place raw hex is allowed (they are assets, not CSS).
