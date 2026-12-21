# Purchase Module — Implementation Plan (`DESIGN_Purchase_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `purchase` (`Suppliers, requisitions, purchase orders and receipts`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/purchase` with a Dashboard-aligned **Procurement & Supplier Management** workspace covering the procure-to-receipt cycle:
- **Suppliers**: Vendor directory with GSTIN, lead times, and rating.
- **Requisitions**: Internal purchase requests that convert to Purchase Orders.
- **Purchase Orders (POs)**: PO lifecycle (`Draft` → `Approved` → `Ordered` → `Received` / `Cancelled`) and Goods Receipt Note (GRN) generation.
- **Receipts (GRN)**: Record incoming stock against open POs.

All state persists in `localStorage` (`northstar-erp-purchase-v1`) with `Reset demo` and CSV export (`Export POs`).

---

## 2. File Structure
- `src/app/models/purchase.models.ts` — `Supplier`, `PurchaseRequisition`, `PurchaseOrder`, `GoodsReceipt`
- `src/app/data/purchase-mock-data.ts` — Seed data (including `Shree Components Pvt Ltd` from `INITIAL_TRANSACTIONS`)
- `src/app/data/mock-data.ts` — Update `purchase` status `'Planned'` → `'Prototype'`
- `src/app/services/purchase-data.service.ts` — Signal store, KPIs, `convertRequisitionToPo`, `receiveGoods`, `resetDemoData`
- `src/app/pages/purchase/purchase-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/purchase` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/purchase`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — PROCUREMENT`, Title `Purchase & Suppliers`, Actions: `↧ Export POs` + `＋ New PO`.
2. **`.filter-row`**: `.period-select` (`This month` / `This quarter` / `This year`) + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Total PO Spend** (`mint`, `spark-a`)
   - **Pending Approvals** (`amber`, `spark-b`)
   - **Open Requisitions** (`blue`, `spark-c`)
   - **Active Suppliers** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Procurement spend overview** (SVG area/line chart vs. budget)
   - Right: **PO status breakdown** (dynamic `.donut` + `.breakdown-list`: Approved, Ordered, Received, Draft)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Purchase workspace** with segmented tabs (`Purchase Orders` | `Requisitions` | `Suppliers` | `Receipts`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (POs awaiting approval, overdue deliveries, recent GRNs) + `Record receipt →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `purchase-page-component` lazy chunk.
- Browser check at `http://localhost:4200/purchase` for requisition→PO conversion, GRN receipt, CSV export, and `localStorage` persistence.
