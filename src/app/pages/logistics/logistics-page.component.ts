import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { LogisticsDataService } from '../../services/logistics-data.service';

type LogTab = 'shipments' | 'routes';

@Component({
  selector: 'erp-logistics-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> DISPATCH &amp; FLEET</div><h1>Logistics &amp; Shipments</h1><p>Track dispatches, carrier routes, ETAs and delivery exceptions.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export shipments" (selected)="exportAs($event)" /><button class="button button-primary" (click)="modalOpen.set(true)">＋ <span>New dispatch</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">On-time delivery</span><span class="metric-icon mint">✓</span></div><div class="metric-value">96.0%</div><div class="metric-foot"><span class="trend positive">↗ 1.2%</span><span>carrier SLA</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Delayed shipments</span><span class="metric-icon amber">!</span></div><div class="metric-value">{{ log.delayedCount() }}</div><div class="metric-foot"><span class="trend negative">Alert</span><span>needs carrier follow-up</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">In-transit</span><span class="metric-icon blue">⇢</span></div><div class="metric-value">{{ log.inTransitCount() }}</div><div class="metric-foot"><span class="trend positive">{{ log.routes().length }} routes</span><span>active corridors</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Freight spend</span><span class="metric-icon violet">₹</span></div><div class="metric-value">{{ log.totalFreight() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">Optimal</span><span>per-shipment avg</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Dispatch volume overview</h2><p>Monthly consignments vs. SLA target</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Dispatches</span><span><i class="legend-dot target-dot"></i> Target</span></div></div>
        <div class="chart-summary"><strong>{{ log.shipments().length }} active</strong><span class="trend positive">96% on-time</span><span class="summary-caption">Consignments ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>120</span><span>90</span><span>60</span><span>0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Dispatch volume trend">
              <defs><linearGradient id="logFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 148 C80 132 160 116 240 120 S390 92 470 98 S600 66 700 54 L700 190 L0 190 Z" fill="url(#logFill)"/>
              <path d="M0 148 C80 132 160 116 240 120 S390 92 470 98 S600 66 700 54" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 138 L700 78" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Shipment status</h2><p>Consignments by stage</p></div><button class="more-button" (click)="modalOpen.set(true)" aria-label="New dispatch">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="log.shipmentBreakdown().gradient"><div class="donut-hole"><strong>{{ log.shipmentBreakdown().total }}</strong><span>Shipments</span></div></div></div>
        <div class="breakdown-list">@for (item of log.shipmentBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Logistics workspace</h2><p>Active shipments and carrier routes</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'shipments'" (click)="activeTab.set('shipments')">Shipments <span class="seg-count">{{ log.shipments().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'routes'" (click)="activeTab.set('routes')">Routes <span class="seg-count">{{ log.routes().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search tracking or customer..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="modalOpen.set(true)">＋ Dispatch</button>
        </div>

        @if (activeTab() === 'shipments') {
          <div class="table-scroll"><table><thead><tr><th>TRACKING</th><th>CUSTOMER / ROUTE</th><th>CARRIER</th><th>ETA</th><th>FREIGHT</th><th>STATUS</th><th></th></tr></thead><tbody>
            @for (s of filteredShipments(); track s.id) {
              <tr>
                <td><strong class="reference">{{ s.trackingNumber }}</strong><small>{{ s.orderRef }}</small></td>
                <td><strong class="reference">{{ s.customer }}</strong><small>{{ s.route }}</small></td>
                <td>{{ s.carrier }}</td><td>{{ s.eta | date:'dd MMM yyyy' }}</td>
                <td class="amount">{{ s.freightCost | currency:'INR':'symbol':'1.0-0' }}</td>
                <td><span class="status" [class.status-paid]="s.status === 'Delivered'" [class.status-overdue]="s.status === 'Delayed'" [class.status-pending]="s.status === 'Ready'" [class.status-processing]="s.status === 'In Transit'"><i></i>{{ s.status }}</span></td>
                <td><button class="row-more" (click)="advance(s.id)" title="Advance status">•••</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredShipments().length }} shipments</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'routes') {
          <div class="table-scroll"><table><thead><tr><th>CORRIDOR</th><th>CARRIER</th><th>AVG TRANSIT</th><th>ON-TIME SLA</th></tr></thead><tbody>
            @for (r of log.routes(); track r.id) {
              <tr><td><strong class="reference">{{ r.corridor }}</strong></td><td>{{ r.carrier }}</td><td>{{ r.avgTransitDays }} day(s)</td><td><span class="status status-paid"><i></i>{{ r.onTimePct }}%</span></td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ log.routes().length }} active corridors</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Delivery exceptions and gates</p></div><span class="alert-count">{{ log.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of log.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('shipments')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="modalOpen.set(true)">Schedule dispatch <span>→</span></button>
      </section>
    </div>

    @if (modalOpen()) {
      <div class="modal-backdrop" (click)="modalOpen.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New dispatch</h2><p>Book a consignment with an approved carrier.</p></div><button class="icon-button" (click)="modalOpen.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submit()">
            <div class="form-row"><label>Order ref<input required [(ngModel)]="form.orderRef" name="orderRef" /></label><label>Customer<input required [(ngModel)]="form.customer" name="customer" /></label></div>
            <div class="form-row"><label>Route<input required [(ngModel)]="form.route" name="route" /></label><label>Carrier<input required [(ngModel)]="form.carrier" name="carrier" /></label></div>
            <div class="form-row"><label>Freight (₹)<input required type="number" min="1" [(ngModel)]="form.freightCost" name="freight" /></label><label>ETA<input required type="date" [(ngModel)]="form.eta" name="eta" /></label></div>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="modalOpen.set(false)">Cancel</button><button type="submit" class="button button-primary">Create dispatch</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class LogisticsPageComponent {
  readonly log = inject(LogisticsDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<LogTab>('shipments');
  readonly modalOpen = signal(false);
  readonly feedback = signal('');
  form = { orderRef: 'SO-2026-0843', customer: 'Aarav Distributors', route: 'Mumbai → Pune', carrier: 'BlueDart Surface', freightCost: 7200, eta: '2026-12-24' };

  readonly filteredShipments = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.log.shipments().filter(s => !q || s.trackingNumber.toLowerCase().includes(q) || s.customer.toLowerCase().includes(q));
  });

  advance(id: string): void {
    this.log.advanceStatus(id);
    this.feedback.set('Shipment status updated.');
  }

  submit(): void {
    if (!this.form.customer.trim()) return;
    this.log.addShipment({ ...this.form, freightCost: Number(this.form.freightCost) });
    this.modalOpen.set(false);
    this.feedback.set('New dispatch created.');
  }

  resetDemo(): void {
    this.log.resetDemoData();
    this.feedback.set('Logistics demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-shipments',
      title: 'Logistics & Shipments Report',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Tracking', 'Order', 'Customer', 'Route', 'Carrier', 'Freight', 'ETA', 'Status'],
      rows: this.log.shipments().map(s => [s.trackingNumber, s.orderRef, s.customer, s.route, s.carrier, String(s.freightCost), s.eta, s.status])
    });
  }
}
