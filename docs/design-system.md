# LabFlow Design System

A small, token-driven design system built on Tailwind CSS v4 `@theme`.

## Design tokens

Defined once in `app/globals.css` under `@theme`. All components reference
these tokens — never hardcode Tailwind palette colors (e.g. `slate-500`,
`sky-600`) or raw hex values in components.

### Brand — sky

| Token               | Hex     | Usage                           |
| ------------------- | ------- | ------------------------------- |
| `--color-primary`     | `#0284c7` | Buttons, active nav, links    |
| `--color-primary-hover`| `#0369a1` | Hover state                  |
| `--color-primary-active`| `#075985` | Active/pressed state       |
| `--color-primary-soft` | `#e0f2fe` | Badges, tints               |
| `--color-primary-faint`| `#f0f9ff` | Subtle fills                |

### Status — red / amber / emerald

| Token                 | Usage                                |
| --------------------- | ------------------------------------ |
| `danger` / `-hover` / `-active` | Destructive buttons, rejection UI |
| `danger-soft` / `danger-faint`  | Badge tone, alert surfaces      |
| `warning` / `warning-soft` / `warning-faint` | Near-expiry, in-progress |
| `success` / `success-soft` / `success-faint` | In-stock, completed       |

### Neutrals & surfaces

| Token             | Usage                          |
| ----------------- | ------------------------------ |
| `surface`         | Cards, inputs                  |
| `surface-muted`   | Hover fills, alternate rows    |
| `border` / `border-strong` | Table and control borders |
| `text`            | Primary text                   |
| `muted`           | Secondary text, labels         |
| `subtle`          | Tertiary text, placeholders    |

### Sidebar

`sidebar`, `sidebar-deep`, `sidebar-text` — used by `app-shell` and `nav-links`.

### Radii & shadows

`--radius-card` (1rem) for cards, `--radius-control` (0.5rem) for buttons,
inputs, table cells. `--shadow-card` for card elevation.

## Chart colors

Shared SVG palette in `components/charts/colors.ts`:

- `DEPT_COLORS` / `deptColor()` — department colors (Chemistry, Hematology,
  Histopathology, Microbiology, fallback).
- `CHART` — grid, axis, label, value, track, and bar colors for the
  custom SVG charts (`sample-volume-chart`, `rejection-chart`,
  `department-donut`).

## UI primitives

`components/ui/*`:

| Component      | Purpose                                             |
| -------------- | --------------------------------------------------- |
| `button`       | Variants: `primary`, `secondary`, `danger`, `ghost`; sizes `sm`, `md` |
| `card`         | Rounded surface with optional `title`/`subtitle`/`action` |
| `badge`        | Pill label; tones `sky`, `green`, `amber`, `red`, `slate` |
| `field`        | `Label`, `Input`, `Select`                          |
| `stat-card`    | KPI tile with icon accent (`sky`, `red`, `amber`, `green`) |
| `modal`        | Focused dialog used by add-forms                    |
| `page-header`  | Standard `h1` + description + action row            |
| `table`        | `Table`, `THead`, `Th`, `TRow`, `Td`, `TableEmpty`  |
| `form-alert`   | Inline validation error message (`role="alert"`)    |

## Layout conventions

- All app pages render inside `app/(app)/layout.tsx`, which provides the
  sidebar shell. Public auth pages (`/login`, `/register`) are intentionally
  sidebar-free but use the same tokens.
- Every data page uses `PageHeader` at the top, `StatCard`s for KPIs, and
  `Card` + `Table` for data.
- Forms report errors through `FormAlert`; destructive actions use the
  `danger` variant of `Button`.

## Rules

1. New UI must be built from these primitives and tokens.
2. Add tokens to `@theme` in `app/globals.css`, never inline colors.
3. Keep charts on `components/charts/colors.ts`.
4. Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` after changes.