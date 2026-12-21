import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Department } from '../../models/hr.models';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { HrDataService } from '../../services/hr-data.service';

type HrTab = 'employees' | 'leaves' | 'payroll';

@Component({
  selector: 'erp-hr-payroll-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> PEOPLE &amp; PAYROLL</div><h1>HR &amp; Payroll</h1><p>Manage employee directory, leave approvals and monthly payroll runs.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export payroll" (selected)="exportAs($event)" /><button class="button button-primary" (click)="empModal.set(true)">＋ <span>Add employee</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Total headcount</span><span class="metric-icon mint">♙</span></div><div class="metric-value">{{ hr.employees().length }}</div><div class="metric-foot"><span class="trend positive">↗ 100%</span><span>active roster</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Pending leaves</span><span class="metric-icon amber">◷</span></div><div class="metric-value">{{ hr.pendingLeavesCount() }}</div><div class="metric-foot"><span class="trend negative">Review</span><span>awaiting approval</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Monthly net payroll</span><span class="metric-icon blue">₹</span></div><div class="metric-value">{{ hr.monthlyPayroll() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">{{ hr.payrollProcessed() ? 'Processed' : 'Ready' }}</span><span>Dec 2026 cycle</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Attendance rate</span><span class="metric-icon violet">✓</span></div><div class="metric-value">96.2%</div><div class="metric-foot"><span class="trend positive">↗ 1.4%</span><span>this month</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Payroll cost trend</h2><p>Monthly net salary payout vs. budget</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Payout</span><span><i class="legend-dot target-dot"></i> Budget</span></div></div>
        <div class="chart-summary"><strong>{{ hr.monthlyPayroll() | currency:'INR':'symbol':'1.0-0' }}</strong><span class="trend positive">On budget</span><span class="summary-caption">Monthly run ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹8L</span><span>₹6L</span><span>₹4L</span><span>₹0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Payroll trend">
              <defs><linearGradient id="hrFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 120 L200 118 L400 108 L550 105 L700 96 L700 190 L0 190 Z" fill="url(#hrFill)"/>
              <path d="M0 120 L200 118 L400 108 L550 105 L700 96" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 95 L700 85" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Department split</h2><p>Employees by team</p></div><button class="more-button" (click)="empModal.set(true)" aria-label="Add employee">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="hr.deptBreakdown().gradient"><div class="donut-hole"><strong>{{ hr.deptBreakdown().total }}</strong><span>Employees</span></div></div></div>
        <div class="breakdown-list">@for (item of hr.deptBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>HR workspace</h2><p>Employees, leave requests and payroll status</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'employees'" (click)="activeTab.set('employees')">Employees <span class="seg-count">{{ hr.employees().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'leaves'" (click)="activeTab.set('leaves')">Leaves <span class="seg-count">{{ hr.leaves().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'payroll'" (click)="activeTab.set('payroll')">Payroll</button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search employees..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="runPayroll()">{{ hr.payrollProcessed() ? '✓ Payroll Run' : 'Run Dec Payroll' }}</button>
        </div>

        @if (activeTab() === 'employees') {
          <div class="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>MONTHLY NET</th><th>STATUS</th></tr></thead><tbody>
            @for (e of filteredEmployees(); track e.id) {
              <tr><td><strong class="reference">{{ e.name }}</strong><small>{{ e.empCode }} · {{ e.role }}</small></td><td>{{ e.department }}</td><td class="amount">{{ e.monthlyNet | currency:'INR':'symbol':'1.0-0' }}</td><td><span class="status" [class.status-paid]="e.status === 'Active'" [class.status-pending]="e.status === 'On Leave'"><i></i>{{ e.status }}</span></td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredEmployees().length }} employees</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'leaves') {
          <div class="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>TYPE</th><th>FROM</th><th>DAYS</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (l of hr.leaves(); track l.id) {
              <tr><td><strong class="reference">{{ l.employeeName }}</strong><small>{{ l.department }}</small></td><td>{{ l.leaveType }}</td><td>{{ l.fromDate | date:'dd MMM yyyy' }}</td><td>{{ l.days }}</td><td><span class="status" [class.status-paid]="l.status === 'Approved'" [class.status-pending]="l.status === 'Pending'"><i></i>{{ l.status }}</span></td><td>@if (l.status === 'Pending') { <button class="text-button" (click)="approve(l.id)">Approve ↗</button> } @else { <span>Done</span> }</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ hr.leaves().length }} leave requests</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'payroll') {
          <div class="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>GROSS (EST.)</th><th>PF / TDS</th><th>NET PAY</th><th>STATUS</th></tr></thead><tbody>
            @for (e of hr.employees(); track e.id) {
              <tr><td><strong class="reference">{{ e.name }}</strong><small>{{ e.empCode }}</small></td><td>{{ (e.monthlyNet * 1.15) | currency:'INR':'symbol':'1.0-0' }}</td><td>{{ (e.monthlyNet * 0.15) | currency:'INR':'symbol':'1.0-0' }}</td><td class="amount">{{ e.monthlyNet | currency:'INR':'symbol':'1.0-0' }}</td><td><span class="status" [class.status-paid]="hr.payrollProcessed()" [class.status-pending]="!hr.payrollProcessed()"><i></i>{{ hr.payrollProcessed() ? 'Paid' : 'Pending' }}</span></td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Total Net: {{ hr.monthlyPayroll() | currency:'INR':'symbol':'1.0-0' }}</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Leave approvals and payroll</p></div><span class="alert-count">{{ hr.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of hr.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('leaves')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="runPayroll()">Process December payroll <span>→</span></button>
      </section>
    </div>

    @if (empModal()) {
      <div class="modal-backdrop" (click)="empModal.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>Add employee</h2><p>Onboard a team member to the HR roster.</p></div><button class="icon-button" (click)="empModal.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submitEmp()">
            <div class="form-row"><label>Full name<input required [(ngModel)]="form.name" name="name" /></label><label>Role<input required [(ngModel)]="form.role" name="role" /></label></div>
            <div class="form-row"><label>Department<select [(ngModel)]="form.department" name="dept"><option>Operations</option><option>Sales</option><option>Finance</option><option>Engineering</option></select></label><label>Monthly net (₹)<input required type="number" min="1" [(ngModel)]="form.monthlyNet" name="net" /></label></div>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="empModal.set(false)">Cancel</button><button type="submit" class="button button-primary">Save employee</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class HrPayrollPageComponent {
  readonly hr = inject(HrDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<HrTab>('employees');
  readonly empModal = signal(false);
  readonly feedback = signal('');
  form = { name: '', role: '', department: 'Operations' as Department, monthlyNet: 75000 };

  readonly filteredEmployees = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.hr.employees().filter(e => !q || e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q));
  });

  approve(id: string): void {
    this.hr.approveLeave(id);
    this.feedback.set('Leave request approved.');
  }

  runPayroll(): void {
    this.hr.runPayroll();
    this.activeTab.set('payroll');
    this.feedback.set('December 2026 payroll processed.');
  }

  submitEmp(): void {
    if (!this.form.name.trim() || !this.form.role.trim()) return;
    this.hr.addEmployee({ ...this.form, monthlyNet: Number(this.form.monthlyNet) });
    this.form.name = '';
    this.form.role = '';
    this.empModal.set(false);
    this.feedback.set('Employee added to directory.');
  }

  resetDemo(): void {
    this.hr.resetDemoData();
    this.feedback.set('HR & Payroll demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-payroll',
      title: 'HR & Payroll — Employee Roster',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Code', 'Name', 'Role', 'Department', 'Monthly Net', 'Status'],
      rows: this.hr.employees().map(e => [e.empCode, e.name, e.role, e.department, String(e.monthlyNet), e.status])
    });
  }
}
