# LabFlow — Execution Plan

Step-by-step implementation plan. Steps 1–9 are implemented; step 10 is partially verified (see notes); step 11 remains.

---

## Step 1 — Project setup & dependencies

- [x] Keep the existing Next.js 16 + Tailwind v4 + React 19 scaffold as-is (`package.json`, `tsconfig.json`, `eslint.config.mjs`).
- [x] Bump `@types/node` from `^20` to `^24` so TypeScript recognizes the built-in `node:sqlite` module types.
- [x] Verify `node:sqlite` (`DatabaseSync`) works in the local Node runtime.
- [x] Add `data/` (SQLite file location) to `.gitignore`.
- [x] Create `.env.local` with an `AUTH_SECRET` for signing session cookies (dev value for local use).

**Files:** `package.json`, `.gitignore`, `.env.local`

---

## Step 2 — Theme, layout, and shared UI

- [x] Update `app/globals.css` with the LabFlow theme (sky-blue primary, red accent, light background).
- [x] Update `app/layout.tsx` (metadata `LabFlow | Laboratory Operations Intelligence`, Geist fonts).
- [x] Build the shell components:
  - `components/shell/app-shell.tsx` — sidebar + main content; sidebar shows signed-in user (name + rank) and Logout button. Used by the protected `(app)` layout.
  - `components/shell/nav-links.tsx` — client component highlighting the active route.
- [x] Build reusable UI primitives:
  - `components/ui/card.tsx`, `badge.tsx`, `button.tsx`, `modal.tsx`, `stat-card.tsx`, `field.tsx` (`Label`/`Input`/`Select`).
  - `components/icons.tsx` — inline SVG icons.

**Files:** `app/globals.css`, `app/layout.tsx`, `components/shell/*`, `components/ui/*`, `components/icons.tsx`

---

## Step 3 — Data layer (SQLite + analytics)

- [x] `lib/types.ts` — types `Sample`, `SampleStatus`, `Department`, `Reagent`, `User`, `SafeUser`, analytics shapes.
- [x] `lib/db.ts` — server-only database module:
  - Opens `data/labflow.db` with `node:sqlite` `DatabaseSync` (WAL + busy timeout).
  - Creates `samples`, `reagents`, `users` tables.
  - Idempotent seed: 22 samples (all 4 departments, all 3 statuses, spread across the current week), 10 reagents (low-stock and near-expiry included), 1 demo user `admin@labflow.local` / `admin123` (scrypt hash).
  - Query helpers: `getSamples`, `getReagents`, `getUserByEmail`, `getUserById`, `createUser`, `createSample`, `updateSample`, `deleteSample`, `createReagent`, `updateReagent`, `deleteReagent`.
- [x] `lib/analytics.ts` — pure analytics: KPI counts, avg TAT, weekday volume, department shares, rejection reasons + rate, alerts (low stock / near expiry / top reason), `reagentStatus()`.
- [x] `lib/format.ts` — TAT `Xh Ym`, date/time, weekday names, percent.

**Files:** `lib/types.ts`, `lib/db.ts`, `lib/analytics.ts`, `lib/format.ts`, `lib/password.ts`, `data/`

---

## Step 4 — Authentication (Register & Login)

- [x] `lib/password.ts` — scrypt hashing with random salt + timing-safe verify.
- [x] `lib/auth.ts` — HMAC-signed session cookie (`labflow_session`, 7-day TTL) helpers, `getCurrentUser()`, `createSession`, `destroySession`.
- [x] `app/actions/auth.ts` — Server Actions `register`, `login`, `logout` (validation, email uniqueness, redirect to `/`).
- [x] `app/register/page.tsx` + `components/auth/register-form.tsx` — Name, Rank (free-text), Email, Password using `useActionState`.
- [x] `app/login/page.tsx` + `components/auth/login-form.tsx` — Email + Password; links between Login/Register.
- [x] `components/auth/auth-page.tsx` — shared centered card layout (LabFlow branding).
- [x] `proxy.ts` (Next 16 convention) — redirects unauthenticated requests to `/login`; redirects signed-in users away from `/login` and `/register` to `/`.
- [x] Protected shell: `app/(app)/layout.tsx` fetches the session user and wraps pages in `AppShell` (redirect to `/login` if missing).

