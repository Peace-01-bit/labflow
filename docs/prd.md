# LabFlow — Product Requirements Document (PRD)

**Product name:** LabFlow
**Tagline:** Laboratory Operations Intelligence
**Version:** 1.0
**Status:** Approved for development

---

## 1. Overview

LabFlow is a web-based laboratory operations and analytics dashboard for a hospital or diagnostic laboratory. It collects daily laboratory operational data, organizes it, and converts it into actionable intelligence for laboratory managers.

LabFlow answers operational questions at a glance:

- How many samples are we handling?
- How fast are we completing them (turnaround time)?
- How many samples are rejected, and why?
- Are our reagents running low or expiring?

---

## 2. Goals

- Provide a single, modern dashboard summarizing daily laboratory activity.
- Let staff record operational data through simple input screens.
- Automatically compute key performance indicators (KPIs) and charts from entered data.
- Surface issues that require attention (e.g., low reagent stock) through an Alerts section.

---

## 3. Non-Goals (out of scope for v1)

- Patient medical records, results, or diagnostics.
- Role-based access control / permissions per rank.
- Integration with laboratory analyzers or LIS systems.
- Multi-facility or multi-tenant support.
- Billing or financial reporting.

---

## 4. Design Language

- **Primary color:** Sky blue (`sky-500`/`sky-600`, e.g., `#0ea5e9`).
- **Accent / alert color:** Red (`red-500`, e.g., `#ef4444`).
- **Style:** Modern, clean dashboard with a sidebar navigation, rounded cards, soft shadows, and clear visual hierarchy.
- Low-stock and rejected items are rendered in red; normal/healthy items use sky blue or green.

---

## 5. Application Structure

### 5.1 Navigation (Sidebar Links)

| Link | Route |
|---|---|
| Dashboard | `/` |
| Sample Management | `/samples` |
| Turnaround Time | `/tat` |
| Sample Rejection | `/rejections` |
| Inventory Management | `/inventory` |

### 5.2 Authentication Pages

| Page | Route |
|---|---|
| Login | `/login` |
| Register | `/register` |

All input pages feed data that is immediately reflected on the Dashboard. The application is **gated**: users must log in (or register) before accessing any dashboard or management page.

---

## 6. Features

### 6.1 Dashboard (`/`)

Header reads: **LabFlow — Laboratory Operations Intelligence**.

#### 6.1.1 KPI Cards (five)

1. **Samples Received** — total number of samples recorded.
2. **Tests Completed** — number of samples with status `Completed`.
3. **Rejected Samples** — number of samples with status `Rejected`.
4. **Sample Processing** — number of samples with status `Processing`.
5. **Average TAT** — average turnaround time across completed samples (Completion time − Receipt time), displayed as `Xh Ym`.

#### 6.1.2 Charts

- **Sample Volume** — bar chart of sample volumes for each day of the week (Monday–Sunday), based on sample receipt time.
- **Tests by Department** — visualization of the rate/share of tests done in **Chemistry**, **Hematology**, **Histopathology**, and **Microbiology** (donut chart with legend and percentages).

#### 6.1.3 Alerts

A section listing areas that require attention:

- **Low stock reagents** (quantity < minimum stock) — red.
- **Reagents expiring soon** (within 30 days) — amber.
- **Top rejection reason** / elevated rejection rate — red.

---

### 6.2 Sample Management (`/samples`)

- Table with columns: **Sample ID**, **Test**, **Department**, **Received time**, **Status**.
- Status values: `Completed`, `Processing`, `Rejected` (rendered as colored badges).
- **Add Sample** button opens a form/modal where new sample data is entered:
  - Sample ID, Test, Department, Received time, Status.
  - Optional rejection reason when status is `Rejected`.
- **Save Sample** persists the record; the new sample is immediately reflected on the dashboard KPIs and charts.
- Support for updating a sample's status inline.

---

### 6.3 Turnaround Time (`/tat`)

- Records the sample **received time** and **completion time**.
- Computes **TAT = Completion time − Receipt time** per completed sample.
- **Average TAT** is calculated over all completed samples.
- View: table of completed samples showing Sample ID, Test, Department, Received time, Completed time, and computed TAT.
- Action: mark a `Processing` sample as `Completed` (completion time recorded, default = now) so its TAT is added to the average.

---

### 6.4 Sample Rejection (`/rejections`)

- Table with columns: **Sample ID**, **Test**, **Reason for Rejection**.
- Analysis: **rejection rate per reason** — count and percentage share of each rejection reason (bar chart).
- Overall rejection rate (rejected / total samples) shown as context.

---

### 6.5 Inventory Management (`/inventory`)

- Table with columns: **Reagent**, **Brand**, **Quantity**, **Minimum stock**, **Expiry date**, **Status**.
- Rule: if **quantity < minimum stock** → status is **Low Stock**, rendered in **red**.
- Expiry logic: expiry within 30 days → **Near Expiry** (amber); otherwise **In Stock** (green/sky).
- **Add Reagent** action to register a new reagent (Reagent, Brand, Quantity, Minimum stock, Expiry date).
- Delete reagent action.

---

### 6.6 Authentication (Register & Login)

Access to LabFlow is protected. Users must authenticate before viewing the Dashboard or any management page.

#### 6.6.1 Register (`/register`)

- Form inputs: **Name**, **Rank**, **Email**, **Password**.
- Rank is a free-text field (e.g., Lab Manager, Senior Technologist, Phlebotomist).
- Creates a new account, hashes the password, starts a session automatically, and redirects to the Dashboard.
- Email must be unique; duplicate emails are rejected with an inline error.

