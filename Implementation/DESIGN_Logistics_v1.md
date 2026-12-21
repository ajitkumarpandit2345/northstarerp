# Logistics Module — Implementation Plan (`DESIGN_Logistics_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `logistics` (`Dispatches, shipments, routes and delivery status`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/logistics` with a Dashboard-aligned **Logistics & Fleet Dispatch** workspace covering:
- **Shipments & Dispatches**: Consignment tracking (`Ready` → `In Transit` → `Out for Delivery` → `Delivered` / `Delayed`).
- **Routes & Carriers**: Active corridors (`Mumbai–Pune`, `Bengaluru–Chennai`, `Delhi–Jaipur`), carrier names, and SLA performance.

All state persists in `localStorage` (`northstar-erp-logistics-v1`) with `Reset demo` and CSV export (`Export shipments`).

---

## 2. File Structure
- `src/app/models/logistics.models.ts` — `Shipment`, `FleetRoute`
- `src/app/data/logistics-mock-data.ts` — Seed shipments and routes
- `src/app/data/mock-data.ts` — Update `logistics` status `'Planned'` → `'Prototype'`
- `src/app/services/logistics-data.service.ts` — Signal store, on-time/transit KPIs, `addShipment`, `advanceShipmentStatus`
- `src/app/pages/logistics/logistics-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/logistics` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/logistics`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — DISPATCH & FLEET`, Title `Logistics & Shipments`, Actions: `↧ Export shipments` + `＋ New dispatch`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **On-Time Delivery** (`mint`, `spark-a`)
   - **Delayed Shipments** (`amber`, `spark-b`)
   - **In-Transit Consignments** (`blue`, `spark-c`)
   - **Freight Spend** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Dispatch volume overview** (SVG area/line chart vs. target)
   - Right: **Shipment status mix** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Logistics workspace** with segmented tabs (`Shipments` | `Routes & Carriers`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (delayed consignments, ready-to-dispatch orders) + `Schedule dispatch →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `logistics-page-component` lazy chunk.
- Browser check at `http://localhost:4200/logistics` for dispatch creation, status cycling, and `localStorage` persistence.
