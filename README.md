# Northstar ERP — Angular Frontend Prototype

A frontend-only enterprise ERP prototype for a trading/wholesale business with manufacturing, warehouse, logistics and finance workflows.

## Scope of this first prototype

- Angular standalone application shell
- Collapsible desktop sidebar and responsive mobile layout
- Enterprise design system using CSS variables and reusable styles
- Interactive executive dashboard
- KPI cards and sample revenue visualizations
- Recent transaction search and status filtering
- Add transaction modal with form validation
- Browser-side persistence using LocalStorage
- CSV export
- Notifications/help/date demo panels
- Navigation for all 15 ERP modules

## Technology

- Angular 20 baseline
- TypeScript strict mode
- Angular Router
- Angular Signals
- Angular Forms
- CSS design system

Use a currently supported Angular CLI version compatible with the project dependencies. If your environment has a newer Angular major, update the Angular packages together using the official Angular update guidance.

## Run locally

Requirements: Node.js LTS and npm.

```bash
npm install
npm start
```

Open the local URL printed by Angular CLI (normally http://localhost:4200).

Build:

```bash
npm run build
```

## Project structure

```text
src/
  app/
    data/
      mock-data.ts
    models/
      erp.models.ts
    pages/
      dashboard/
        dashboard.component.ts
      module-page/
        module-page.component.ts
    services/
      erp-data.service.ts
    app.component.ts
    app.routes.ts
  index.html
  main.ts
  styles.css
```

## Prototype data and limitations

This is a browser-only prototype. Dashboard transactions are saved to LocalStorage in the current browser. Other modules currently have roadmap landing pages, not complete operational workflows.

There is no backend, SQL database, real multi-user synchronization, secure production authentication, live GST filing, real AI connection or cloud deployment.

Do not use the prototype for real accounting, payroll, inventory valuation or statutory compliance.

## 15-module implementation roadmap

1. Dashboard — implemented in this prototype.
2. CRM — customers, leads, contacts, follow-ups.
3. Sales — quotations, sales orders, invoices, collections.
4. Purchase — vendors, requisitions, purchase orders, GRN.
5. Inventory — products, stock ledger, reservations, adjustments.
6. Warehouse — locations, bins, picking, packing, transfers.
7. Finance & GST — chart of accounts, journals, receivables, payables, tax views.
8. HR & Payroll — employee directory, attendance, leave, salary and payslips.
9. Manufacturing — BOM, production orders, material consumption and quality.
10. Logistics — dispatch, shipment, route and delivery tracking.
11. Projects — project portfolio, tasks, budgets and resources.
12. Analytics — KPI dashboards, reports, filters and exports.
13. AI Automation — simulated assistant first; real integration only in a later connected system.
14. Users & Roles — demo user directory, role and permission screens.
15. Settings — company profile, branch, warehouse, preferences and configuration.

## Recommended next build increment

Implement the shared CRUD foundation (data table, search/filter toolbar, detail drawer, reactive forms, confirmation dialog, status badge and local repository pattern), then complete CRM, Sales, Purchase and Inventory as the first operational module group.
