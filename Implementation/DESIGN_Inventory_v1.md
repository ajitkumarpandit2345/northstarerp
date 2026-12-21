# Inventory Module — Implementation Plan (`DESIGN_Inventory_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `inventory` (`Product catalogue, stock ledger and replenishment`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/inventory` with a Dashboard-aligned **Inventory & Stock Control** workspace covering:
- **Product Catalogue**: SKUs, categories, HSN codes, unit cost, reorder level, and on-hand stock.
- **Stock Ledger**: Chronological `Inward` / `Outward` / `Adjustment` movements with reference numbers.
- **Replenishment**: Reorder alerts for low-stock SKUs with one-click replenishment request.

All state persists in `localStorage` (`northstar-erp-inventory-v1`) with `Reset demo` and CSV export (`Export stock`).

---

## 2. File Structure
- `src/app/models/inventory.models.ts` — `InventoryItem`, `StockMovement`, `ReplenishmentRequest`
- `src/app/data/inventory-mock-data.ts` — Realistic industrial/trading SKUs & ledger entries
- `src/app/data/mock-data.ts` — Update `inventory` status `'Planned'` → `'Prototype'`
- `src/app/services/inventory-data.service.ts` — Signal store, stock valuation KPIs, `adjustStock`, `requestReplenishment`
- `src/app/pages/inventory/inventory-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/inventory` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/inventory`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — STOCK & CATALOGUE`, Title `Inventory & Stock`, Actions: `↧ Export stock` + `＋ Add SKU`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Total Stock Value** (`mint`, `spark-a`)
   - **Low Stock SKUs** (`amber`, `spark-b`)
   - **Total Active SKUs** (`blue`, `spark-c`)
   - **Monthly Movements** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Stock valuation trend** (SVG area/line chart vs. target)
   - Right: **Stock by category** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Inventory workspace** with segmented tabs (`Catalogue` | `Stock Ledger` | `Replenishment`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (below-reorder SKUs, recent stock adjustments) + `Adjust stock →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `inventory-page-component` lazy chunk.
- Browser check at `http://localhost:4200/inventory` for stock adjustment, replenishment trigger, CSV export, and `localStorage` persistence.
