---
slug: app-shell
title: App shell - design-system foundation and responsive navigation
status: done  # idea | draft | awaiting-approval | approved | implementing | in-code-review | done
tier: full             # light | full (see the note below)
depends_on: [project-scaffold]
adrs: []
approved_on: 2026-12-05           # YYYY-MM-DD, set by the human at approval
approved_commit: 1979df0  # SHA of the commit that set status: approved (recorded by the implementer)
retired_ids: []        # requirement IDs that were removed and must never be reused
---

# App shell - design-system foundation and responsive navigation

## 1. Problem and outcome

`docs/design-system.md` defines payloop's look (tokens, theme, fonts, icons,
`pl-*` components), but the frontend implements none of it: `styles.scss` sets
Roboto on a grey background, there is no theme, no navigation and only the
health card on `/`. Every later feature (statement-import, dashboard, ...) needs
somewhere to live and a set of primitives to build with.

Outcome: the Angular app looks and behaves like the design system in light and
dark, at every window class, with the five primary destinations reachable from a
responsive navigation and each showing a designed placeholder. The first data
primitives (`pl-money`, `pl-merchant-avatar`, `pl-category-chip`,
`pl-status-chip`) and feedback primitives (`pl-banner`, `pl-empty-state`,
`pl-skeleton`) exist, tested, ready for the next features. Done when a user can
open the app, move between destinations with mouse, touch and keyboard, switch
theme, and find the system status under Settings.

## 2. Scope

### In scope
- Design-system foundation in `src/frontend/src/styles/` as described in
  `docs/design-system.md` §12: `--pl-*` tokens, Material theme and overrides,
  utilities (`.pl-num`, focus ring, visually-hidden), self-hosted Fraunces,
  Figtree and Material Symbols Rounded.
- App shell: responsive navigation (bottom bar, rail, drawer) per §5, compact
  top app bar, logo, skip link, theme menu (System / Light / Dark).
- Routing: the five destinations as lazy-loaded placeholder pages, `/` redirect,
  not-found page.
- The existing health screen moves to a "System status" section on Settings.
- Shared components in `src/app/shared/ui/`: `pl-money`, `pl-merchant-avatar`,
  `pl-category-chip`, `pl-status-chip`, `pl-banner`, `pl-empty-state`,
  `pl-skeleton`.

### Out of scope
- Any real content on Dashboard, Subscriptions, History or Imports (their own
  features).
- The other `pl-*` components (`pl-cadence`, `pl-price-change`,
  `pl-series-row`/`-card`, `pl-stat-tile`, `pl-timeline`, `pl-dropzone`,
  `pl-column-mapper`); they ship with the feature that first uses them.
- A real Settings feature (locale, currency, account); only the theme and system
  status exist.
- Server-side persistence of the theme preference (no user model yet).
- Playwright e2e and an axe scan (no e2e project or approved a11y checker yet).
- Backend and API changes: none.

### Assumptions
- Angular Material 22 with the M3 theming API (`mat.theme`,
  `mat.theme-overrides`) and `matButton` variants as in design-system §8.1.
- `@fontsource/figtree`, `@fontsource-variable/fraunces` and `material-symbols`
  are already approved in `docs/dependencies.md`; no other dependency is needed.
- Target browsers support CSS `light-dark()` (see NFR-6).

## 3. Requirements

### 3.1 Functional

#### User stories

**US-1: Move between the main areas**
As a user, I want one consistent navigation to the main areas of payloop on any
screen size, so that I always know where I am and can get anywhere in one step.

Acceptance criteria:
- **AC-1** *(unit)*: Given a window ≥ 600 px and < 1200 px wide, when the app
  loads, then a navigation rail shows Dashboard, Subscriptions, History, Imports
  and Settings in that order, each with its icon and label; the current
  destination has the selected indicator, a filled icon and `aria-current="page"`.
- **AC-2** *(unit)*: Given a window ≥ 1200 px wide, when the app loads, then a
  permanent navigation drawer shows the logo with the "payloop" wordmark and the
  same five destinations with the same selected-state rules as AC-1.
- **AC-3** *(unit)*: Given a window < 600 px wide, when the app loads, then a
  bottom navigation bar shows the five destinations (selected-state rules as
  AC-1) and a top app bar shows the logo, the wordmark and the theme menu.
- **AC-4** *(unit)*: Given any destination, when the user activates another
  destination in the navigation, then the URL changes to that destination's path,
  its page renders inside the shell, the document title becomes
  "<Destination> · payloop", and focus moves to the page's heading.
