import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ErpDataService } from '../../services/erp-data.service';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { Transaction } from '../../models/erp.models';

@Component({
  selector: 'erp-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> BUSINESS OVERVIEW</div>
        <h1>{{ ctx.greeting() }}, Ajit <span class="wave">✳</span></h1>
        <p>Here’s what’s happening across your business today.</p></div>
      <div class="heading-actions">
        <erp-export-menu label="Export report" (selected)="exportAs($event)" />
        <div class="hero-3d-badge" aria-hidden="true">
          <svg class="hero-3d-svg" viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="isoTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8ab7ff"/><stop offset="100%" stop-color="#3979e8"/></linearGradient>
              <linearGradient id="isoLeft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#286bd1"/><stop offset="100%" stop-color="#172640"/></linearGradient>
              <linearGradient id="isoRight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5a95f5"/><stop offset="100%" stop-color="#20aa83"/></linearGradient>
            </defs>
            <polygon points="32,6 56,19 32,32 8,19" fill="url(#isoTop)"/>
            <polygon points="8,19 32,32 32,57 8,44" fill="url(#isoLeft)"/>
            <polygon points="56,19 32,32 32,57 56,44" fill="url(#isoRight)"/>
            <polyline points="20,26 32,19 44,26" stroke="#ffffff" stroke-width="2" stroke-opacity="0.7" fill="none"/>
          </svg>
          <div class="hero-3d-copy"><strong>15 Modules Live</strong><span>3D Connected Suite</span></div>
        </div>
        <button class="button button-primary" (click)="openCreate()">＋ <span>New transaction</span></button>
      </div>
    </div>

    <div class="filter-row"><div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div><span class="updated-label"><i class="status-dot"></i> Updated just now</span></div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Total revenue</span><span class="metric-icon mint">↗</span></div><div class="metric-value">{{ data.totalRevenue() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">↗ 12.8%</span><span>vs. previous period</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Outstanding payments</span><span class="metric-icon amber">◷</span></div><div class="metric-value">{{ data.pendingAmount() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend negative">↑ 4.2%</span><span>needs attention</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Sales orders</span><span class="metric-icon blue">▤</span></div><div class="metric-value">1,284</div><div class="metric-foot"><span class="trend positive">↗ 8.6%</span><span>vs. previous period</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Inventory value</span><span class="metric-icon violet">▥</span></div><div class="metric-value">₹84.6L</div><div class="metric-foot"><span class="trend positive">↗ 3.1%</span><span>across 4 warehouses</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Revenue overview</h2><p>Revenue performance through the year</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Revenue</span><span><i class="legend-dot target-dot"></i> Target</span></div></div>
        <div class="chart-summary"><strong>₹24,86,500</strong><span class="trend positive">↗ 14.6%</span><span class="summary-caption">Total revenue this year</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹30L</span><span>₹20L</span><span>₹10L</span><span>₹0</span></div>
          <div class="chart-area">
            <div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Revenue trend line chart">
              <defs><linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 148 C35 140 45 125 78 132 S130 111 156 119 S205 87 234 101 S285 80 312 91 S360 55 390 71 S438 62 468 68 S520 37 546 52 S590 25 624 41 S670 18 700 24 L700 190 L0 190 Z" fill="url(#revenueFill)"/>
              <path d="M0 148 C35 140 45 125 78 132 S130 111 156 119 S205 87 234 101 S285 80 312 91 S360 55 390 71 S438 62 468 68 S520 37 546 52 S590 25 624 41 S670 18 700 24" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 158 C60 149 90 151 156 137 S245 128 312 117 S405 108 468 100 S570 84 624 77 S670 70 700 65" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
              <circle cx="546" cy="52" r="5" fill="#fff" stroke="#3979e8" stroke-width="3"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Business breakdown</h2><p>Revenue by business unit</p></div><button class="more-button" aria-label="More options">•••</button></div>
        <div class="donut-area"><div class="donut"><div class="donut-hole"><strong>₹24.8L</strong><span>Total revenue</span></div></div></div>
        <div class="breakdown-list">
          <div><i class="break-dot dot-one"></i><span>Wholesale</span><strong>48%</strong></div>
          <div><i class="break-dot dot-two"></i><span>Distribution</span><strong>29%</strong></div>
          <div><i class="break-dot dot-three"></i><span>Manufacturing</span><strong>15%</strong></div>
          <div><i class="break-dot dot-four"></i><span>Other</span><strong>8%</strong></div>
        </div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading transaction-heading"><div><h2>Recent transactions</h2><p>Keep track of your latest business activity</p></div><button class="text-button" (click)="showAll.set(!showAll())">{{ showAll() ? 'Show less' : 'View all' }} ↗</button></div>
        <div class="table-toolbar"><div class="table-search"><span>⌕</span><input placeholder="Search transactions..." [(ngModel)]="query"></div><select [(ngModel)]="statusFilter" aria-label="Filter by status"><option value="All">All status</option><option>Paid</option><option>Pending</option><option>Overdue</option><option>Processing</option></select></div>
        <div class="table-scroll"><table><thead><tr><th>REFERENCE</th><th>CUSTOMER / SUPPLIER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th><th></th></tr></thead><tbody>
          @for (tx of filteredTransactions(); track tx.id) {
            <tr><td><strong class="reference">{{ tx.reference }}</strong><small>{{ tx.type }}</small></td><td>{{ tx.customer }}</td><td>{{ tx.date | date:'dd MMM yyyy' }}</td><td class="amount">{{ tx.amount | currency:'INR':'symbol':'1.0-0' }}</td><td><span class="status" [class]="statusClass(tx.status)"><i></i>{{ tx.status }}</span></td><td><button class="row-more" (click)="cycleStatus(tx)" title="Change demo status">•••</button></td></tr>
          } @empty { <tr><td colspan="6" class="empty-cell">No transactions match your search.</td></tr> }
        </tbody></table></div>
        <div class="table-foot"><span>Showing {{ filteredTransactions().length }} of {{ data.transactions().length }} transactions</span><span class="demo-note">Demo data · Saved in this browser</span></div>
      </section>
      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Items that need your attention</p></div><span class="alert-count">4</span></div>
        <div class="alert-list">
          <div class="alert-item"><div class="alert-symbol alert-red">!</div><div><strong>Low stock alert</strong><p>8 products are below reorder level.</p><span>Inventory · 12 min ago</span></div><button>›</button></div>
          <div class="alert-item"><div class="alert-symbol alert-amber">₹</div><div><strong>Overdue payments</strong><p>₹4.18L pending from 6 customers.</p><span>Finance · 35 min ago</span></div><button>›</button></div>
          <div class="alert-item"><div class="alert-symbol alert-blue">✓</div><div><strong>Approvals pending</strong><p>3 purchase orders await approval.</p><span>Purchase · 1 hour ago</span></div><button>›</button></div>
          <div class="alert-item"><div class="alert-symbol alert-violet">▤</div><div><strong>Dispatch scheduled</strong><p>12 shipments are ready to dispatch.</p><span>Logistics · 2 hours ago</span><button>›</button></div></div>
        </div>
        <button class="all-alerts" (click)="alertMessage.set('All four alerts are sample prototype notifications.')">View all notifications <span>→</span></button>
        @if (alertMessage()) { <div class="inline-message">{{ alertMessage() }}</div> }
      </section>
    </div>

    @if (createOpen()) {
      <div class="modal-backdrop" (click)="closeCreate()">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New transaction</h2><p>Add a sample transaction to your dashboard.</p></div><button class="icon-button" (click)="closeCreate()">×</button></div>
          <form (ngSubmit)="createTransaction()">
            <label>Reference<input name="reference" [(ngModel)]="draft.reference" required placeholder="SO-2026-0843"></label>
            <label>Customer / Supplier<input name="customer" [(ngModel)]="draft.customer" required placeholder="Business name"></label>
            <div class="form-row"><label>Amount (₹)<input name="amount" type="number" min="1" [(ngModel)]="draft.amount" required></label><label>Type<select name="type" [(ngModel)]="draft.type"><option>Sales order</option><option>Purchase order</option><option>Invoice</option></select></label></div>
            <label>Status<select name="status" [(ngModel)]="draft.status"><option>Pending</option><option>Processing</option><option>Paid</option><option>Overdue</option></select></label>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="closeCreate()">Cancel</button><button type="submit" class="button button-primary">Save transaction</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class DashboardComponent {
  readonly data = inject(ErpDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  statusFilter = 'All';
  readonly showAll = signal(false);
  readonly createOpen = signal(false);
  readonly alertMessage = signal('');
  draft = { reference: '', customer: '', amount: 0, type: 'Sales order' as Transaction['type'], status: 'Pending' as Transaction['status'] };
  readonly filteredTransactions = computed(() => {
    const q = this.query.toLowerCase();
    const rows = this.data.transactions().filter(t =>
      (this.statusFilter === 'All' || t.status === this.statusFilter) &&
      (!q || [t.reference, t.customer, t.type].some(v => v.toLowerCase().includes(q)))
    );
    return this.showAll() ? rows : rows.slice(0, 5);
  });
  openCreate(): void { this.draft = { reference: `SO-2026-${String(843 + this.data.transactions().length).padStart(4, '0')}`, customer: '', amount: 0, type: 'Sales order', status: 'Pending' }; this.createOpen.set(true); }
  closeCreate(): void { this.createOpen.set(false); }
  createTransaction(): void {
    if (!this.draft.reference.trim() || !this.draft.customer.trim() || this.draft.amount <= 0) return;
    this.data.addTransaction({ id: crypto.randomUUID(), ...this.draft, date: new Date().toISOString().slice(0, 10) });
    this.closeCreate();
  }
  cycleStatus(tx: Transaction): void {
    const states: Transaction['status'][] = ['Pending', 'Processing', 'Paid', 'Overdue'];
    this.data.updateStatus(tx.id, states[(states.indexOf(tx.status) + 1) % states.length]);
  }
  statusClass(status: Transaction['status']): string { return `status status-${status.toLowerCase()}`; }
  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-transactions',
      title: 'Dashboard — Recent Transactions',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Reference', 'Customer', 'Date', 'Amount', 'Status', 'Type'],
      rows: this.data.transactions().map(t => [t.reference, t.customer, t.date, String(t.amount), t.status, t.type])
    });
  }
}
