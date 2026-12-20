# CRM Module — Restructured Implementation Plan (`DESIGN_CRM_v2`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Purpose:** Align `/crm` (`CrmPageComponent`) 1:1 with the visual hierarchy, layout grids, typography, and interaction patterns of `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`) and `src/styles.css`.

---

## 1. Dashboard vs. CRM v1 Alignment Audit

| Area | `DashboardComponent` (Reference) | `CrmPageComponent` (v1 Mismatch) | v2 Resolution |
| --- | --- | --- | --- |
| **Header** | Eyebrow with date + context, 2 actions (`Export report` + primary `＋ New ...`) | 4 buttons in header (`Reset demo`, `+ Log activity`, `+ New deal`, `+ New lead`) | Keep 2 header buttons: `↧ Export CRM` (secondary) + `＋ New lead` (primary); move `+ New deal` / `+ Log activity` into their respective panels and `Reset demo` into `.filter-row` |
| **Filter Row** | `.filter-row` with `.period-select` (`This month` / `This quarter` / `This year`) + `.updated-label` | Missing entirely; `.metrics-grid` has inline `margin-top: 20px` | Add `.filter-row` with reporting period selector + `Updated just now` + subtle `Reset demo` text button |
| **KPI Cards** | `.metrics-grid` with `.metric-foot`, `.trend` badge, and `.sparkline` (`spark-a`..`spark-d`) | Missing `.sparkline` bars and `.trend` badges on 3 of 4 cards | Add `.trend` indicators and `.sparkline.spark-a`..`spark-d` to all 4 CRM KPI cards |
| **Upper Grid** | `.dashboard-grid` (`1.7fr` / `1fr`): SVG Area/Line chart (`Revenue overview`) + Conic Donut (`Business breakdown`) | Skipped completely; jumped straight to dark-filled tabs | Add `.dashboard-grid`: **Pipeline & Conversion Overview** SVG chart (left) + **Pipeline by Stage** dynamic Donut chart (right) |
| **Lower Grid** | `.lower-grid` (`1.7fr` / `1fr`): Main table panel (`.table-toolbar`, `.table-scroll`, `.table-foot`) + `.alerts-panel` (`Action required`) | Full-width tabs + 5-column Kanban board; no `.alerts-panel` or `.table-foot` | Use `.lower-grid`: **CRM Workspace Panel** (left, `1.7fr`) with lightweight ERP-styled tabs (`Deals` / `Leads` / `Accounts`) + **Follow-ups & Activities** `.alerts-panel` (right, `1fr`) |
| **Styling & Actions** | Zero inline `style="..."` attrs; `.row-more` (`•••`) to cycle status; CSV export | Inline `style="..."` attrs; heavy dark `--navy` tab pills; inline `<select>` in every card/row; no CSV export | Remove inline styles; use light `#eef4ff`/`#286bd1` active tab style; support `.row-more` (`•••`) stage cycling + optional Board view toggle; add CSV export |

---

## 2. Target Layout Structure (`/crm`)

```text
1. .page-heading
   ├── Eyebrow: "SUNDAY, 20 DECEMBER 2026 — CUSTOMER RELATIONS"
   ├── Title: "CRM & Pipeline" + concise subtitle
   └── .heading-actions: [ ↧ Export CRM ]  [ ＋ New lead ]

2. .filter-row
   ├── .period-select (This month | This quarter | This year)
   └── .updated-label (● Updated just now · Reset demo)

3. .metrics-grid (4 cards, all with .trend + .sparkline)
   ├── Open Leads         (mint, spark-a)  — conversion rate %
   ├── Open Pipeline      (amber, spark-b) — active deal count
   ├── Weighted Forecast  (blue, spark-c)  — probability-adjusted ₹
   └── Closed Won         (violet, spark-d)— active accounts count

4. .dashboard-grid (1.7fr | 1fr)
   ├── Left: .panel (Pipeline Trend Overview)
   │   ├── .panel-heading + .legend (Pipeline | Target)
   │   ├── .chart-summary (Total ₹ + trend + caption)
   │   └── .chart-wrap (.y-axis, .grid-lines, SVG area/line chart, .x-axis)
   └── Right: .panel (Pipeline by Stage)
       ├── .panel-heading ("Pipeline breakdown" + •••)
       ├── .donut-area > .donut (dynamic conic-gradient) > .donut-hole
       └── .breakdown-list (Discovery, Proposal, Negotiation, Closed Won %)

5. .lower-grid (1.7fr | 1fr)
   ├── Left: .panel (CRM Workspace)
   │   ├── .panel-heading + lightweight view tabs: [ Deals ] [ Leads ] [ Accounts ] + [ ＋ Add ]
   │   ├── .table-toolbar (.table-search + stage/status <select> + optional Board/Table toggle on Deals)
   │   ├── Active view:
   │   │   ├── Deals (default): Table matching Dashboard table (.reference + <small>, .amount, .status pill, .row-more •••) + toggleable 5-stage Board view
   │   │   ├── Leads: Table with search/stage filter, .status pill, Convert button, .row-more •••
   │   │   └── Accounts: Table/list with tier, city, revenue, contacts/deals count, click to open Account Detail modal
   │   └── .table-foot ("Showing X of Y ..." + "Demo data · Saved in this browser")
   └── Right: .panel.alerts-panel (CRM Action Required & Activities)
       ├── .panel-heading ("Follow-ups & activity" + .alert-count)
       ├── .alert-list:
       │   ├── Dynamic action items (e.g. Qualified leads ready to convert, Deals in Negotiation)
       │   └── Recent logged activities (Call / Email / Meeting / Note)
       └── .all-alerts button ("+ Log sales activity →")
```

---

## 3. Files to Update

| File | Changes |
| --- | --- |
| `src/app/services/crm-data.service.ts` | Add `stageBreakdown` computed signal (percentages & totals for `Discovery`, `Proposal`, `Negotiation`, `Closed Won` to drive the dynamic `.donut` conic-gradient and `.breakdown-list`). Add `actionItems` computed signal (counts of qualified leads & closing-soon deals for `.alerts-panel`). |
| `src/app/pages/crm/crm-page.component.ts` | Restructure template to match `DashboardComponent` sections (`.page-heading`, `.filter-row`, `.metrics-grid` with sparklines, `.dashboard-grid` with SVG chart + dynamic donut, `.lower-grid` with left workspace panel + right `.alerts-panel`). Add `exportCsv()` and `.row-more` stage cycling. Remove all inline `style="..."` attributes. |
| `src/app/pages/crm/crm-page.component.css` | Replace heavy dark tab pills with lightweight ERP-native segmented tabs; keep compact `9px–13px` type scale consistent with `src/styles.css`; style optional Deals Board toggle view and Account Detail modal cleanly. |

---

## 4. Verification Plan

1. Run `npm run build` — verify 0 TypeScript/template errors and clean `crm-page-component` lazy bundle.
2. Open `http://localhost:4200/` and `http://localhost:4200/crm` side by side in the browser:
   - Confirm matching header, `.filter-row`, 4 sparkline KPI cards, 2-column `.dashboard-grid` (chart + donut), and 2-column `.lower-grid` (table + `.alerts-panel`).
   - Verify switching between `Deals`, `Leads`, `Accounts`, and toggling `Table` / `Board` view in `Deals`.
   - Verify `Export CRM` downloads a CSV file, `Convert` converts a lead into an account + deal, and `Reset demo` restores defaults.
