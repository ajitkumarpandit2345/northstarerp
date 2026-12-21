# Manufacturing Module — Implementation Plan (`DESIGN_Manufacturing_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `manufacturing` (`BOM, production planning and quality checks`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/manufacturing` with a Dashboard-aligned **Manufacturing & Shop Floor** workspace covering:
- **Work Orders**: Production batches (`Planned` → `In Progress` → `QC Pending` → `Completed`).
- **Bill of Materials (BOM)**: Finished goods, component counts, standard unit cost, and active revision.
- **Quality Checks (QC)**: Batch inspection results (`Pass` / `Hold` / `Pending`) with pass rate tracking.

All state persists in `localStorage` (`northstar-erp-manufacturing-v1`) with `Reset demo` and CSV export (`Export production`).

---

## 2. File Structure
- `src/app/models/manufacturing.models.ts` — `BillOfMaterial`, `WorkOrder`, `QualityCheck`
- `src/app/data/manufacturing-mock-data.ts` — Seed BOMs, work orders, and QC logs
- `src/app/data/mock-data.ts` — Update `manufacturing` status `'Planned'` → `'Prototype'`
- `src/app/services/manufacturing-data.service.ts` — Signal store, output/QC KPIs, `advanceWorkOrder`, `recordQcResult`
- `src/app/pages/manufacturing/manufacturing-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/manufacturing` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/manufacturing`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — PRODUCTION & QC`, Title `Manufacturing`, Actions: `↧ Export production` + `＋ New work order`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Units Produced** (`mint`, `spark-a`)
   - **QC Pending Batches** (`amber`, `spark-b`)
   - **Active Work Orders** (`blue`, `spark-c`)
   - **First-Pass Yield** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Production output overview** (SVG area/line chart vs. target)
   - Right: **Work order status** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Shop floor workspace** with segmented tabs (`Work Orders` | `BOMs` | `Quality Checks`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (QC holds, material shortages, scheduled runs) + `Log QC check →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `manufacturing-page-component` lazy chunk.
- Browser check at `http://localhost:4200/manufacturing` for work order progression, QC logging, and `localStorage` persistence.
