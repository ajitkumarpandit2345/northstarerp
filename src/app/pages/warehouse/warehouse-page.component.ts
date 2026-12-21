import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { WarehouseDataService } from '../../services/warehouse-data.service';

type WhTab = 'tasks' | 'locations' | 'transfers';

@Component({
  selector: 'erp-warehouse-page',
  standalone: true,
  imports: [DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> WAREHOUSE OPS</div><h1>Warehouse &amp; Bins</h1><p>Monitor warehouse capacity, pick &amp; pack tasks and inter-hub transfers.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export tasks" (selected)="exportAs($event)" /><button class="button button-primary" (click)="transferModal.set(true)">＋ <span>New transfer</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Avg. capacity used</span><span class="metric-icon mint">▥</span></div><div class="metric-value">{{ wh.avgUtilization() }}%</div><div class="metric-foot"><span class="trend positive">Optimal</span><span>across 4 hubs</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Pending pick/pack</span><span class="metric-icon amber">◷</span></div><div class="metric-value">{{ wh.pendingPickCount() }}</div><div class="metric-foot"><span class="trend negative">Active</span><span>floor queue</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active warehouses</span><span class="metric-icon blue">▤</span></div><div class="metric-value">{{ wh.locations().length }}</div><div class="metric-foot"><span class="trend positive">1,130</span><span>total bins</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Transfers in transit</span><span class="metric-icon violet">⇄</span></div><div class="metric-value">{{ wh.inTransitCount() }}</div><div class="metric-foot"><span class="trend positive">On schedule</span><span>inter-hub moves</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Fulfillment throughput</h2><p>Daily picked &amp; packed orders vs. SLA target</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Picked</span><span><i class="legend-dot target-dot"></i> SLA</span></div></div>
        <div class="chart-summary"><strong>96.4%</strong><span class="trend positive">↗ 2.1%</span><span class="summary-caption">On-time dispatch SLA ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>100%</span><span>75%</span><span>50%</span><span>0%</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Warehouse throughput">
              <defs><linearGradient id="whFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 120 C70 105 140 92 210 98 S350 75 430 82 S570 54 700 45 L700 190 L0 190 Z" fill="url(#whFill)"/>
              <path d="M0 120 C70 105 140 92 210 98 S350 75 430 82 S570 54 700 45" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 80 L700 80" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Hub utilization</h2><p>Occupied bins by location</p></div><button class="more-button" (click)="transferModal.set(true)" aria-label="New transfer">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="wh.hubBreakdown().gradient"><div class="donut-hole"><strong>{{ wh.hubBreakdown().total }}</strong><span>Bins used</span></div></div></div>
        <div class="breakdown-list">@for (item of wh.hubBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Warehouse workspace</h2><p>Pick &amp; pack tasks, bins and transfers</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'tasks'" (click)="activeTab.set('tasks')">Pick &amp; Pack <span class="seg-count">{{ wh.tasks().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'locations'" (click)="activeTab.set('locations')">Locations <span class="seg-count">{{ wh.locations().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'transfers'" (click)="activeTab.set('transfers')">Transfers <span class="seg-count">{{ wh.transfers().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search tasks or hubs..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="transferModal.set(true)">＋ Transfer</button>
        </div>

        @if (activeTab() === 'tasks') {
          <div class="table-scroll"><table><thead><tr><th>TASK</th><th>ORDER REF</th><th>WAREHOUSE / BIN</th><th>ITEMS</th><th>STATUS</th><th></th></tr></thead><tbody>
            @for (t of filteredTasks(); track t.id) {
              <tr>
                <td><strong class="reference">{{ t.taskNumber }}</strong></td><td>{{ t.orderRef }}</td>
                <td><strong class="reference">{{ t.warehouse }}</strong><small>Bin {{ t.bin }}</small></td>
                <td>{{ t.itemsCount }}</td>
                <td><span class="status" [class.status-paid]="t.status === 'Dispatched'" [class.status-pending]="t.status === 'Pending'" [class.status-processing]="t.status === 'Picking' || t.status === 'Packed'"><i></i>{{ t.status }}</span></td>
                <td><button class="row-more" (click)="advanceTask(t.id)" title="Advance status">•••</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredTasks().length }} pick/pack tasks</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'locations') {
          <div class="table-scroll"><table><thead><tr><th>HUB CODE</th><th>NAME</th><th>CITY</th><th>BINS USED</th><th>UTILIZATION</th></tr></thead><tbody>
            @for (l of wh.locations(); track l.id) {
              <tr><td><strong class="reference">{{ l.code }}</strong></td><td>{{ l.name }}</td><td>{{ l.city }}</td><td>{{ l.binsUsed }} / {{ l.binsTotal }}</td><td><span class="status" [class.status-paid]="l.utilizationPct < 80" [class.status-pending]="l.utilizationPct >= 80"><i></i>{{ l.utilizationPct }}%</span></td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ wh.locations().length }} active warehouses</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'transfers') {
          <div class="table-scroll"><table><thead><tr><th>TRANSFER #</th><th>ROUTE</th><th>ITEMS</th><th>DATE</th><th>STATUS</th><th></th></tr></thead><tbody>
            @for (tr of wh.transfers(); track tr.id) {
              <tr>
                <td><strong class="reference">{{ tr.transferNumber }}</strong></td>
                <td>{{ tr.fromHub }} → {{ tr.toHub }}</td><td>{{ tr.itemsCount }}</td><td>{{ tr.date | date:'dd MMM yyyy' }}</td>
                <td><span class="status" [class.status-paid]="tr.status === 'Completed'" [class.status-pending]="tr.status === 'Requested'" [class.status-processing]="tr.status === 'In Transit'"><i></i>{{ tr.status }}</span></td>
                <td><button class="row-more" (click)="wh.advanceTransfer(tr.id)" title="Advance transfer">•••</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ wh.transfers().length }} transfers</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Floor &amp; capacity alerts</p></div><span class="alert-count">{{ wh.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of wh.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('tasks')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="transferModal.set(true)">Schedule stock transfer <span>→</span></button>
      </section>
    </div>

    @if (transferModal()) {
      <div class="modal-backdrop" (click)="transferModal.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New stock transfer</h2><p>Move inventory between warehouse hubs.</p></div><button class="icon-button" (click)="transferModal.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submitTransfer()">
            <div class="form-row">
              <label>From hub<select [(ngModel)]="form.fromHub" name="fromHub">@for (l of wh.locations(); track l.id) { <option [value]="l.name">{{ l.name }}</option> }</select></label>
              <label>To hub<select [(ngModel)]="form.toHub" name="toHub">@for (l of wh.locations(); track l.id) { <option [value]="l.name">{{ l.name }}</option> }</select></label>
            </div>
            <label>Items count<input required type="number" min="1" [(ngModel)]="form.itemsCount" name="itemsCount" /></label>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="transferModal.set(false)">Cancel</button><button type="submit" class="button button-primary">Create transfer</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class WarehousePageComponent {
  readonly wh = inject(WarehouseDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<WhTab>('tasks');
  readonly transferModal = signal(false);
  readonly feedback = signal('');
  form = { fromHub: 'Mumbai Central Hub', toHub: 'Pune Plant Store', itemsCount: 25 };

  readonly filteredTasks = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.wh.tasks().filter(t => !q || t.taskNumber.toLowerCase().includes(q) || t.orderRef.toLowerCase().includes(q) || t.warehouse.toLowerCase().includes(q));
  });

  advanceTask(id: string): void {
    this.wh.advancePickTask(id);
    this.feedback.set('Pick/pack task status updated.');
  }

  submitTransfer(): void {
    if (this.form.fromHub === this.form.toHub) return;
    this.wh.createTransfer({ ...this.form, itemsCount: Number(this.form.itemsCount) });
    this.transferModal.set(false);
    this.activeTab.set('transfers');
    this.feedback.set('Stock transfer requested.');
  }

  resetDemo(): void {
    this.wh.resetDemoData();
    this.feedback.set('Warehouse demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-warehouse-tasks',
      title: 'Warehouse & Bins — Pick & Pack Tasks',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Task', 'Order Ref', 'Warehouse', 'Bin', 'Items', 'Status'],
      rows: this.wh.tasks().map(t => [t.taskNumber, t.orderRef, t.warehouse, t.bin, String(t.itemsCount), t.status])
    });
  }
}