**Files:** `lib/password.ts`, `lib/auth.ts`, `app/actions/auth.ts`, `app/login/*`, `app/register/*`, `app/(app)/layout.tsx`, `proxy.ts`, `components/auth/*`

---

## Step 5 — API route handlers (CRUD)

- [x] `app/api/samples/route.ts` — `GET` (list), `POST` (create; validates department/status, requires rejection reason when Rejected, sets `completedAt` when Completed, 409 on duplicate sample ID).
- [x] `app/api/samples/[id]/route.ts` — `PATCH` (status update; sets `completedAt` when status → Completed, requires reason when → Rejected), `DELETE`.
- [x] `app/api/reagents/route.ts` — `GET` (list), `POST` (create).
- [x] `app/api/reagents/[id]/route.ts` — `PATCH` (restock/quantity, fields), `DELETE`.
- [x] All handlers return JSON with appropriate status codes.

**Files:** `app/api/samples/route.ts`, `app/api/samples/[id]/route.ts`, `app/api/reagents/route.ts`, `app/api/reagents/[id]/route.ts`

---

## Step 6 — Dashboard page (`/`)

- [x] `app/(app)/page.tsx` — server component reading samples + reagents and computing analytics.
- [x] Five KPI cards via `components/ui/stat-card.tsx`: Samples Received, Completed Tests, In Progress, Rejected Samples, Avg Turnaround.
- [x] `components/dashboard/sample-volume-chart.tsx` — custom SVG bar chart of sample volume per weekday (Mon–Sun), sky-blue bars.
- [x] `components/dashboard/department-donut.tsx` — custom SVG donut chart + legend of completed tests by department with percentages.
- [x] `components/dashboard/alerts-panel.tsx` — low-stock (red), near-expiry (amber), top rejection reason (red) alerts.

**Files:** `app/(app)/page.tsx`, `components/dashboard/*`, `components/dashboard/chart-colors.ts`

---

## Step 7 — Sample Management (`/samples`)

- [x] `app/samples/page.tsx` — server component passing samples.
- [x] `components/samples/samples-table.tsx` — client table (Sample ID, Test, Department, Received, inline Status select, Delete) + Add Sample button.
- [x] `components/samples/add-sample-form.tsx` — modal form (Sample ID, Test, Department, Received datetime, Status, conditional Rejection reason) → `POST /api/samples` → `router.refresh()`.
- [x] Inline status change → `PATCH /api/samples/[id]`; delete → `DELETE /api/samples/[id]`.

**Files:** `app/samples/page.tsx`, `components/samples/*`

---

## Step 8 — Turnaround Time (`/tat`)

- [x] `app/tat/page.tsx` — server component.
- [x] `components/tat/tat-summary.tsx` — average TAT, completed count, in-progress count banners.
- [x] `components/tat/tat-table.tsx` — client table of completed tests (Received, Completed, TAT as `Xh Ym`); "Mark completed" action for Processing samples → `PATCH /api/samples/[id]` → refresh.

**Files:** `app/tat/page.tsx`, `components/tat/*`

---

## Step 9 — Sample Rejection & Inventory Management

- [x] `app/rejections/page.tsx` — overall rejection rate banner, top reason.
- [x] `components/charts/rejection-chart.tsx` — custom SVG bar chart of rejections per reason.
- [x] `components/rejections/rejections-table.tsx` — client table (Sample ID, Test, Department, Received, Reason) with delete.
- [x] `app/inventory/page.tsx` — server component passing reagents.
- [x] `components/inventory/inventory-table.tsx` — client table (Reagent, Brand, Quantity, Min stock, Expiry, Status badge, Restock, Delete) + Add Reagent button.
- [x] `components/inventory/add-reagent-form.tsx` — modal form → `POST /api/reagents` → refresh.
- [x] Status logic: **Low Stock** (red) `quantity < minStock`; **Near Expiry** (amber) expiry ≤ 30 days; **In Stock** (green).

