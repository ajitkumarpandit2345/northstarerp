import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { FinanceDataService } from '../../services/finance-data.service';

type FinTab = 'journals' | 'accounts' | 'gst';

@Component({
  selector: 'erp-finance-gst-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> FINANCE &amp; TAX</div><h1>Finance &amp; GST</h1><p>Manage chart of accounts, journal vouchers, receivables, payables and GST filings.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export ledger" (selected)="exportAs($event)" /><button class="button button-primary" (click)="jvModal.set(true)">＋ <span>New journal</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Cash &amp; bank</span><span class="metric-icon mint">₹</span></div><div class="metric-value">{{ fin.cashBalance() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">↗ 8.2%</span><span>HDFC Current</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Net GST payable</span><span class="metric-icon amber">◷</span></div><div class="metric-value">{{ fin.netGstPayable() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend negative">Due 20th</span><span>after ITC credit</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Accounts receivable</span><span class="metric-icon blue">↗</span></div><div class="metric-value">{{ fin.receivables() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">Active</span><span>customer dues</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Accounts payable</span><span class="metric-icon violet">⇩</span></div><div class="metric-value">{{ fin.payables() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">On terms</span><span>vendor bills</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Cashflow &amp; tax overview</h2><p>Monthly net cashflow vs. target</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Cashflow</span><span><i class="legend-dot target-dot"></i> Target</span></div></div>
        <div class="chart-summary"><strong>{{ fin.cashBalance() | currency:'INR':'symbol':'1.0-0' }}</strong><span class="trend positive">↗ 11.5%</span><span class="summary-caption">Liquid balance ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹40L</span><span>₹30L</span><span>₹15L</span><span>₹0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Cashflow trend">
              <defs><linearGradient id="finFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 145 C65 130 120 118 180 122 S300 92 370 98 S500 66 570 72 L700 44 L700 190 L0 190 Z" fill="url(#finFill)"/>
              <path d="M0 145 C65 130 120 118 180 122 S300 92 370 98 S500 66 570 72 L700 44" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 155 L700 72" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Ledger breakdown</h2><p>Balance by account group</p></div><button class="more-button" (click)="jvModal.set(true)" aria-label="New journal">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="fin.ledgerBreakdown().gradient"><div class="donut-hole"><strong>{{ fin.ledgerBreakdown().total | currency:'INR':'symbol':'1.0-0' }}</strong><span>Total ledger</span></div></div></div>
        <div class="breakdown-list">@for (item of fin.ledgerBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Finance workspace</h2><p>Journal vouchers, chart of accounts and GST returns</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'journals'" (click)="activeTab.set('journals')">Journals <span class="seg-count">{{ fin.journals().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'accounts'" (click)="activeTab.set('accounts')">Accounts <span class="seg-count">{{ fin.accounts().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'gst'" (click)="activeTab.set('gst')">GST Returns <span class="seg-count">{{ fin.gstReturns().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search vouchers or accounts..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="jvModal.set(true)">＋ Journal</button>
        </div>

        @if (activeTab() === 'journals') {
          <div class="table-scroll"><table><thead><tr><th>VOUCHER</th><th>PARTICULARS</th><th>DEBIT / CREDIT</th><th>AMOUNT</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (jv of filteredJournals(); track jv.id) {
              <tr>
                <td><strong class="reference">{{ jv.voucherNumber }}</strong><small>{{ jv.date | date:'dd MMM yyyy' }}</small></td>
                <td>{{ jv.particulars }}</td>
                <td><strong class="reference">{{ jv.debitAccount }}</strong><small>Cr: {{ jv.creditAccount }}</small></td>
                <td class="amount">{{ jv.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                <td><span class="status" [class.status-paid]="jv.status === 'Posted'" [class.status-pending]="jv.status === 'Draft'"><i></i>{{ jv.status }}</span></td>
                <td>@if (jv.status === 'Draft') { <button class="text-button" (click)="post(jv.id)">Post ↗</button> } @else { <span>Posted</span> }</td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredJournals().length }} journal vouchers</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'accounts') {
          <div class="table-scroll"><table><thead><tr><th>CODE</th><th>ACCOUNT NAME</th><th>TYPE</th><th>BALANCE</th></tr></thead><tbody>
            @for (acc of fin.accounts(); track acc.id) {
              <tr><td><strong class="reference">{{ acc.code }}</strong></td><td>{{ acc.name }}</td><td>{{ acc.type }}</td><td class="amount">{{ acc.balance | currency:'INR':'symbol':'1.0-0' }}</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ fin.accounts().length }} ledger accounts</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'gst') {
          <div class="table-scroll"><table><thead><tr><th>RETURN</th><th>PERIOD</th><th>TAXABLE</th><th>GST</th><th>DUE DATE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (g of fin.gstReturns(); track g.id) {
              <tr>
                <td><strong class="reference">{{ g.returnName }}</strong></td><td>{{ g.period }}</td>
                <td>{{ g.taxableValue | currency:'INR':'symbol':'1.0-0' }}</td><td class="amount">{{ g.taxAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                <td>{{ g.dueDate | date:'dd MMM yyyy' }}</td>
                <td><span class="status" [class.status-paid]="g.status === 'Filed'" [class.status-processing]="g.status === 'Ready'" [class.status-pending]="g.status === 'Pending'"><i></i>{{ g.status }}</span></td>
                <td>@if (g.status !== 'Filed') { <button class="text-button" (click)="fileGst(g.id)">Mark Filed</button> } @else { <span>Done</span> }</td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ fin.gstReturns().length }} GST returns</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Tax filings and draft vouchers</p></div><span class="alert-count">{{ fin.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of fin.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('gst')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="jvModal.set(true)">Post journal entry <span>→</span></button>
      </section>
    </div>

    @if (jvModal()) {
      <div class="modal-backdrop" (click)="jvModal.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New journal entry</h2><p>Record a balanced double-entry voucher.</p></div><button class="icon-button" (click)="jvModal.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submitJv()">
            <label>Particulars<input required [(ngModel)]="form.particulars" name="particulars" placeholder="e.g. Monthly office rent" /></label>
            <div class="form-row">
              <label>Debit account<select [(ngModel)]="form.debitAccount" name="debit">@for (a of fin.accounts(); track a.id) { <option [value]="a.name">{{ a.name }}</option> }</select></label>
              <label>Credit account<select [(ngModel)]="form.creditAccount" name="credit">@for (a of fin.accounts(); track a.id) { <option [value]="a.name">{{ a.name }}</option> }</select></label>
            </div>
            <label>Amount (₹)<input required type="number" min="1" [(ngModel)]="form.amount" name="amount" /></label>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="jvModal.set(false)">Cancel</button><button type="submit" class="button button-primary">Post voucher</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class FinanceGstPageComponent {
  readonly fin = inject(FinanceDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<FinTab>('journals');
  readonly jvModal = signal(false);
  readonly feedback = signal('');
  form = { particulars: '', debitAccount: 'Operating Expenses', creditAccount: 'HDFC Current Account', amount: 45000 };

  readonly filteredJournals = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.fin.journals().filter(j => !q || j.voucherNumber.toLowerCase().includes(q) || j.particulars.toLowerCase().includes(q));
  });

  post(id: string): void {
    this.fin.postDraftJournal(id);
    this.feedback.set('Journal voucher posted.');
  }

  fileGst(id: string): void {
    this.fin.markGstFiled(id);
    this.feedback.set('GST return marked as Filed.');
  }

  submitJv(): void {
    if (!this.form.particulars.trim() || this.form.amount <= 0) return;
    this.fin.addJournal({ ...this.form, amount: Number(this.form.amount) });
    this.form.particulars = '';
    this.jvModal.set(false);
    this.activeTab.set('journals');
    this.feedback.set('Journal entry posted.');
  }

  resetDemo(): void {
    this.fin.resetDemoData();
    this.feedback.set('Finance demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-journals',
      title: 'Finance & GST — Journal Vouchers',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Voucher', 'Date', 'Particulars', 'Debit', 'Credit', 'Amount', 'Status'],
      rows: this.fin.journals().map(j => [j.voucherNumber, j.date, j.particulars, j.debitAccount, j.creditAccount, String(j.amount), j.status])
    });
  }
}