- **AC-5** *(unit)*: Given the URL `/`, when the app loads, then it redirects to
  `/dashboard`. Given a URL that matches no route, then the shell shows a
  not-found page (`pl-empty-state`: "We couldn't find that page", action "Go to
  dashboard") inside the navigation, and the navigation has no selected item.
- **AC-6** *(unit)*: Given the Dashboard, Subscriptions, History or Imports page,
  when it renders, then it shows its page title and a `pl-empty-state` with the
  copy in section 7; Dashboard, Subscriptions and History have the action
  "Upload statement" that navigates to `/imports`; Imports has no action.
- **AC-7** *(unit)*: Given the shell, when a keyboard user presses Tab once from
  page load, then a visible "Skip to content" link receives focus, and
  activating it moves focus to the main content region.

**US-2: Choose a theme**
As a user, I want payloop to follow my system theme and let me force light or
dark, so that it is comfortable to read in any lighting.

Acceptance criteria:
- **AC-8** *(unit)*: Given no stored preference, when the app loads, then the
  theme is System: `color-scheme` follows `prefers-color-scheme`, and the theme
  menu marks "System" as selected.
- **AC-9** *(unit)*: Given the theme menu, when the user picks Light or Dark,
  then the theme changes immediately without reload, the choice is stored in the
  browser, and after a reload the same theme is applied before the first paint
  (no flash of the other theme).
- **AC-10** *(unit)*: Given browser storage is unavailable or holds an unknown
  value, when the app loads or the user picks a theme, then the app uses System
  (or the picked theme for the current session) and raises no error.

**US-3: See whether payloop is working**
As a user, I want to see the system status in Settings, so that I can tell
whether a problem is on my side or payloop's.

Acceptance criteria:
- **AC-11** *(unit)*: Given the Settings page, when it renders, then it shows a
  "System status" section that calls `GET /api/v1/health` through the generated
  client and shows loading (`pl-skeleton`), ok, degraded or error, each as an
  icon plus a word; degraded and error use `pl-banner` with a labelled "Retry"
  action that reloads the status. (Same states and transitions as
  project-scaffold §7, now inside Settings.)

#### Additional requirements

Shared, presentational building blocks; no human actor of their own. Each is a
standalone `OnPush` component in `src/app/shared/ui/` with signal inputs, no
injected services and a Vitest spec covering the listed behaviour.

- **FR-1** *(unit)*: `pl-money` renders `{ amountMinor, currency }` with
  `Intl.NumberFormat(locale, { style: 'currency', currency })`, dividing by
  10^(the currency's minor digits from `Intl.NumberFormat(...).resolvedOptions()
  .maximumFractionDigits`) using integer-safe string formatting (no float
  arithmetic on the minor value); locale is the browser locale; output has
  `.pl-num`; a negative `amountMinor` is shown as its absolute value (BR-2); an
  optional `per` input (`month` | `year`) appends a muted "/mo" or "/yr"
  (`on-surface-variant`). An invalid currency code (e.g. from a malformed
  statement) falls back to a plain number plus the raw code instead of failing
  the render.
- **FR-2** *(unit)*: `pl-merchant-avatar` takes `name` and an optional
  `categoryIndex` (1–8) and renders a 40 px circle with initials (BR-3) in
  `on-surface` over `--pl-cat-n` at 18 % (the outline colour at the same 18 %
  tint when no index); it is
  decorative (`aria-hidden="true"`) because the name is always shown next to it.
- **FR-3** *(unit)*: `pl-category-chip` takes `label` and an optional
  `categoryIndex` (1–8; values outside wrap per BR-4) and renders a colour dot
  (`--pl-cat-n`, or `--mat-sys-outline` when absent) and the label in
  `on-surface`, `label-small`, `corner-small`.
- **FR-4** *(unit)*: `pl-status-chip` takes `status`
  (`active` | `ended` | `price-changed` | `needs-review`) and renders icon + word
  with the mapping in section 7; the word is always present.
- **FR-5** *(unit)*: `pl-banner` takes `kind` (`info` | `success` | `warning` |
  `error`), `title` and projected body text, plus an optional action
  (label + output event); it uses `role="alert"` for error and `role="status"`
  otherwise, and always shows the kind's icon. An `announce` input (default
  true) drops its own live region when an ancestor already announces, so a
  status change is not read twice.
- **FR-6** *(unit)*: `pl-empty-state` takes `icon`, `title`, `text` and an
  optional action (label + output event, or a router link) rendered as the
  view's one `matButton="filled"`.
- **FR-7** *(unit)*: `pl-skeleton` takes a shape (`text` | `block` | `circle`)
  and size; it is `aria-hidden="true"`, uses `surface-container`, and its shimmer
  stops under `prefers-reduced-motion: reduce`. A loading region that uses
  skeletons sets `aria-busy="true"`.
- **FR-8** *(unit)*: The styles foundation (`src/frontend/src/styles/`)
  implements every colour role in design-system §3, the typography families and
  roles in §4, the spacing, shape and elevation tokens in §5, the motion tokens
  in §6 and the utilities in §12; Material's prebuilt Roboto and grey background
  are gone. A Vitest spec asserts the `--pl-*` token names exist in the styles
  source files.

### 3.2 Non-functional

| ID    | Quality | Requirement (measurable) | Applies to | Verified by |
| ----- | ------- | ------------------------ | ---------- | ----------- |
| NFR-1 | Accessibility | WCAG 2.2 AA in light and dark: token contrasts as in design-system §3; visible 2 px `primary` focus ring with 2 px offset on every focusable element; all navigation, menu and banner actions keyboard-operable; icon-only buttons have `aria-label`; status never colour-only; targets ≥ 24 × 24 px | US-1, US-2, US-3, FR-1–FR-7 | AC-1–AC-7, AC-11, review against design-system §13 |
| NFR-2 | Privacy | The app makes no runtime request to any origin other than its own (fonts, icons, logo bundled); no analytics; the stored theme preference is the only thing written to browser storage | all | review of `index.html`, `angular.json` and styles for external URLs; review of storage use |
| NFR-3 | Performance | Initial JS bundle stays within the Angular CLI default budget (500 kB warning, 1 MB error); destination pages are lazy-loaded; fonts ship only the Latin subset and the weights in design-system §4 (Figtree 400 and 600, Fraunces variable) | US-1 | `npm run build` passes without budget warnings; review |
| NFR-4 | Usability (no theme flash) | With a stored Light or Dark preference, the first painted frame already uses that theme | US-2 | AC-9 |
| NFR-5 | Motion | All transitions use the motion tokens; under `prefers-reduced-motion: reduce` durations are 0 (progress indicators excepted) and the skeleton shimmer stops | US-1, FR-7 | FR-7 spec, review |
| NFR-6 | Compatibility | Current and previous major version of Chrome, Edge, Firefox and Safari (all support `light-dark()`); layouts verified at 360, 600, 840 and 1200 px widths | US-1, US-2 | AC-1–AC-3 (breakpoints mocked), review |
| NFR-7 | Maintainability | No raw colours, font sizes, radii or shadows outside `src/frontend/src/styles/`; no `::ng-deep` or `.mat-mdc-*`/`.mdc-*` selectors; `npm run lint`, `npm test -- --no-watch` and `npm run build` pass with zero warnings | all | lint, review against design-system §13 |

Not applicable:
- Consistency and integrity, scalability and capacity, tenant isolation: no
  backend, API or data change.
- Availability: the shell works without the API; only the System status section
  depends on it, and its failure states are AC-11.
- Observability: no backend logging change; the frontend logs nothing.

## 4. Business rules

| ID   | Rule |
| ---- | ---- |
| BR-1 | The primary destinations are, in this order: Dashboard (`/dashboard`, icon `space_dashboard`), Subscriptions (`/subscriptions`, `autorenew`), History (`/history`, `timeline`), Imports (`/imports`, `upload_file`), Settings (`/settings`, `settings`). |
| BR-2 | Money is displayed as a positive cost and never coloured by its sign; it is formatted only in `pl-money` and never converted to a float. |
| BR-3 | Merchant initials: first letter of the first two words of the trimmed name, upper-cased (locale-aware); one word gives one letter; an empty name gives "?". |
| BR-4 | A category colour is an index 1–8; an index above 8 wraps (`((n - 1) mod 8) + 1`); no index means uncategorized (`--mat-sys-outline`). |
| BR-5 | The theme preference is one of `system`, `light`, `dark`; anything else is treated as `system`. |
| BR-6 | Window classes follow design-system §5: compact < 600 px, medium 600–839 px, expanded 840–1199 px, large ≥ 1200 px. |

## 5. Domain and data

N/A: no entities, database or `docs/domain.md` changes. The only stored value
is the theme preference in browser `localStorage` under the key
`payloop.theme` (BR-5).

## 6. API (intent level)

N/A: no new or changed endpoints. Settings reuses `GET /api/v1/health`
(`getHealth`, `api/paths/health/collection.yaml`) through the generated client.

## 7. UI

### Shell layout

```mermaid
flowchart TD
    W{"Window width (BR-6)"}
    W -->|"< 600"| C["Compact: top app bar (logo, wordmark, theme menu)<br/>+ content + bottom navigation bar"]
    W -->|"600-1199"| M["Medium / expanded: navigation rail<br/>(logo top, theme menu bottom) + content"]
    W -->|">= 1200"| L["Large: permanent navigation drawer<br/>(logo + wordmark top, theme menu bottom) + content"]
```

- Rail and drawer sit on `surface-container`; content on `background`, max
  width 1200 px, centred, page padding `--pl-space-5` (`--pl-space-4` on
  compact). Bottom bar and top bar on `surface-container`.
- The shell fills the viewport (`100dvh`): top bar and bottom bar stay visible
  and the page content scrolls inside `<main>`, including the bottom safe-area
  inset. One shared `<router-outlet>` serves every window class, so crossing a
  breakpoint keeps the routed page alive (no reload, no lost form state).
- Selected destination: `primary-container` indicator, icon fill 1
  (design-system §7), label in `on-surface`.
- The theme menu is an icon button (`aria-label="Theme"`, icon `contrast`) that
  opens a `mat-menu` with three radio items: System, Light, Dark.
- Logo: the mark from design-system §14 at 32 px (light or dark variant by
  theme), wordmark "payloop" in Fraunces 500 next to it in drawer and top bar;
  rail shows the mark only with `aria-label="payloop"`.
- A skip link ("Skip to content") is the first focusable element, visually
  hidden until focused. Content is a `<main>` landmark; navigation is a `<nav>`
  with `aria-label="Main"`.

### Navigation and routes

```mermaid
stateDiagram-v2
    [*] --> dashboard: "/" redirect
    dashboard --> subscriptions
    dashboard --> history
    dashboard --> imports
    dashboard --> settings
    subscriptions --> imports: "Upload statement"
    history --> imports: "Upload statement"
    dashboard --> imports: "Upload statement"
    [*] --> not_found: unknown URL
    not_found --> dashboard: "Go to dashboard"
```

Every destination is reachable from every other through the navigation (edges
omitted for readability).

### Placeholder pages

Page title in `headline-medium` (Fraunces), then the empty state:

| Page          | Empty-state icon | Title                       | Text                                                                  | Action             |
| ------------- | ---------------- | --------------------------- | --------------------------------------------------------------------- | ------------------ |
| Dashboard     | `space_dashboard`| Your overview will be here  | Upload a bank statement and payloop will show what you pay each month. | Upload statement   |
| Subscriptions | `autorenew`      | No subscriptions yet        | Upload a bank statement and payloop will find the payments that come round every month. | Upload statement |
| History       | `timeline`       | No history yet              | Once payloop finds recurring payments, you'll see when each one started and ended. | Upload statement |
| Imports       | `upload_file`    | Statement upload is coming  | Soon you'll upload bank statements here.                              | none               |
| Not found     | `explore_off`    | We couldn't find that page  | The link may be old or mistyped.                                      | Go to dashboard    |

Settings: page title "Settings", then a "System status" section (`headline-small`)
with the AC-11 states; ok shows `check_circle` + "payloop is working".

### Component details

`pl-status-chip` mapping (container + icon colour; text `on-surface`):

| Status          | Icon          | Word          | Background                  | Icon colour          |
| --------------- | ------------- | ------------- | --------------------------- | -------------------- |
| `active`        | `check_circle`| Active        | `--pl-success-container`    | `--pl-success`       |
| `ended`         | `history`     | Ended         | `--mat-sys-surface-container` | `on-surface-variant` (text too) |
| `price-changed` | `swap_vert`   | Price changed | `--pl-info-container`       | `--pl-info`          |
| `needs-review`  | `warning`     | Needs review  | `--pl-warning-container`    | `--pl-warning`       |

`pl-banner` icons: info `info`, success `check_circle`, warning `warning`, error
`error`; layout and colours as in the design-system reference.

New token (added to design-system §5 with this spec): `--pl-shimmer`, the
skeleton highlight, `light-dark(rgb(255 255 255 / 35%), rgb(255 255 255 / 6%))`.

### States

The shell itself has no loading or error state (static, no data). Placeholder
pages are their empty state. Settings > System status has loading, ok, degraded
and error (AC-11).

## 8. Decisions

- One feature for foundation + shell + seven primitives, because the shell is the
  first consumer of the tokens and the primitives, and splitting would leave
  untestable pieces; the other `pl-*` components wait for their first feature.
- Health check moves into Settings > System status, because a dedicated home
  route would compete with the Dashboard; it keeps project-scaffold's states.
- Theme preference lives in `localStorage` and is applied by a small inline
  script in `index.html` before Angular boots, because a user model does not
  exist yet and applying it after bootstrap causes a theme flash (NFR-4).
- Window classes are detected with the CDK `BreakpointObserver` using BR-6
  widths, because it is already a dependency (Angular CDK) and is testable with
  a stub.
- Large screens use a permanent (not modal) drawer, because there is room for it
  and labels then never need a hover.
- All acceptance criteria are unit-level (Vitest), because no Playwright project
  or a11y checker exists yet; e2e coverage of the shell is added when the e2e
  project is set up.
- `/` redirects to `/dashboard` instead of rendering the Dashboard on `/`, so
  each destination has one canonical URL for the selected state.
- `pl-money` period suffixes are "/mo" and "/yr", because all UI copy is English
  and there is no i18n yet.
- When this feature is done, project-scaffold §7 points here for the health UI,
  because the screen now lives in Settings.

## Open questions

None.
