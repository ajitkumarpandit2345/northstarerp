# Projects Module — Implementation Plan (`DESIGN_Projects_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `projects` (`Projects, tasks, budgets and resource allocation`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/projects` with a Dashboard-aligned **Project & Resource Delivery** workspace covering:
- **Projects**: Client/internal initiatives with budget, spent amount, completion %, and status (`Active` / `At Risk` / `Completed`).
- **Tasks & Milestones**: Task assignments (`To Do` → `In Progress` → `Review` → `Done`) linked to projects.

All state persists in `localStorage` (`northstar-erp-projects-v1`) with `Reset demo` and CSV export (`Export projects`).

---

## 2. File Structure
- `src/app/models/projects.models.ts` — `ErpProject`, `ProjectTask`
- `src/app/data/projects-mock-data.ts` — Seed ERP rollout, warehouse automation, and client implementation projects
- `src/app/data/mock-data.ts` — Update `projects` status `'Planned'` → `'Prototype'`
- `src/app/services/projects-data.service.ts` — Signal store, budget/completion KPIs, `addProject`, `addTask`, `cycleTaskStatus`
- `src/app/pages/projects/projects-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/projects` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/projects`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — DELIVERY & BUDGETS`, Title `Projects & Tasks`, Actions: `↧ Export projects` + `＋ New project`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Active Projects** (`mint`, `spark-a`)
   - **At-Risk Milestones** (`amber`, `spark-b`)
   - **Total Budget Allocated** (`blue`, `spark-c`)
   - **Open Tasks** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Budget burn vs. plan** (SVG area/line chart)
   - Right: **Task status breakdown** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Projects workspace** with segmented tabs (`Projects` | `Tasks`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (overdue tasks, budget overruns) + `Add task →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `projects-page-component` lazy chunk.
- Browser check at `http://localhost:4200/projects` for project/task creation, status cycling, and `localStorage` persistence.
