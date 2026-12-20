# CRM Module — Implementation Plan (`DESIGN_CRM_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `crm`  
**Target Status:** `Planned` → `Prototype`  
**Architecture:** Angular 20 standalone components, Signals, `localStorage` persistence, custom CSS design system

---

## 1. Overview & Goals

Replace the placeholder `ModulePageComponent` view for `/crm` with an interactive, frontend-only **CRM Workspace** covering:
- **Leads management** (capture, filter, stage updates, and one-click lead conversion)
- **Sales pipeline** (deals across stages with weighted pipeline KPIs and stage transitions)
- **Accounts & Contacts** (customer directory linked to contacts, deals, and activity history)
- **Activity log** (calls, emails, meetings, and notes attached to leads, accounts, or deals)

All data will persist in browser `localStorage` (`northstar-erp-crm-v1`) with a **Reset demo data** action, matching the pattern established in `src/app/services/erp-data.service.ts`.

---

## 2. File Structure

```text
src/app/
├── models/
│   └── crm.models.ts                 # TypeScript interfaces & union types for CRM
├── data/
│   ├── mock-data.ts                  # Update `crm` status from 'Planned' to 'Prototype'
│   └── crm-mock-data.ts              # Realistic B2B seed data (aligned with INITIAL_TRANSACTIONS)
├── services/
│   └── crm-data.service.ts           # Signal-based store, computed KPIs, localStorage persistence
└── pages/
    └── crm/
        ├── crm-page.component.ts     # Main CRM workspace (KPIs, tabs, filters, modals, drawer)
        └── crm-page.component.css    # CRM-specific styles (tabs, pipeline board, detail drawer)
```

---

## 3. Data Models (`src/app/models/crm.models.ts`)

| Entity | Key Fields | Notes |
| --- | --- | --- |
| `CrmLead` | `id`, `name`, `company`, `email`, `phone`, `source`, `stage`, `estimatedValue`, `owner`, `createdAt`, `notes` | Stages: `'New' \| 'Contacted' \| 'Qualified' \| 'Converted' \| 'Disqualified'` |
| `CrmAccount` | `id`, `name`, `industry`, `tier`, `city`, `annualRevenue`, `status`, `gstin?`, `createdAt` | Tiers: `'Enterprise' \| 'Mid-Market' \| 'SMB'`; Status: `'Active' \| 'Onboarding' \| 'Inactive'` |
| `CrmContact` | `id`, `accountId`, `fullName`, `role`, `email`, `phone`, `isPrimary` | Linked to `CrmAccount` via `accountId` |
| `CrmDeal` | `id`, `title`, `accountId`, `accountName`, `stage`, `value`, `probability`, `expectedCloseDate`, `owner` | Stages: `'Discovery' \| 'Proposal' \| 'Negotiation' \| 'Closed Won' \| 'Closed Lost'` |
| `CrmActivity` | `id`, `entityType`, `entityId`, `entityLabel`, `type`, `summary`, `date`, `owner` | Types: `'Call' \| 'Email' \| 'Meeting' \| 'Note'` |

---

## 4. State & Business Logic (`src/app/services/crm-data.service.ts`)

- **Signals (readonly exposed):** `leads`, `accounts`, `contacts`, `deals`, `activities`
- **Computed KPIs:**
  - `openLeadsCount`: Leads in `'New' | 'Contacted' | 'Qualified'`
  - `totalPipelineValue`: Sum of `value` for open deals (not `'Closed Won'` / `'Closed Lost'`)
  - `weightedPipelineValue`: Sum of `value * (probability / 100)` for open deals
  - `wonDealsValue`: Sum of `value` for `'Closed Won'` deals
  - `activeAccountsCount`: Accounts with `status === 'Active'`
  - `conversionRate`: Percentage of `'Converted'` leads out of total leads
