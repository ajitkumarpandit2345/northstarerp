# Analytics Module — Implementation Plan (`DESIGN_Analytics_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `analytics` (`Management reports, trends and business intelligence`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/analytics` with a Dashboard-aligned **Business Intelligence & Reporting** workspace covering:
- **Saved Reports**: Executive P&L, GST Summary, Inventory Turnover, Top Customers, and Salesperson Leaderboard (`Ready` / `Scheduled`).
- **Custom Report Builder**: Generate or export filtered cross-module snapshots.

All state persists in `localStorage` (`northstar-erp-analytics-v1`) with `Reset demo` and CSV export (`Export report`).

---

## 2. File Structure
- `src/app/models/analytics.models.ts` — `SavedReport`, `DepartmentMetric`
- `src/app/data/analytics-mock-data.ts` — Seed executive reports and department KPIs
- `src/app/data/mock-data.ts` — Update `analytics` status `'Planned'` → `'Prototype'`
- `src/app/services/analytics-data.service.ts` — Signal store, `generateReport`, `toggleSchedule`
- `src/app/pages/analytics/analytics-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/analytics` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/analytics`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — BUSINESS INTELLIGENCE`, Title `Analytics & Reports`, Actions: `↧ Export report` + `＋ New report`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Gross Margin** (`mint`, `spark-a`)
   - **Avg. Order Value** (`amber`, `spark-b`)
   - **Inventory Turnover** (`blue`, `spark-c`)
   - **Generated Reports** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Revenue vs. margin trend** (SVG area/line chart)
   - Right: **Revenue by region** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Reports workspace** with segmented tabs (`Saved Reports` | `Department KPIs`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (scheduled exports, variance alerts) + `Run report →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `analytics-page-component` lazy chunk.
- Browser check at `http://localhost:4200/analytics` for report generation, CSV export, and `localStorage` persistence.
