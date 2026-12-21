import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { ProjectsDataService } from '../../services/projects-data.service';

type PrjTab = 'projects' | 'tasks';

@Component({
  selector: 'erp-projects-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> DELIVERY &amp; BUDGETS</div><h1>Projects &amp; Tasks</h1><p>Track project milestones, budgets, resource allocation and deliverables.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export projects" (selected)="exportAs($event)" /><button class="button button-primary" (click)="modalOpen.set(true)">＋ <span>New project</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active projects</span><span class="metric-icon mint">▧</span></div><div class="metric-value">{{ prj.activeCount() }}</div><div class="metric-foot"><span class="trend positive">On track</span><span>in delivery</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">At-risk milestones</span><span class="metric-icon amber">!</span></div><div class="metric-value">{{ prj.atRiskCount() }}</div><div class="metric-foot"><span class="trend negative">Attention</span><span>budget threshold</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Total budget</span><span class="metric-icon blue">₹</span></div><div class="metric-value">{{ prj.totalBudget() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">83%</span><span>allocated</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Open tasks</span><span class="metric-icon violet">✓</span></div><div class="metric-value">{{ prj.openTasksCount() }}</div><div class="metric-foot"><span class="trend positive">{{ prj.tasks().length }} total</span><span>in sprint</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Budget burn vs. plan</h2><p>Cumulative project spend against baseline</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Actual</span><span><i class="legend-dot target-dot"></i> Planned</span></div></div>
        <div class="chart-summary"><strong>{{ prj.totalBudget() | currency:'INR':'symbol':'1.0-0' }}</strong><span class="trend positive">83% utilized</span><span class="summary-caption">Portfolio budget ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹12L</span><span>₹8L</span><span>₹4L</span><span>₹0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Project budget burn">
              <defs><linearGradient id="prjFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 160 L180 138 L360 112 L540 86 L700 62 L700 190 L0 190 Z" fill="url(#prjFill)"/>
              <path d="M0 160 L180 138 L360 112 L540 86 L700 62" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 160 L700 68" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Task status</h2><p>Deliverables by stage</p></div><button class="more-button" (click)="modalOpen.set(true)" aria-label="New project">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="prj.taskBreakdown().gradient"><div class="donut-hole"><strong>{{ prj.taskBreakdown().total }}</strong><span>Tasks</span></div></div></div>
        <div class="breakdown-list">@for (item of prj.taskBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Projects workspace</h2><p>Portfolio initiatives and task milestones</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'projects'" (click)="activeTab.set('projects')">Projects <span class="seg-count">{{ prj.projects().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'tasks'" (click)="activeTab.set('tasks')">Tasks <span class="seg-count">{{ prj.tasks().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search projects or owners..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="modalOpen.set(true)">＋ Project</button>
        </div>

        @if (activeTab() === 'projects') {
          <div class="table-scroll"><table><thead><tr><th>PROJECT</th><th>OWNER</th><th>BUDGET</th><th>PROGRESS</th><th>DUE</th><th>STATUS</th></tr></thead><tbody>
            @for (p of filteredProjects(); track p.id) {
              <tr>
                <td><strong class="reference">{{ p.name }}</strong><small>{{ p.code }}</small></td>
                <td>{{ p.owner }}</td>
                <td class="amount">{{ p.budget | currency:'INR':'symbol':'1.0-0' }}</td>
                <td>{{ p.progressPct }}%</td><td>{{ p.dueDate | date:'dd MMM yyyy' }}</td>
                <td><span class="status" [class.status-paid]="p.status === 'Completed'" [class.status-overdue]="p.status === 'At Risk'" [class.status-processing]="p.status === 'Active'"><i></i>{{ p.status }}</span></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredProjects().length }} projects</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'tasks') {
          <div class="table-scroll"><table><thead><tr><th>TASK</th><th>PROJECT</th><th>ASSIGNEE</th><th>DUE</th><th>STATUS</th><th></th></tr></thead><tbody>
            @for (t of prj.tasks(); track t.id) {
              <tr>
                <td><strong class="reference">{{ t.title }}</strong></td><td>{{ t.projectName }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate | date:'dd MMM yyyy' }}</td>
                <td><span class="status" [class.status-paid]="t.status === 'Done'" [class.status-pending]="t.status === 'To Do'" [class.status-processing]="t.status === 'In Progress'"><i></i>{{ t.status }}</span></td>
                <td><button class="row-more" (click)="cycleTask(t.id)" title="Advance task">•••</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ prj.tasks().length }} tasks</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Milestones and budget alerts</p></div><span class="alert-count">{{ prj.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of prj.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('tasks')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="modalOpen.set(true)">Create project <span>→</span></button>
      </section>
    </div>

    @if (modalOpen()) {
      <div class="modal-backdrop" (click)="modalOpen.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New project</h2><p>Launch a new ERP or operations initiative.</p></div><button class="icon-button" (click)="modalOpen.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submit()">
            <label>Project name<input required [(ngModel)]="form.name" name="name" placeholder="e.g. Q1 Warehouse Expansion" /></label>
            <div class="form-row"><label>Owner<input required [(ngModel)]="form.owner" name="owner" /></label><label>Budget (₹)<input required type="number" min="1" [(ngModel)]="form.budget" name="budget" /></label></div>
            <label>Target date<input required type="date" [(ngModel)]="form.dueDate" name="due" /></label>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="modalOpen.set(false)">Cancel</button><button type="submit" class="button button-primary">Create project</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class ProjectsPageComponent {
  readonly prj = inject(ProjectsDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<PrjTab>('projects');
  readonly modalOpen = signal(false);
  readonly feedback = signal('');
  form = { name: '', owner: 'Ajit Pandit', budget: 250000, dueDate: '2027-02-15' };

  readonly filteredProjects = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.prj.projects().filter(p => !q || p.name.toLowerCase().includes(q) || p.owner.toLowerCase().includes(q));
  });

  cycleTask(id: string): void {
    this.prj.cycleTaskStatus(id);
    this.feedback.set('Task status updated.');
  }

  submit(): void {
    if (!this.form.name.trim()) return;
    this.prj.addProject({ ...this.form, budget: Number(this.form.budget) });
    this.form.name = '';
    this.modalOpen.set(false);
    this.feedback.set('New project created.');
  }

  resetDemo(): void {
    this.prj.resetDemoData();
    this.feedback.set('Projects demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-projects',
      title: 'Projects & Tasks Portfolio',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Code', 'Name', 'Owner', 'Budget', 'Spent', 'Progress %', 'Status'],
      rows: this.prj.projects().map(p => [p.code, p.name, p.owner, String(p.budget), String(p.spent), String(p.progressPct), p.status])
    });
  }
}
