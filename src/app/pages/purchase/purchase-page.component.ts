import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PurchaseOrder, PurchaseOrderStatus } from '../../models/purchase.models';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { PurchaseDataService } from '../../services/purchase-data.service';

type PurchaseTab = 'orders' | 'requisitions' | 'suppliers' | 'receipts';

@Component({
  selector: 'erp-purchase-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div>
        <div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> PROCUREMENT</div>
        <h1>Purchase &amp; Suppliers</h1>
        <p>Manage supplier relationships, purchase requisitions, POs and goods receipts.</p>
      </div>
      <div class="heading-actions">
        <erp-export-menu label="Export POs" (selected)="exportAs($event)" />
        <button class="button button-primary" (click)="poModalOpen.set(true)">＋ <span>New PO</span></button>
      </div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Total PO spend</span><span class="metric-icon mint">⇩</span></div><div class="metric-value">{{ purchase.totalPoSpend() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">↗ 6.4%</span><span>vs. last month</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Pending approvals</span><span class="metric-icon amber">◷</span></div><div class="metric-value">{{ purchase.pendingApprovalsCount() }}</div><div class="metric-foot"><span class="trend negative">↑ Action</span><span>POs &amp; requisitions</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Open requisitions</span><span class="metric-icon blue">▤</span></div><div class="metric-value">{{ purchase.openRequisitionsCount() }}</div><div class="metric-foot"><span class="trend positive">Ready</span><span>to convert</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active suppliers</span><span class="metric-icon violet">✓</span></div><div class="metric-value">{{ purchase.suppliers().length }}</div><div class="metric-foot"><span class="trend positive">4.7 ★</span><span>avg. vendor rating</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) {
      <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div>
    }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Procurement spend overview</h2><p>Monthly purchase commitments vs. budget</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Spend</span><span><i class="legend-dot target-dot"></i> Budget</span></div></div>
        <div class="chart-summary"><strong>{{ purchase.totalPoSpend() | currency:'INR':'symbol':'1.0-0' }}</strong><span class="trend positive">Within budget</span><span class="summary-caption">Committed POs ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹10L</span><span>₹7L</span><span>₹4L</span><span>₹0</span></div>
          <div class="chart-area">
            <div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Procurement spend trend">
              <defs><linearGradient id="poFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 140 C50 132 80 120 120 124 S190 105 240 112 S310 88 360 95 S440 72 500 78 S580 54 640 60 L700 50 L700 190 L0 190 Z" fill="url(#poFill)"/>
              <path d="M0 140 C50 132 80 120 120 124 S190 105 240 112 S310 88 360 95 S440 72 500 78 S580 54 640 60 L700 50" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 125 L700 70" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>PO status breakdown</h2><p>Spend by order stage</p></div><button class="more-button" (click)="poModalOpen.set(true)" aria-label="New PO">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="purchase.poBreakdown().gradient"><div class="donut-hole"><strong>{{ purchase.poBreakdown().total | currency:'INR':'symbol':'1.0-0' }}</strong><span>Total POs</span></div></div></div>
        <div class="breakdown-list">
          @for (item of purchase.poBreakdown().items; track item.label) {
            <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div>
          }
        </div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Procurement workspace</h2><p>Orders, requisitions, suppliers and receipts</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'orders'" (click)="activeTab.set('orders')">POs <span class="seg-count">{{ purchase.orders().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'requisitions'" (click)="activeTab.set('requisitions')">Requisitions <span class="seg-count">{{ purchase.requisitions().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'suppliers'" (click)="activeTab.set('suppliers')">Suppliers <span class="seg-count">{{ purchase.suppliers().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'receipts'" (click)="activeTab.set('receipts')">Receipts <span class="seg-count">{{ purchase.receipts().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search procurement..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="poModalOpen.set(true)">＋ New PO</button>
        </div>

        @if (activeTab() === 'orders') {
          <div class="table-scroll"><table><thead><tr><th>PO NUMBER</th><th>SUPPLIER</th><th>EXPECTED</th><th>AMOUNT</th><th>STATUS</th><th>GRN</th><th></th></tr></thead><tbody>
            @for (po of filteredOrders(); track po.id) {
              <tr>
                <td><strong class="reference">{{ po.poNumber }}</strong><small>{{ po.itemsCount }} items</small></td>
                <td>{{ po.supplier }}</td><td>{{ po.expectedDate | date:'dd MMM yyyy' }}</td>
                <td class="amount">{{ po.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                <td><span class="status" [class]="poStatusClass(po.status)"><i></i>{{ po.status }}</span></td>
                <td>@if (po.status !== 'Received' && po.status !== 'Cancelled') { <button class="text-button" (click)="receive(po.id)">Receive ↗</button> } @else { <span>Done</span> }</td>
                <td><button class="row-more" (click)="cyclePoStatus(po)" title="Advance status">•••</button></td>
              </tr>
            } @empty { <tr><td colspan="7" class="empty-cell">No purchase orders found.</td></tr> }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredOrders().length }} of {{ purchase.orders().length }} POs</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'requisitions') {
          <div class="table-scroll"><table><thead><tr><th>REQ #</th><th>DEPARTMENT</th><th>ITEMS</th><th>EST. COST</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (req of purchase.requisitions(); track req.id) {
              <tr>
                <td><strong class="reference">{{ req.reqNumber }}</strong><small>{{ req.date | date:'dd MMM' }}</small></td>
                <td>{{ req.department }}</td><td>{{ req.itemSummary }}</td>
                <td class="amount">{{ req.estimatedCost | currency:'INR':'symbol':'1.0-0' }}</td>
                <td><span class="status" [class.status-paid]="req.status === 'Converted' || req.status === 'Approved'" [class.status-pending]="req.status === 'Pending'"><i></i>{{ req.status }}</span></td>
                <td>@if (req.status !== 'Converted') { <button class="text-button" (click)="convertReq(req.id)">Convert → PO</button> } @else { <span>Converted</span> }</td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ purchase.requisitions().length }} requisitions</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'suppliers') {
          <div class="table-scroll"><table><thead><tr><th>SUPPLIER</th><th>CATEGORY</th><th>CITY</th><th>LEAD TIME</th><th>RATING</th></tr></thead><tbody>
            @for (s of purchase.suppliers(); track s.id) {
              <tr><td><strong class="reference">{{ s.name }}</strong><small>GSTIN: {{ s.gstin }}</small></td><td>{{ s.category }}</td><td>{{ s.city }}</td><td>{{ s.leadTimeDays }} days</td><td>{{ s.rating }} ★</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ purchase.suppliers().length }} suppliers</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'receipts') {
          <div class="table-scroll"><table><thead><tr><th>GRN #</th><th>PO #</th><th>SUPPLIER</th><th>DATE</th><th>ITEMS</th><th>STATUS</th></tr></thead><tbody>
            @for (r of purchase.receipts(); track r.id) {
              <tr><td><strong class="reference">{{ r.grnNumber }}</strong></td><td>{{ r.poNumber }}</td><td>{{ r.supplier }}</td><td>{{ r.date | date:'dd MMM yyyy' }}</td><td>{{ r.itemsReceived }}</td><td><span class="status status-paid"><i></i>{{ r.status }}</span></td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ purchase.receipts().length }} receipts</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Approvals and incoming deliveries</p></div><span class="alert-count">{{ purchase.actionItems().length }}</span></div>
        <div class="alert-list">
          @for (item of purchase.actionItems(); track item.title) {
            <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('orders')" aria-label="View">›</button></div>
          }
        </div>
        <button class="all-alerts" (click)="poModalOpen.set(true)">Create purchase order <span>→</span></button>
      </section>
    </div>

    @if (poModalOpen()) {
      <div class="modal-backdrop" (click)="poModalOpen.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New purchase order</h2><p>Issue a PO to an approved supplier.</p></div><button class="icon-button" (click)="poModalOpen.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submitPo()">
            <label>Supplier<select required [(ngModel)]="poForm.supplier" name="supplier">@for (s of purchase.suppliers(); track s.id) { <option [value]="s.name">{{ s.name }}</option> }</select></label>
            <div class="form-row"><label>Items count<input required type="number" min="1" [(ngModel)]="poForm.itemsCount" name="itemsCount" /></label><label>Expected date<input required type="date" [(ngModel)]="poForm.expectedDate" name="expectedDate" /></label></div>
            <label>Amount (₹)<input required type="number" min="1" [(ngModel)]="poForm.amount" name="amount" /></label>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="poModalOpen.set(false)">Cancel</button><button type="submit" class="button button-primary">Save PO</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class PurchasePageComponent {
  readonly purchase = inject(PurchaseDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<PurchaseTab>('orders');
  readonly poModalOpen = signal(false);
  readonly feedback = signal('');
  poForm = { supplier: 'Shree Components Pvt Ltd', itemsCount: 5, expectedDate: '2026-12-28', amount: 125000 };

  readonly filteredOrders = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.purchase.orders().filter(o => !q || o.poNumber.toLowerCase().includes(q) || o.supplier.toLowerCase().includes(q));
  });

  poStatusClass(status: PurchaseOrderStatus): string {
    if (status === 'Received') return 'status status-paid';
    if (status === 'Cancelled') return 'status status-overdue';
    if (status === 'Draft') return 'status status-pending';
    return 'status status-processing';
  }

  cyclePoStatus(po: PurchaseOrder): void {
    const cycle: PurchaseOrderStatus[] = ['Draft', 'Approved', 'Ordered', 'Received'];
    const next = cycle[(cycle.indexOf(po.status) + 1) % cycle.length];
    this.purchase.updateOrderStatus(po.id, next);
    this.feedback.set(`${po.poNumber} updated to ${next}.`);
  }

  convertReq(reqId: string): void {
    const po = this.purchase.convertRequisitionToPo(reqId);
    if (po) {
      this.activeTab.set('orders');
      this.feedback.set(`Converted requisition to ${po.poNumber}.`);
    }
  }

  receive(poId: string): void {
    const grn = this.purchase.receiveGoods(poId);
    if (grn) this.feedback.set(`Recorded ${grn.grnNumber} for ${grn.poNumber}.`);
  }

  submitPo(): void {
    if (!this.poForm.supplier || this.poForm.amount <= 0) return;
    this.purchase.addOrder({ ...this.poForm, itemsCount: Number(this.poForm.itemsCount), amount: Number(this.poForm.amount) });
    this.poModalOpen.set(false);
    this.activeTab.set('orders');
    this.feedback.set('New purchase order created.');
  }

  resetDemo(): void {
    this.purchase.resetDemoData();
    this.feedback.set('Purchase demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-purchase-orders',
      title: 'Purchase & Suppliers — PO Report',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['PO Number', 'Supplier', 'Date', 'Expected', 'Items', 'Amount', 'Status'],
      rows: this.purchase.orders().map(o => [o.poNumber, o.supplier, o.date, o.expectedDate, String(o.itemsCount), String(o.amount), o.status])
    });
  }
}
