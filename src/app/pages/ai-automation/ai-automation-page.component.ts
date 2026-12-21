import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutomationRule } from '../../models/ai-automation.models';
import { AiAutomationDataService } from '../../services/ai-automation-data.service';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';

type AiTab = 'rules' | 'suggestions';

@Component({
  selector: 'erp-ai-automation-page',
  standalone: true,
  imports: [FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> INTELLIGENT WORKFLOWS</div><h1>AI Automation</h1><p>Configure automated ERP rules, demand forecasts and AI-assisted suggestions.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export rules" (selected)="exportAs($event)" /><button class="button button-primary" (click)="modalOpen.set(true)">＋ <span>New rule</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active automations</span><span class="metric-icon mint">✧</span></div><div class="metric-value">{{ ai.activeRulesCount() }}</div><div class="metric-foot"><span class="trend positive">Running</span><span>across 4 modules</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Pending suggestions</span><span class="metric-icon amber">!</span></div><div class="metric-value">{{ ai.pendingSuggestionsCount() }}</div><div class="metric-foot"><span class="trend positive">High conf.</span><span>ready to apply</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Hours saved / mo</span><span class="metric-icon blue">◷</span></div><div class="metric-value">42.5h</div><div class="metric-foot"><span class="trend positive">↗ 18%</span><span>manual work reduced</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Forecast accuracy</span><span class="metric-icon violet">✓</span></div><div class="metric-value">92.4%</div><div class="metric-foot"><span class="trend positive">↗ 1.8%</span><span>demand &amp; cashflow</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Automation runs &amp; savings</h2><p>Monthly workflow executions vs. target</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Executions</span><span><i class="legend-dot target-dot"></i> Target</span></div></div>
        <div class="chart-summary"><strong>244 runs</strong><span class="trend positive">↗ 22.0%</span><span class="summary-caption">Automated triggers ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>300</span><span>200</span><span>100</span><span>0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Automation runs trend">
              <defs><linearGradient id="aiFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 165 C90 148 180 128 260 132 S420 96 500 100 S620 62 700 42 L700 190 L0 190 Z" fill="url(#aiFill)"/>
              <path d="M0 165 C90 148 180 128 260 132 S420 96 500 100 S620 62 700 42" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 155 L700 85" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Executions by module</h2><p>Automated runs share</p></div><button class="more-button" (click)="modalOpen.set(true)" aria-label="New rule">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="ai.moduleBreakdown().gradient"><div class="donut-hole"><strong>{{ ai.moduleBreakdown().total }}</strong><span>Total runs</span></div></div></div>
        <div class="breakdown-list">@for (item of ai.moduleBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Automation workspace</h2><p>Trigger rules and AI copilot recommendations</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'rules'" (click)="activeTab.set('rules')">Rules <span class="seg-count">{{ ai.rules().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'suggestions'" (click)="activeTab.set('suggestions')">Suggestions <span class="seg-count">{{ ai.suggestions().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search rules..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="modalOpen.set(true)">＋ Rule</button>
        </div>

        @if (activeTab() === 'rules') {
          <div class="table-scroll"><table><thead><tr><th>RULE NAME</th><th>MODULE</th><th>TRIGGER</th><th>RUNS</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (r of filteredRules(); track r.id) {
              <tr>
                <td><strong class="reference">{{ r.name }}</strong></td><td>{{ r.module }}</td><td>{{ r.trigger }}</td><td>{{ r.runsCount }}</td>
                <td><span class="status" [class.status-paid]="r.status === 'Active'" [class.status-pending]="r.status === 'Paused'"><i></i>{{ r.status }}</span></td>
                <td><button class="text-button" (click)="toggle(r.id)">{{ r.status === 'Active' ? 'Pause' : 'Enable' }}</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredRules().length }} automation rules</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'suggestions') {
          <div class="table-scroll"><table><thead><tr><th>RECOMMENDATION</th><th>MODULE</th><th>IMPACT</th><th>CONF.</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (s of ai.suggestions(); track s.id) {
              <tr>
                <td><strong class="reference">{{ s.title }}</strong></td><td>{{ s.module }}</td><td>{{ s.impact }}</td><td>{{ s.confidencePct }}%</td>
                <td><span class="status" [class.status-paid]="s.status === 'Applied'" [class.status-pending]="s.status === 'Pending'"><i></i>{{ s.status }}</span></td>
                <td>@if (s.status === 'Pending') { <button class="text-button" (click)="apply(s.id)">Apply ↗</button> } @else { <span>Applied</span> }</td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ ai.suggestions().length }} AI recommendations</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>AI copilot highlights</p></div><span class="alert-count">{{ ai.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of ai.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('suggestions')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="modalOpen.set(true)">Create automation rule <span>→</span></button>
      </section>
    </div>

    @if (modalOpen()) {
      <div class="modal-backdrop" (click)="modalOpen.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New automation rule</h2><p>Automate a recurring ERP workflow.</p></div><button class="icon-button" (click)="modalOpen.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submit()">
            <label>Rule name<input required [(ngModel)]="form.name" name="name" placeholder="e.g. Auto-assign VIP leads" /></label>
            <div class="form-row">
              <label>Module<select [(ngModel)]="form.module" name="mod"><option>Inventory</option><option>Finance</option><option>CRM</option><option>Sales</option></select></label>
              <label>Trigger<input required [(ngModel)]="form.trigger" name="trig" placeholder="e.g. Deal value > ₹5L" /></label>
            </div>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="modalOpen.set(false)">Cancel</button><button type="submit" class="button button-primary">Save rule</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class AiAutomationPageComponent {
  readonly ai = inject(AiAutomationDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<AiTab>('rules');
  readonly modalOpen = signal(false);
  readonly feedback = signal('');
  form = { name: '', module: 'Inventory' as AutomationRule['module'], trigger: '' };

  readonly filteredRules = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.ai.rules().filter(r => !q || r.name.toLowerCase().includes(q) || r.module.toLowerCase().includes(q));
  });

  toggle(id: string): void {
    this.ai.toggleRule(id);
    this.feedback.set('Automation rule status updated.');
  }

  apply(id: string): void {
    this.ai.applySuggestion(id);
    this.feedback.set('AI suggestion applied.');
  }

  submit(): void {
    if (!this.form.name.trim() || !this.form.trigger.trim()) return;
    this.ai.addRule({ ...this.form });
    this.form.name = '';
    this.form.trigger = '';
    this.modalOpen.set(false);
    this.feedback.set('New automation rule enabled.');
  }

  resetDemo(): void {
    this.ai.resetDemoData();
    this.feedback.set('AI Automation demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-automation-rules',
      title: 'AI Automation — Workflow Rules',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Rule', 'Module', 'Trigger', 'Runs', 'Status'],
      rows: this.ai.rules().map(r => [r.name, r.module, r.trigger, String(r.runsCount), r.status])
    });
  }
}
