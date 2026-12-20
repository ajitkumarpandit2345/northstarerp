# Sales Module — Implementation Plan (`DESIGN_Sales_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Module ID:** `sales` (`Quotations, sales orders, invoicing and collections`)  
**Target Status:** `Planned` → `Prototype`  
**Design Alignment:** Mirrors `DashboardComponent` (`src/app/pages/dashboard/dashboard.component.ts`) and `CrmPageComponent` (`DESIGN_CRM_v2`)

---

## 1. Overview & Goals

Replace the placeholder `ModulePageComponent` view for `/sales` with a Dashboard-aligned **Sales & Order Management** workspace supporting the full quote-to-cash flow:
- **Quotations**: Create quotes, filter by status, and convert accepted quotes into Sales Orders.
- **Sales Orders**: Track order fulfillment (`Confirmed` → `Packing` → `Dispatched` → `Delivered`) and generate Invoices.
- **Invoices & Receivables**: Monitor `Paid`, `Partial`, `Unpaid`, and `Overdue` invoices with GST-inclusive totals.
- **Collections**: Record customer payments (`NEFT`, `RTGS`, `UPI`, `Cheque`) and automatically update invoice balances/statuses.

All state persists in `localStorage` (`northstar-erp-sales-v1`) with `Reset demo` and CSV export (`Export sales`).

---

## 2. File Structure

```text
src/app/
├── models/
│   └── sales.models.ts               # Quotations, Orders, Invoices, Collections interfaces
├── data/
│   ├── mock-data.ts                  # Update `sales` status from 'Planned' to 'Prototype'
│   └── sales-mock-data.ts            # Seed data aligned with existing ERP customers
├── services/
│   └── sales-data.service.ts         # Signal-based store, KPIs, quote-to-cash workflows
├── pages/
│   └── sales/
│       ├── sales-page.component.ts   # Dashboard-aligned Sales workspace
│       └── sales-page.component.css  # Lightweight segmented tabs & status pills
└── app.routes.ts                     # Add lazy-loaded `/sales` route before `:module`
```

---

## 3. Data Models (`src/app/models/sales.models.ts`)

| Entity | Key Fields | Statuses / Notes |
| --- | --- | --- |
| `SalesQuotation` | `id`, `quoteNumber`, `customer`, `date`, `validUntil`, `itemsCount`, `subtotal`, `gstAmount`, `total`, `status` | `'Draft' \| 'Sent' \| 'Accepted' \| 'Converted' \| 'Expired'` |
| `SalesOrder` | `id`, `orderNumber`, `customer`, `date`, `deliveryDate`, `itemsCount`, `amount`, `status`, `quotationRef?` | `'Confirmed' \| 'Packing' \| 'Dispatched' \| 'Delivered' \| 'Cancelled'` |
| `SalesInvoice` | `id`, `invoiceNumber`, `orderNumber?`, `customer`, `date`, `dueDate`, `amount`, `paidAmount`, `status` | `'Unpaid' \| 'Partial' \| 'Paid' \| 'Overdue'` |
| `SalesCollection` | `id`, `receiptNumber`, `invoiceNumber`, `customer`, `date`, `amount`, `mode` | Modes: `'NEFT' \| 'RTGS' \| 'UPI' \| 'Cheque'` |

---

## 4. State & Workflows (`src/app/services/sales-data.service.ts`)

- **Signals:** `quotations`, `orders`, `invoices`, `collections`
- **Computed KPIs:**
  - `invoicedRevenue`: Sum of `amount` across all invoices
  - `pendingReceivables`: Sum of `(amount - paidAmount)` for unpaid/partial/overdue invoices
  - `activeOrdersCount` & `activeOrdersValue`: Orders not `Delivered` or `Cancelled`
  - `openQuotationsValue` & `openQuotationsCount`: Quotations in `Draft | Sent | Accepted`
  - `invoiceBreakdown`: Dynamic percentages & `conic-gradient` for `.donut` (`Paid`, `Partial`, `Unpaid`, `Overdue`)
  - `actionItems`: Dynamic alerts for `.alerts-panel` (expiring quotes, orders awaiting dispatch, overdue invoices)
- **Workflows:**
  - `addQuotation(...)` / `updateQuotationStatus(id, status)`
  - `convertQuotationToOrder(quotationId)`: Marks quotation `'Converted'` and creates a `'Confirmed'` `SalesOrder`
  - `addOrder(...)` / `updateOrderStatus(id, status)`
  - `generateInvoiceFromOrder(orderId)`: Creates a `SalesInvoice` (`dueDate` +15 days) linked to the order
  - `recordPayment(invoiceId, amount, mode)`: Adds a `SalesCollection` receipt and updates `paidAmount` + `SalesInvoice.status` (`Partial` or `Paid`)
  - `resetDemoData()`

---

## 5. Dashboard-Aligned Layout (`/sales`)

```text
1. .page-heading
   ├── Eyebrow: "SUNDAY, 20 DECEMBER 2026 — SALES & COLLECTIONS"
   ├── Title: "Sales & Orders" + subtitle
   └── .heading-actions: [ ↧ Export sales ]  [ ＋ New quotation ]

2. .filter-row
   ├── .period-select (This month | This quarter | This year)
   └── .updated-label (● Updated just now · Reset demo)

3. .metrics-grid (4 cards, all with .trend + .sparkline)
   ├── Invoiced sales      (mint, spark-a)
   ├── Pending receivables (amber, spark-b)
   ├── Active sales orders (blue, spark-c)
   └── Open quotations     (violet, spark-d)

4. .dashboard-grid (1.7fr | 1fr)
   ├── Left: .panel (Sales & collections overview — SVG area/line chart vs. target)
   └── Right: .panel (Invoice breakdown — dynamic .donut + 2×2 .breakdown-list)

5. .lower-grid (1.7fr | 1fr)
   ├── Left: .panel (Sales workspace)
   │   ├── Segmented tabs: [ Orders ] [ Quotations ] [ Invoices ] [ Collections ]
   │   ├── .table-toolbar (.table-search + status <select> + contextual ＋ button)
   │   ├── .table-scroll with .reference + <small>, .amount, .status pill, action link / .row-more •••
   │   └── .table-foot ("Showing X of Y ..." + "Demo data · Saved in this browser")
   └── Right: .panel.alerts-panel (Action required & receipts)
       ├── Dynamic alerts (expiring quotes, pending dispatches, overdue invoices)
       ├── Recent collection receipts
       └── .all-alerts button ("Record collection →")
```

---

## 6. Modals & Interactions

- **New Quotation Modal**: Customer, valid until, item count, subtotal (auto-calculates 18% GST & total).
- **New Sales Order Modal**: Customer, delivery date, item count, amount.
- **Record Payment Modal**: Select unpaid/partial/overdue invoice, amount (defaults to remaining balance), payment mode (`NEFT` / `RTGS` / `UPI` / `Cheque`).
- **CSV Export (`exportCsv`)**: Exports active sales orders to `northstar-erp-sales-orders.csv`.

---

## 7. Implementation Sequence & Verification

1. Create `src/app/models/sales.models.ts`.
2. Create `src/app/data/sales-mock-data.ts` and update `sales` status to `'Prototype'` in `src/app/data/mock-data.ts`.
3. Create `src/app/services/sales-data.service.ts`.
4. Build `src/app/pages/sales/sales-page.component.ts` and `src/app/pages/sales/sales-page.component.css`.
5. Register lazy-loaded `/sales` route in `src/app/app.routes.ts`.
6. Verify `npm run build` passes with 0 errors and test `/sales` in the browser (`http://localhost:4200/sales`).