**Files:** `app/rejections/page.tsx`, `components/rejections/*`, `components/charts/rejection-chart.tsx`, `app/inventory/page.tsx`, `components/inventory/*`

---

## Step 10 — Verification

- [x] `npm run lint` — clean.
- [x] `npx tsc --noEmit` — clean.
- [x] `npm run build` — production build succeeds; all app routes dynamic, proxy registered.
- [x] `npm run dev` spot-check (via HTTP):
  - Unauthenticated `/` → 307 redirect to `/login`. ✅
  - `/login` renders (200). ✅
  - Seed demo user `admin@labflow.local` / `admin123` hash verifies against the stored scrypt hash. ✅
  - Valid session cookie → dashboard renders with all KPIs, charts, alerts, and sidebar user. ✅
  - `/samples`, `/tat`, `/rejections`, `/inventory` render with a session. ✅
  - Logged-in user visiting `/login` → redirected to `/`. ✅
  - CRUD APIs: create sample → patch to Completed (auto `completedAt`) → delete; create reagent → restock (PATCH) → delete. ✅
  - Register action: not exercised through a real browser (no browser available); code paths (scrypt hash, email-uniqueness, `createUser`, `createSession`, redirect) are the same verified primitives. Recommend a quick manual browser check of Register before sign-off.

---

## Step 11 — Documentation

- [x] `docs/prd.md` — product requirements (features, data model, analytics formulas, acceptance criteria).
- [x] `docs/steps.md` — this execution plan.
- [ ] Add a short `README.md` (run instructions) if one does not exist.

---

## File Map (actual)

```
LabFlow/
├── app/
│   ├── layout.tsx                       # root: fonts + theme, metadata
│   ├── globals.css
│   ├── (app)/                           # auth-gated route group (sidebar shell)
│   │   ├── layout.tsx                   # getCurrentUser → AppShell / redirect to /login
│   │   └── page.tsx                     # Dashboard
│   ├── login/page.tsx                   # Login (outside shell)
│   ├── register/page.tsx                # Register (outside shell)
│   ├── samples/page.tsx                 # Sample Management
│   ├── tat/page.tsx                     # Turnaround Time
│   ├── rejections/page.tsx              # Sample Rejection
│   ├── inventory/page.tsx               # Inventory Management
│   ├── actions/auth.ts                  # register / login / logout Server Actions
│   └── api/
│       ├── samples/route.ts
│       ├── samples/[id]/route.ts
│       ├── reagents/route.ts
│       └── reagents/[id]/route.ts
├── components/
│   ├── shell/{app-shell.tsx, nav-links.tsx}
│   ├── auth/{auth-page.tsx, login-form.tsx, register-form.tsx}
│   ├── ui/{card.tsx, badge.tsx, button.tsx, modal.tsx, stat-card.tsx, field.tsx}
│   ├── icons.tsx
│   ├── dashboard/{alerts-panel.tsx, sample-volume-chart.tsx, department-donut.tsx, chart-colors.ts}
│   ├── charts/rejection-chart.tsx
│   ├── samples/{samples-table.tsx, add-sample-form.tsx}
│   ├── tat/{tat-summary.tsx, tat-table.tsx}
│   ├── rejections/rejections-table.tsx
│   └── inventory/{inventory-table.tsx, add-reagent-form.tsx}
├── lib/{db.ts, auth.ts, password.ts, types.ts, analytics.ts, format.ts}
├── proxy.ts                             # route protection (redirect to /login)
├── .env.local                           # AUTH_SECRET (gitignored)
├── data/labflow.db                      # created at runtime (gitignored)
└── docs/{prd.md, steps.md}
```