# HR & Payroll Module — Implementation Plan (`DESIGN_HRAPayroll_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `hr-payroll` (`Employees, attendance, leave and payroll`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/hr-payroll` with a Dashboard-aligned **HR & Payroll** workspace covering:
- **Employee Directory**: Staff profiles, department, designation, CTC, and status (`Active` / `On Leave` / `Notice`).
- **Attendance & Leave**: Leave requests (`Pending` / `Approved` / `Rejected`) with one-click approval.
- **Payroll Runs**: Monthly payroll summary (Gross, Deductions/PF/TDS, Net Pay) with `Run payroll` action.

All state persists in `localStorage` (`northstar-erp-hr-v1`) with `Reset demo` and CSV export (`Export payroll`).

---

## 2. File Structure
- `src/app/models/hr.models.ts` — `Employee`, `LeaveRequest`, `PayrollRecord`
- `src/app/data/hr-mock-data.ts` — Seed employees, leave requests, and December 2026 payroll
- `src/app/data/mock-data.ts` — Update `hr-payroll` status `'Planned'` → `'Prototype'`
- `src/app/services/hr-data.service.ts` — Signal store, headcount/payroll KPIs, `approveLeave`, `processPayroll`
- `src/app/pages/hr-payroll/hr-payroll-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/hr-payroll` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/hr-payroll`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — PEOPLE & PAYROLL`, Title `HR & Payroll`, Actions: `↧ Export payroll` + `＋ Add employee`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Total Headcount** (`mint`, `spark-a`)
   - **Pending Leave Requests** (`amber`, `spark-b`)
   - **Monthly Net Payroll** (`blue`, `spark-c`)
   - **Attendance Rate** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Payroll cost trend** (SVG area/line chart vs. budget)
   - Right: **Headcount by department** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **HR workspace** with segmented tabs (`Employees` | `Leave Requests` | `Payroll`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (leave approvals, pending payroll run, onboarding) + `Apply leave →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `hr-payroll-page-component` lazy chunk.
- Browser check at `http://localhost:4200/hr-payroll` for leave approval, payroll processing, and `localStorage` persistence.
