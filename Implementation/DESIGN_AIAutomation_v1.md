# AI Automation Module — Implementation Plan (`DESIGN_AIAutomation_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `ai-automation` (`Assisted insights, forecasting and workflow suggestions`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/ai-automation` with a Dashboard-aligned **AI Copilot & Workflow Automation** workspace covering:
- **Automation Rules**: Trigger-action workflows (`Auto-reorder low stock`, `Overdue payment reminder`, `Lead scoring`) with `Active` / `Paused` toggles.
- **AI Recommendations**: Actionable suggestions (reorder quantities, churn risk, cashflow forecast) with `Apply` / `Dismiss` actions.

All state persists in `localStorage` (`northstar-erp-ai-v1`) with `Reset demo` and CSV export (`Export rules`).

---

## 2. File Structure
- `src/app/models/ai-automation.models.ts` — `AutomationRule`, `AiSuggestion`
- `src/app/data/ai-automation-mock-data.ts` — Seed automation rules and AI insights
- `src/app/data/mock-data.ts` — Update `ai-automation` status `'Planned'` → `'Prototype'`
- `src/app/services/ai-automation-data.service.ts` — Signal store, `toggleRule`, `applySuggestion`, `addRule`
- `src/app/pages/ai-automation/ai-automation-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/ai-automation` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/ai-automation`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — INTELLIGENT WORKFLOWS`, Title `AI Automation`, Actions: `↧ Export rules` + `＋ New rule`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Active Automations** (`mint`, `spark-a`)
   - **Pending Suggestions** (`amber`, `spark-b`)
   - **Hours Saved / Mo** (`blue`, `spark-c`)
   - **Forecast Accuracy** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Automation runs & savings** (SVG area/line chart)
   - Right: **Executions by module** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Automation workspace** with segmented tabs (`Workflow Rules` | `AI Suggestions`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (high-confidence AI recommendations) + `Create rule →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `ai-automation-page-component` lazy chunk.
- Browser check at `http://localhost:4200/ai-automation` for toggling rules, applying suggestions, and `localStorage` persistence.