#### 6.6.2 Login (`/login`)

- Form inputs: **Email**, **Password**.
- Verifies credentials against the stored password hash; on success, starts a session and redirects to the Dashboard.
- Invalid credentials show an inline error.

#### 6.6.3 Logout

- Available from the sidebar; clears the session cookie and redirects to the Login page.
- The sidebar header displays the signed-in user's name and rank.

#### 6.6.4 Session & Security

- Sessions are stored in a signed, HTTP-only cookie (HMAC-signed with a server secret).
- Passwords are hashed with Node's built-in `crypto.scrypt` (salted, timing-safe comparison) — no plaintext storage.
- Unauthenticated visits to protected routes are redirected to `/login` (Next.js `proxy.ts`).

---

## 7. Data Model

### 7.1 `samples`

| Field | Type | Notes |
|---|---|---|
| `id` | integer | Primary key, auto-increment |
| `sampleId` | text | Unique human-readable sample identifier (e.g., `S-1001`) |
| `test` | text | Test name (e.g., Lipid Panel, CBC, Culture) |
| `department` | text | `Chemistry` \| `Hematology` \| `Histopathology` \| `Microbiology` |
| `receivedAt` | ISO datetime | Sample receipt time |
| `completedAt` | ISO datetime \| null | Completion time (set when status is `Completed`) |
| `status` | text | `Completed` \| `Processing` \| `Rejected` |
| `rejectionReason` | text \| null | Required reason when status is `Rejected` |

### 7.2 `reagents`

| Field | Type | Notes |
|---|---|---|
| `id` | integer | Primary key, auto-increment |
| `reagent` | text | Reagent name |
| `brand` | text | Brand/manufacturer |
| `quantity` | number | Current stock level |
| `minStock` | number | Minimum required stock level |
| `expiryDate` | date | Expiry date (ISO) |

### 7.3 `users`

| Field | Type | Notes |
|---|---|---|
| `id` | integer | Primary key, auto-increment |
| `name` | text | Full name |
| `rank` | text | Job rank / role (free-text) |
| `email` | text | Login email (unique) |
| `passwordHash` | text | `scrypt` password hash (salt embedded, hex) |
| `createdAt` | ISO datetime | Account creation time |

---

## 8. Derived Analytics

| Metric | Formula |
|---|---|
| Samples Received | `COUNT(samples)` |
| Tests Completed | `COUNT(status = 'Completed')` |
| Rejected Samples | `COUNT(status = 'Rejected')` |
| Sample Processing | `COUNT(status = 'Processing')` |
| Average TAT | `AVG(completedAt - receivedAt)` over completed samples |
| Sample Volume (day) | `COUNT(samples)` grouped by weekday of `receivedAt` |
| Tests by Department | `COUNT(status = 'Completed')` grouped by department |
| Rejection rate per reason | `COUNT(reason)` grouped by `rejectionReason` |
| Overall rejection rate | `COUNT(status = 'Rejected') / COUNT(samples)` |
| Reagent status | `Low Stock` if `quantity < minStock`; `Near Expiry` if expiry ≤ 30 days; else `In Stock` |

---

## 9. Persistence & Architecture

- **Backend + database** (server-side persistence shared across browsers).
- SQLite database via Node's built-in `node:sqlite` module — no external database dependency.
- Pages render on the server by reading the database directly; mutations go through Route Handlers (`/api/samples`, `/api/reagents`) and Server Actions (auth); the UI refreshes after every mutation.
- Charts are hand-built SVG/CSS components (no chart library).
- **Authentication**: signed HTTP-only session cookie; passwords hashed with `crypto.scrypt`; route protection via `proxy.ts`; auth mutations implemented as Server Actions (`app/actions/auth.ts`).
- **Seed data**: on first run, the database is seeded with realistic demo samples (~20 across all departments and statuses, dates spanning the current week), reagents (~8, including some below minimum stock and some near expiry), and one demo user — `admin@labflow.local` / `admin123` — so the app is usable immediately.

---

## 10. Acceptance Criteria

- [ ] Dashboard shows all five KPI cards with live counts from the database.
- [ ] Sample Volume chart renders Monday–Sunday volumes.
- [ ] Tests by Department chart shows Chemistry, Hematology, Histopathology, Microbiology.
- [ ] Alerts panel lists low-stock reagents in red and near-expiry reagents in amber.
- [ ] Adding a sample from `/samples` updates the dashboard KPIs and charts immediately.
- [ ] Completing a sample from `/tat` computes its TAT and updates the Average TAT.
- [ ] Rejections page lists rejected samples with reasons and shows rejection rate per reason.
- [ ] Inventory page shows red **Low Stock** for reagents where `quantity < minStock`.
- [ ] **Register** creates an account (name, rank, email, password), starts a session, and lands on the Dashboard.
- [ ] **Login** with valid credentials starts a session and lands on the Dashboard; invalid credentials show an error.
- [ ] Unauthenticated visits to any protected page redirect to `/login`.
- [ ] **Logout** clears the session and returns to the Login page; the sidebar shows the signed-in user's name and rank.
- [ ] Passwords are stored hashed (scrypt) — never plaintext.
- [ ] App builds cleanly (`npm run build`) and lints cleanly (`npm run lint`).

---

## 11. Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** React 19, Tailwind CSS v4
- **Language:** TypeScript
- **Database:** SQLite via `node:sqlite` (Node 24 built-in)
- **Charts:** Custom SVG/CSS (no dependencies)
- **Icons:** Inline SVG icons