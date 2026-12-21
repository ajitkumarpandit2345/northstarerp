# Users & Roles Module — Implementation Plan (`DESIGN_UsersRoles_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `users` (`Users, role assignments and access policies`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`)

---

## 1. Overview & Goals
Replace `ModulePageComponent` for `/users` with a Dashboard-aligned **Identity & Access Control (RBAC)** workspace covering:
- **Users Directory**: Team members, email, role, department, last active, and status (`Active` / `Invited` / `Suspended`).
- **Roles & Policies**: Role definitions (`Administrator`, `Sales Manager`, `Finance Controller`, `Warehouse Lead`, `Viewer`) with module permission counts.

All state persists in `localStorage` (`northstar-erp-users-v1`) with `Reset demo` and CSV export (`Export users`).

---

## 2. File Structure
- `src/app/models/users.models.ts` — `ErpUser`, `ErpRole`
- `src/app/data/users-mock-data.ts` — Seed users (including `Ajit Pandit`) and RBAC roles
- `src/app/data/mock-data.ts` — Update `users` status `'Planned'` → `'Prototype'`
- `src/app/services/users-data.service.ts` — Signal store, `inviteUser`, `toggleUserStatus`, `updateUserRole`
- `src/app/pages/users/users-page.component.ts` & `.css`
- `src/app/app.routes.ts` — Lazy-loaded `/users` route before `:module`

---

## 3. Dashboard-Aligned Layout (`/users`)
1. **`.page-heading`**: Eyebrow `SUNDAY, 20 DECEMBER 2026 — ACCESS CONTROL`, Title `Users & Roles`, Actions: `↧ Export users` + `＋ Invite user`.
2. **`.filter-row`**: `.period-select` + `Updated just now` · `Reset demo`.
3. **`.metrics-grid`** (4 cards with `.trend` + `.sparkline`):
   - **Active Users** (`mint`, `spark-a`)
   - **Pending Invites** (`amber`, `spark-b`)
   - **Defined Roles** (`blue`, `spark-c`)
   - **2FA Enabled** (`violet`, `spark-d`)
4. **`.dashboard-grid`** (`1.7fr | 1fr`):
   - Left: **Login & audit activity** (SVG area/line chart)
   - Right: **Users by role** (dynamic `.donut` + `.breakdown-list`)
5. **`.lower-grid`** (`1.7fr | 1fr`):
   - Left: **Access workspace** with segmented tabs (`Users` | `Roles & Policies`) + `.table-toolbar` + `.table-scroll` + `.table-foot`.
   - Right: **Action required** `.alerts-panel` (pending invites, 2FA reminders, role changes) + `Invite user →`.

---

## 4. Verification
- `npm run build` passes with 0 errors and produces `users-page-component` lazy chunk.
- Browser check at `http://localhost:4200/users` for user invitation, status cycling, and `localStorage` persistence.
