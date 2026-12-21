# Settings Module — Implementation Plan (`DESIGN_Settings_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `settings` (`Company profile, preferences and configuration`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/settings` with a Dashboard-aligned **Workspace Configuration & Preferences** workspace covering:
- **Company Profile**: Legal name (`Northstar Pvt. Ltd.`), GSTIN, financial year, base currency (`INR`), and head office address.
- **Numbering & Tax Defaults**: Prefix formats (`SO-2026-`, `INV-2026-`, `PO-2026-`), default GST rate (`18%`), and payment terms.
- **Notifications & Demo Reset**: Email/in-app alert toggles and global demo data status.

All state persists in `localStorage` (`northstar-erp-settings-v1`) with `Reset defaults` and JSON export (`Export config`).

---

## 2. File Structure
- `src/app/models/settings.models.ts` — `CompanySettings`, `NumberSeriesConfig`, `NotificationPreference`
- `src/app/data/settings-mock-data.ts` — Default Northstar Pvt. Ltd. configuration
- `src/app/data/mock-data.ts` — Update `settings` status `'Planned'` → `'Prototype'`
- `src/app/services/settings-data.service.ts` — Signal store, `saveCompanyProfile`, `togglePreference`, `resetDefaults`
- `src/app/pages/settings/settings-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/settings` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/settings`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — CONFIGURATION`, Title `Settings`, Actions: `↧ Export config` + `✓ Save changes`.
2. **`.filter-row`**: `.period-select` (Environment selector) + `Updated just now` · `Reset defaults`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Active Modules** (`mint`, `spark-a`)
   - **Default GST Slab** (`amber`, `spark-b`)
   - **Number Series** (`blue`, `spark-c`)
   - **Alert Channels** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Company Profile & Tax Settings** (clean form panel matching Dashboard card styling)
   - Right: **Workspace Configuration Health** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Configuration workspace** with segmented tabs (`Number Series` | `Notifications`) + `.table-scroll` + `.table-foot`.
   - Right: **System & Help** `.alerts-panel` (GSTIN status, FY 2026-27 lock, prototype environment notes) + `Reset defaults →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `settings-page-component` lazy chunk.
- Browser check at `http://localhost:4200/settings` for saving company profile, toggling notifications, and `localStorage` persistence.
