import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { ManufacturingDataService } from '../../services/manufacturing-data.service';

type MfgTab = 'orders' | 'boms' | 'qc';

@Component({
  selector: 'erp-manufacturing-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> PRODUCTION &amp; QC</div><h1>Manufacturing</h1><p>Manage bills of materials, production work orders and quality checks.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export production" (selected)="exportAs($event)" /><button class="button button-primary" (click)="woModal.set(true)">＋ <span>New work order</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Units in plan</span><span class="metric-icon mint">⚙</span></div><div class="metric-value">{{ mfg.totalUnitsPlanned() }}</div><div class="metric-foot"><span class="trend positive">↗ 9.2%</span><span>scheduled output</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">QC pending batches</span><span class="metric-icon amber">!</span></div><div class="metric-value">{{ mfg.qcPendingCount() }}</div><div class="metric-foot"><span class="trend negative">Inspect</span><span>awaiting sign-off</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active work orders</span><span class="metric-icon blue">▤</span></div><div class="metric-value">{{ mfg.activeWoCount() }}</div><div class="metric-foot"><span class="trend positive">{{ mfg.boms().length }} BOMs</span><span>on shop floor</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">First-pass yield</span><span class="metric-icon violet">✓</span></div><div class="metric-value">98.4%</div><div class="metric-foot"><span class="trend positive">↗ 0.6%</span><span>quality benchmark</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Production output overview</h2><p>Monthly units produced vs. target</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Output</span><span><i class="legend-dot target-dot"></i> Target</span></div></div>
        <div class="chart-summary"><strong>{{ mfg.totalUnitsPlanned() }} units</strong><span class="trend positive">↗ 9.2%</span><span class="summary-caption">Batch volume ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>800</span><span>600</span><span>400</span><span>0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Production output trend">
              <defs><linearGradient id="mfgFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 140 C80 128 150 110 230 115 S360 88 440 94 S570 62 700 50 L700 190 L0 190 Z" fill="url(#mfgFill)"/>
              <path d="M0 140 C80 128 150 110 230 115 S360 88 440 94 S570 62 700 50" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 130 L700 72" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Work order status</h2><p>Batches by stage</p></div><button class="more-button" (click)="woModal.set(true)" aria-label="New work order">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="mfg.woBreakdown().gradient"><div class="donut-hole"><strong>{{ mfg.woBreakdown().total }}</strong><span>Work orders</span></div></div></div>
        <div class="breakdown-list">@for (item of mfg.woBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Shop floor workspace</h2><p>Work orders, BOMs and quality inspections</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'orders'" (click)="activeTab.set('orders')">Work Orders <span class="seg-count">{{ mfg.workOrders().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'boms'" (click)="activeTab.set('boms')">BOMs <span class="seg-count">{{ mfg.boms().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'qc'" (click)="activeTab.set('qc')">Quality <span class="seg-count">{{ mfg.qcChecks().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search work orders or BOMs..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="woModal.set(true)">＋ Work Order</button>
        </div>

        @if (activeTab() === 'orders') {
          <div class="table-scroll"><table><thead><tr><th>WORK ORDER</th><th>PRODUCT</th><th>QTY</th><th>DUE DATE</th><th>STATUS</th><th></th></tr></thead><tbody>
            @for (w of filteredOrders(); track w.id) {
              <tr>
                <td><strong class="reference">{{ w.woNumber }}</strong></td><td>{{ w.productName }}</td><td>{{ w.quantity }}</td><td>{{ w.dueDate | date:'dd MMM yyyy' }}</td>
                <td><span class="status" [class.status-paid]="w.status === 'Completed'" [class.status-pending]="w.status === 'Planned' || w.status === 'QC Pending'" [class.status-processing]="w.status === 'In Progress'"><i></i>{{ w.status }}</span></td>
                <td><button class="row-more" (click)="advance(w.id)" title="Advance work order">•••</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredOrders().length }} work orders</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'boms') {
          <div class="table-scroll"><table><thead><tr><th>BOM CODE</th><th>PRODUCT</th><th>COMPONENTS</th><th>STD. COST</th><th>REVISION</th></tr></thead><tbody>
            @for (b of mfg.boms(); track b.id) {
              <tr><td><strong class="reference">{{ b.bomCode }}</strong></td><td>{{ b.productName }}</td><td>{{ b.componentsCount }}</td><td class="amount">{{ b.standardCost | currency:'INR':'symbol':'1.0-0' }}</td><td>{{ b.revision }}</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ mfg.boms().length }} active BOMs</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'qc') {
          <div class="table-scroll"><table><thead><tr><th>QC #</th><th>WORK ORDER</th><th>PRODUCT</th><th>INSPECTOR</th><th>RESULT</th><th>ACTION</th></tr></thead><tbody>
            @for (q of mfg.qcChecks(); track q.id) {
              <tr><td><strong class="reference">{{ q.qcNumber }}</strong></td><td>{{ q.woNumber }}</td><td>{{ q.productName }}</td><td>{{ q.inspector }}</td><td><span class="status" [class.status-paid]="q.result === 'Pass'" [class.status-pending]="q.result === 'Pending'"><i></i>{{ q.result }}</span></td><td>@if (q.result === 'Pending') { <button class="text-button" (click)="passQc(q.id)">Mark Pass ↗</button> } @else { <span>Verified</span> }</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ mfg.qcChecks().length }} QC inspections</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>QC holds and floor schedule</p></div><span class="alert-count">{{ mfg.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of mfg.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('qc')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="woModal.set(true)">Schedule work order <span>→</span></button>
      </section>
    </div>

    @if (woModal()) {
      <div class="modal-backdrop" (click)="woModal.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New work order</h2><p>Schedule a production batch from an active BOM.</p></div><button class="icon-button" (click)="woModal.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submitWo()">
            <label>Product<select [(ngModel)]="form.productName" name="prod">@for (b of mfg.boms(); track b.id) { <option [value]="b.productName">{{ b.productName }}</option> }</select></label>
            <div class="form-row"><label>Quantity<input required type="number" min="1" [(ngModel)]="form.quantity" name="qty" /></label><label>Due date<input required type="date" [(ngModel)]="form.dueDate" name="due" /></label></div>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="woModal.set(false)">Cancel</button><button type="submit" class="button button-primary">Create work order</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class ManufacturingPageComponent {
  readonly mfg = inject(ManufacturingDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<MfgTab>('orders');
  readonly woModal = signal(false);
  readonly feedback = signal('');
  form = { productName: '3-Phase MCB 63A Assembly', quantity: 100, dueDate: '2026-12-30' };

  readonly filteredOrders = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.mfg.workOrders().filter(w => !q || w.woNumber.toLowerCase().includes(q) || w.productName.toLowerCase().includes(q));
  });

  advance(id: string): void {
    this.mfg.advanceWorkOrder(id);
    this.feedback.set('Work order status advanced.');
  }

  passQc(id: string): void {
    this.mfg.passQc(id);
    this.feedback.set('QC inspection marked as Pass.');
  }

  submitWo(): void {
    if (this.form.quantity <= 0) return;
    this.mfg.addWorkOrder({ ...this.form, quantity: Number(this.form.quantity) });
    this.woModal.set(false);
    this.activeTab.set('orders');
    this.feedback.set('New work order scheduled.');
  }

  resetDemo(): void {
    this.mfg.resetDemoData();
    this.feedback.set('Manufacturing demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-work-orders',
      title: 'Manufacturing — Work Orders',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['WO Number', 'Product', 'Quantity', 'Due Date', 'Status'],
      rows: this.mfg.workOrders().map(w => [w.woNumber, w.productName, String(w.quantity), w.dueDate, w.status])
    });
  }
}