- **Actions:**
  - `addLead(lead)` / `updateLeadStage(id, stage)`
  - `convertLead(leadId, createDeal: boolean)`: Marks lead `'Converted'`, creates a `CrmAccount` + primary `CrmContact`, optionally creates a `CrmDeal` in `'Discovery'`, and logs a conversion `CrmActivity`.
  - `addAccount(account, primaryContact?)`
  - `addContact(contact)`
  - `addDeal(deal)` / `updateDealStage(id, stage)` (auto-updates `probability` by stage: Discovery 25%, Proposal 50%, Negotiation 75%, Closed Won 100%, Closed Lost 0%)
  - `logActivity(activity)`
  - `resetDemoData()`

---

## 5. UI & UX Design (`CrmPageComponent`)

Reuses the existing Northstar ERP visual language from `src/styles.css` (`--navy`, `--blue`, `--green`, `--canvas`, `.panel`, `.metrics-grid`, `.metric-card`, `.status-*`, `.modal-backdrop`, `.modal-card`):

1. **Page Header:**
   - Eyebrow: `WORKSPACE — CUSTOMER RELATIONS`
   - Title: `CRM`
   - Actions: `Reset demo`, `+ New deal`, `+ New lead` (primary button)
2. **KPI Strip (4 cards):**
   - **Open Leads** (with conversion rate)
   - **Open Pipeline** (total value in ₹)
   - **Weighted Forecast** (probability-adjusted ₹ value)
   - **Closed Won** (won deal value & active accounts count)
3. **Tabbed Workspace:**
   - **Pipeline** (default): 5-column horizontal stage board (`Discovery`, `Proposal`, `Negotiation`, `Closed Won`, `Closed Lost`) with stage totals, deal cards, and quick stage-move dropdown/buttons. Responsive fallback to stacked columns on smaller viewports.
   - **Leads**: Search + stage filter toolbar, table with company/contact, source, estimated value, stage badge, quick stage selector, and **Convert** button for qualified/open leads.
   - **Accounts & Contacts**: Account cards/table with tier, city, annual revenue, and click-to-open **Account Detail Drawer/Modal** listing linked contacts, deals, and activities + inline "Add contact" / "Log activity".
   - **Activities**: Chronological feed of calls, emails, meetings, and notes with type filter and `+ Log activity` modal.

---

## 6. Routing & Navigation Changes

1. **`src/app/app.routes.ts`**:
   Add an explicit lazy-loaded route for `crm` **before** the wildcard `:module` fallback:
   ```ts
   {
     path: 'crm',
     loadComponent: () => import('./pages/crm/crm-page.component').then(m => m.CrmPageComponent),
     title: 'CRM | Northstar ERP'
   }
   ```
2. **`src/app/data/mock-data.ts`**:
   Update the `crm` entry in `ERP_MODULES` from `status: 'Planned'` to `status: 'Prototype'` so the sidebar removes the planned dot indicator.

---

## 7. Seed Data Alignment (`src/app/data/crm-mock-data.ts`)

Include accounts matching existing customers in `INITIAL_TRANSACTIONS` (`Aarav Distributors`, `Metro Retail Group`, `Omni Trade House`, `Kavya Enterprises`) alongside realistic leads, contacts, deals, and recent activities dated around `2026-12`.

---

## 8. Implementation Sequence & Verification

1. Create `src/app/models/crm.models.ts`.
2. Create `src/app/data/crm-mock-data.ts` and update `crm` status in `src/app/data/mock-data.ts`.
3. Create `src/app/services/crm-data.service.ts`.
4. Build `src/app/pages/crm/crm-page.component.ts` and `src/app/pages/crm/crm-page.component.css`.
5. Register `/crm` in `src/app/app.routes.ts`.
6. Verify:
   - Run `npm run build` (must succeed with 0 errors).
   - Verify in browser at `http://localhost:4200/crm`:
     - Switching tabs (`Pipeline`, `Leads`, `Accounts & Contacts`, `Activities`)
     - Creating a new lead and converting it into an Account + Contact + Deal
     - Moving a deal across pipeline stages and confirming KPI totals update
     - Reloading the page to confirm `localStorage` persistence, and testing `Reset demo`.
