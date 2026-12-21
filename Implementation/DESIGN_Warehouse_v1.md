# Warehouse Module — Implementation Plan (`DESIGN_Warehouse_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `warehouse` (`Locations, bins, picking, packing and transfers`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/warehouse` with a Dashboard-aligned **Warehouse Operations** workspace covering:
- **Locations & Bins**: Multi-warehouse capacity, bin utilization, and zone status (`Mumbai Hub`, `Pune Plant`, `Bengaluru DC`, `Ahmedabad Depot`).
- **Pick & Pack Tasks**: Fulfillment queue (`Pending` → `Picking` → `Packed` → `Dispatched`).
- **Inter-Warehouse Transfers**: Stock transfer orders between hubs (`Requested` → `In Transit` → `Completed`).

All state persists in `localStorage` (`northstar-erp-warehouse-v1`) with `Reset demo` and CSV export (`Export tasks`).

---

## 2. File Structure
- `src/app/models/warehouse.models.ts` — `WarehouseLocation`, `PickPackTask`, `StockTransfer`
- `src/app/data/warehouse-mock-data.ts` — Seed locations, bins, pick/pack tasks, and transfers
- `src/app/data/mock-data.ts` — Update `warehouse` status `'Planned'` → `'Prototype'`
- `src/app/services/warehouse-data.service.ts` — Signal store, capacity KPIs, `advancePickTask`, `createTransfer`
- `src/app/pages/warehouse/warehouse-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/warehouse` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/warehouse`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — WAREHOUSE OPS`, Title `Warehouse & Bins`, Actions: `↧ Export tasks` + `＋ New transfer`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Avg. Capacity Used** (`mint`, `spark-a`)
   - **Pending Pick/Pack** (`amber`, `spark-b`)
   - **Active Warehouses** (`blue`, `spark-c`)
   - **Transfers In Transit** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Fulfillment throughput** (SVG area/line chart vs. target)
   - Right: **Space utilization by hub** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Warehouse workspace** with segmented tabs (`Pick & Pack` | `Locations & Bins` | `Transfers`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (high-utilization hubs, urgent pick tasks) + `New pick task →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `warehouse-page-component` lazy chunk.
- Browser check at `http://localhost:4200/warehouse` for pick/pack status cycling, transfer creation, and `localStorage` persistence.
