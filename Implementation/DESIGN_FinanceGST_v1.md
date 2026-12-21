# Finance & GST Module — Implementation Plan (`DESIGN_FinanceGST_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `finance-gst` (`Accounts, journals, receivables, payables and tax`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/finance-gst` with a Dashboard-aligned **Finance, Accounting & GST Compliance** workspace covering:
- **Chart of Accounts**: Asset, Liability, Income, and Expense ledgers with live balances.
- **Journal Entries**: Double-entry vouchers (`Posted` / `Draft`) with debit/credit validation.
- **Receivables & Payables**: Aging summary (`AR` / `AP`) and settlement status.
- **GST Summary**: Output GST, Input Tax Credit (ITC), Net GST Payable, and GSTR-1 / GSTR-3B filing readiness.

All state persists in `localStorage` (`northstar-erp-finance-v1`) with `Reset demo` and CSV export (`Export ledger`).

---

## 2. File Structure
- `src/app/models/finance.models.ts` — `LedgerAccount`, `JournalEntry`, `PayableReceivable`, `GstFilingItem`
- `src/app/data/finance-mock-data.ts` — Seed accounts, journal vouchers, AR/AP, and GST returns
- `src/app/data/mock-data.ts` — Update `finance-gst` status `'Planned'` → `'Prototype'`
- `src/app/services/finance-data.service.ts` — Signal store, net cash/GST KPIs, `postJournal`, `settleItem`
- `src/app/pages/finance-gst/finance-gst-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/finance-gst` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/finance-gst`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — FINANCE & TAX`, Title `Finance & GST`, Actions: `↧ Export ledger` + `＋ New journal`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Cash & Bank Balance** (`mint`, `spark-a`)
   - **Net GST Payable** (`amber`, `spark-b`)
   - **Accounts Receivable** (`blue`, `spark-c`)
   - **Accounts Payable** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Cashflow & tax overview** (SVG area/line chart vs. target)
   - Right: **Expense & tax breakdown** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Finance workspace** with segmented tabs (`Journal Entries` | `Accounts` | `AR / AP` | `GST Returns`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (GSTR-3B due date, overdue payables, draft journals) + `Post journal →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `finance-gst-page-component` lazy chunk.
- Browser check at `http://localhost:4200/finance-gst` for journal posting, AR/AP settlement, and `localStorage` persistence.
