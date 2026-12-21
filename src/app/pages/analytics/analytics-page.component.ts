import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SavedReport } from '../../models/analytics.models';
import { AnalyticsDataService } from '../../services/analytics-data.service';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';

type AnTab = 'reports' | 'kpis';

@Component({
  selector: 'erp-analytics-page',
  standalone: true,
  imports: [DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> BUSINESS INTELLIGENCE</div><h1>Analytics &amp; Reports</h1><p>Executive reports, regional trends and cross-module KPIs.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export report" (selected)="exportAs($event)" /><button class="button button-primary" (click)="modalOpen.set(true)">＋ <span>New report</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Gross margin</span><span class="metric-icon mint">↗</span></div><div class="metric-value">31.4%</div><div class="metric-foot"><span class="trend positive">↗ 2.3%</span><span>vs. previous period</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Avg. order value</span><span class="metric-icon amber">₹</span></div><div class="metric-value">₹2.58L</div><div class="metric-foot"><span class="trend positive">↗ 5.1%</span><span>B2B orders</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Inventory turnover</span><span class="metric-icon blue">▤</span></div><div class="metric-value">6.8×</div><div class="metric-foot"><span class="trend positive">Healthy</span><span>annualized rate</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Saved reports</span><span class="metric-icon violet">◫</span></div><div class="metric-value">{{ an.reports().length }}</div><div class="metric-foot"><span class="trend positive">Auto-run</span><span>scheduled packs</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Revenue vs. margin trend</h2><p>Monthly profitability across business units</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Margin %</span><span><i class="legend-dot target-dot"></i> Target</span></div></div>
        <div class="chart-summary"><strong>31.4%</strong><span class="trend positive">↗ 2.3%</span><span class="summary-caption">Blended gross margin ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>40%</span><span>30%</span><span>20%</span><span>0%</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Margin trend">
              <defs><linearGradient id="anFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 135 C80 120 160 112 240 116 S390 88 470 94 S600 66 700 58 L700 190 L0 190 Z" fill="url(#anFill)"/>
              <path d="M0 135 C80 120 160 112 240 116 S390 88 470 94 S600 66 700 58" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 100 L700 85" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Revenue by region</h2><p>Share across territories</p></div><button class="more-button" (click)="modalOpen.set(true)" aria-label="New report">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="an.regionBreakdown().gradient"><div class="donut-hole"><strong>100%</strong><span>Regional mix</span></div></div></div>
        <div class="breakdown-list">@for (item of an.regionBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Reports workspace</h2><p>Saved management packs and regional KPIs</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'reports'" (click)="activeTab.set('reports')">Reports <span class="seg-count">{{ an.reports().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'kpis'" (click)="activeTab.set('kpis')">Regional KPIs <span class="seg-count">{{ an.kpis().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search reports..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="modalOpen.set(true)">＋ Report</button>
        </div>

        @if (activeTab() === 'reports') {
          <div class="table-scroll"><table><thead><tr><th>REPORT NAME</th><th>MODULE</th><th>FREQUENCY</th><th>LAST RUN</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (r of filteredReports(); track r.id) {
              <tr>
                <td><strong class="reference">{{ r.name }}</strong></td><td>{{ r.module }}</td><td>{{ r.frequency }}</td><td>{{ r.lastRun | date:'dd MMM yyyy' }}</td>
                <td><span class="status" [class.status-paid]="r.status === 'Ready'" [class.status-processing]="r.status === 'Scheduled'"><i></i>{{ r.status }}</span></td>
                <td><button class="text-button" (click)="run(r.id)">Run ↗</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredReports().length }} saved reports</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'kpis') {
          <div class="table-scroll"><table><thead><tr><th>REGION</th><th>ACTUAL SHARE</th><th>TARGET</th><th>VARIANCE</th></tr></thead><tbody>
            @for (k of an.kpis(); track k.id) {
              <tr><td><strong class="reference">{{ k.department }}</strong></td><td>{{ k.revenueSharePct }}%</td><td>{{ k.targetPct }}%</td><td><span class="status" [class.status-paid]="!k.variance.startsWith('-')" [class.status-pending]="k.variance.startsWith('-')"><i></i>{{ k.variance }}</span></td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ an.kpis().length }} regional benchmarks</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Scheduled packs and insights</p></div><span class="alert-count">{{ an.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of an.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('reports')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="modalOpen.set(true)">Create custom report <span>→</span></button>
      </section>
    </div>

    @if (modalOpen()) {
      <div class="modal-backdrop" (click)="modalOpen.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New report</h2><p>Schedule a management report across ERP modules.</p></div><button class="icon-button" (click)="modalOpen.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submit()">
            <label>Report name<input required [(ngModel)]="form.name" name="name" placeholder="e.g. Q4 Margin by SKU" /></label>
            <div class="form-row">
              <label>Module<select [(ngModel)]="form.module" name="mod"><option>CRM & Sales</option><option>Finance & GST</option><option>Inventory</option><option>Manufacturing</option></select></label>
              <label>Frequency<select [(ngModel)]="form.frequency" name="freq"><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label>
            </div>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="modalOpen.set(false)">Cancel</button><button type="submit" class="button button-primary">Save report</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class AnalyticsPageComponent {
  readonly an = inject(AnalyticsDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<AnTab>('reports');
  readonly modalOpen = signal(false);
  readonly feedback = signal('');
  form = { name: '', module: 'CRM & Sales', frequency: 'Weekly' as SavedReport['frequency'] };

  readonly filteredReports = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.an.reports().filter(r => !q || r.name.toLowerCase().includes(q) || r.module.toLowerCase().includes(q));
  });

  run(id: string): void {
    this.an.runReport(id);
    this.feedback.set('Report refreshed.');
  }

  submit(): void {
    if (!this.form.name.trim()) return;
    this.an.addReport({ ...this.form });
    this.form.name = '';
    this.modalOpen.set(false);
    this.feedback.set('New report scheduled.');
  }

  resetDemo(): void {
    this.an.resetDemoData();
    this.feedback.set('Analytics demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-analytics-reports',
      title: 'Analytics & Management Reports',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Report', 'Module', 'Frequency', 'Last Run', 'Status'],
      rows: this.an.reports().map(r => [r.name, r.module, r.frequency, r.lastRun, r.status])
    });
  }
}
