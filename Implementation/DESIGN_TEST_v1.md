# UI Testing Fixes — Implementation Plan (`DESIGN_TEST_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Target File:** `src/app/app.component.ts`

---

## 1. Issue 1: Topbar Breadcrumb Stuck on `Workspace / Dashboard`

### Root Cause
In `src/app/app.component.ts` (lines 83–86):
```ts
readonly currentTitle = computed(() => {
  const path = this.router.url.split('/')[1] || 'dashboard';
  return ERP_MODULES.find(m => m.id === path)?.label ?? 'Dashboard';
});
```
`this.router.url` is a plain string property, not an Angular Signal. Because `computed()` tracks no reactive signal dependencies, `currentTitle()` evaluates once on initial load (`Dashboard`) and never updates when navigating to `/crm`, `/sales`, `/purchase`, etc.

### Planned Fix
1. Import `toSignal` from `@angular/core/rxjs-interop`, `NavigationEnd` from `@angular/router`, and `filter`, `map` from `rxjs`.
2. Create a reactive `currentUrl` signal from `this.router.events` filtered to `NavigationEnd` (with `initialValue: this.router.url`).
3. Update `currentTitle` to read `this.currentUrl()`, strip any query/hash parameters, extract the first path segment, and look up the matching label in `ERP_MODULES`:
   - `/` → `Workspace / Dashboard`
   - `/crm` → `Workspace / CRM`
   - `/sales` → `Workspace / Sales`
   - `/finance-gst` → `Workspace / Finance & GST`
   - (and all other 15 modules)

---

## 2. Issue 2: Brand Display Casing (`northstar` → `Northstar`)

### Occurrences Found in UI (`src/app/app.component.ts`)
1. **Line 15** (Sidebar brand header):
   - Current: `<div class="brand-copy"><strong>northstar</strong><span>ENTERPRISE ERP</span></div>`
   - Planned: `<div class="brand-copy"><strong>Northstar</strong><span>ENTERPRISE ERP</span></div>`
2. **Line 55** (Mobile topbar brand):
   - Current: `<div class="mobile-brand"><div class="brand-mark">N</div><strong>northstar</strong></div>`
   - Planned: `<div class="mobile-brand"><div class="brand-mark">N</div><strong>Northstar</strong></div>`

*(Other UI locations such as `Northstar Pvt. Ltd.`, `© 2026 Northstar ERP`, and `<title>Northstar ERP | Enterprise Workspace</title>` already use capitalized `Northstar`.)*

---

## 3. Verification Plan
1. Run `npm run build` and confirm 0 errors.
2. Test in browser (`http://localhost:4200/`):
   - Click through `CRM`, `Sales`, `Purchase`, `Finance & GST`, and `Dashboard` in the sidebar and confirm the topbar breadcrumb updates to `Workspace / <Module Label>` on every route.
   - Confirm both desktop sidebar and mobile topbar display `Northstar`.
