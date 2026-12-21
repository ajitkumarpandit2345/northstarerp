import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { CompanyProfile } from '../../models/settings.models';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { SettingsDataService } from '../../services/settings-data.service';
import { WorkspaceContextService } from '../../services/workspace-context.service';

type SetTab = 'series' | 'notifications';

@Component({
  selector: 'erp-settings-page',
  standalone: true,
  imports: [FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> CONFIGURATION</div><h1>Settings</h1><p>Manage company profile, GST defaults, document series and workspace alerts.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export config" (selected)="exportAs($event)" /><button class="button button-primary" (click)="saveProfile()">✓ <span>Save changes</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Environment" [(ngModel)]="env"><option>Prototype workspace</option><option>FY 2026-27</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Saved in browser</span><button class="text-button" (click)="resetDefaults()">Reset defaults</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active modules</span><span class="metric-icon mint">▦</span></div><div class="metric-value">15 / 15</div><div class="metric-foot"><span class="trend positive">100%</span><span>workspace enabled</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Default GST slab</span><span class="metric-icon amber">₹</span></div><div class="metric-value">{{ draft.defaultGstRate }}%</div><div class="metric-foot"><span class="trend positive">IGST/CGST</span><span>auto-applied</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Number series</span><span class="metric-icon blue">▤</span></div><div class="metric-value">{{ cfg.series().length }}</div><div class="metric-foot"><span class="trend positive">Synced</span><span>prefix rules</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Alert channels</span><span class="metric-icon violet">✓</span></div><div class="metric-value">{{ cfg.enabledAlertsCount() }}</div><div class="metric-foot"><span class="trend positive">Active</span><span>of {{ cfg.notifications().length }} rules</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Company profile &amp; tax</h2><p>Legal entity details used on invoices and GST filings</p></div></div>
        <form (ngSubmit)="saveProfile()" style="display:grid;gap:12px;margin-top:16px;">
          <div class="form-row">
            <label style="display:grid;gap:5px;font-size:10px;color:#627187;font-weight:600;">Legal name<input style="border:1px solid #e3e8ef;border-radius:6px;padding:8px 10px;font-size:11px;" [(ngModel)]="draft.companyName" name="companyName" /></label>
            <label style="display:grid;gap:5px;font-size:10px;color:#627187;font-weight:600;">GSTIN<input style="border:1px solid #e3e8ef;border-radius:6px;padding:8px 10px;font-size:11px;" [(ngModel)]="draft.gstin" name="gstin" /></label>
          </div>
          <div class="form-row">
            <label style="display:grid;gap:5px;font-size:10px;color:#627187;font-weight:600;">Financial year<input style="border:1px solid #e3e8ef;border-radius:6px;padding:8px 10px;font-size:11px;" [(ngModel)]="draft.financialYear" name="fy" /></label>
            <label style="display:grid;gap:5px;font-size:10px;color:#627187;font-weight:600;">Default GST %<input type="number" style="border:1px solid #e3e8ef;border-radius:6px;padding:8px 10px;font-size:11px;" [(ngModel)]="draft.defaultGstRate" name="gst" /></label>
          </div>
          <label style="display:grid;gap:5px;font-size:10px;color:#627187;font-weight:600;">Head office address<input style="border:1px solid #e3e8ef;border-radius:6px;padding:8px 10px;font-size:11px;" [(ngModel)]="draft.headOffice" name="addr" /></label>
        </form>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Configuration health</h2><p>Workspace setup coverage</p></div></div>
        <div class="donut-area"><div class="donut" [style.background]="cfg.configBreakdown().gradient"><div class="donut-hole"><strong>100%</strong><span>Configured</span></div></div></div>
        <div class="breakdown-list">@for (item of cfg.configBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Workspace configuration</h2><p>Document numbering and alert preferences</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'series'" (click)="activeTab.set('series')">Number Series <span class="seg-count">{{ cfg.series().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'notifications'" (click)="activeTab.set('notifications')">Notifications <span class="seg-count">{{ cfg.notifications().length }}</span></button>
          </div>
        </div>

        @if (activeTab() === 'series') {
          <div class="table-scroll" style="margin-top:12px;"><table><thead><tr><th>DOCUMENT</th><th>PREFIX</th><th>NEXT NUMBER</th><th>SAMPLE</th></tr></thead><tbody>
            @for (s of cfg.series(); track s.id) {
              <tr><td><strong class="reference">{{ s.document }}</strong></td><td>{{ s.prefix }}</td><td>{{ s.nextNumber }}</td><td>{{ s.prefix }}{{ String(s.nextNumber).padStart(4, '0') }}</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ cfg.series().length }} numbering rules</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'notifications') {
          <div class="table-scroll" style="margin-top:12px;"><table><thead><tr><th>ALERT</th><th>CHANNEL</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (n of cfg.notifications(); track n.id) {
              <tr><td><strong class="reference">{{ n.label }}</strong></td><td>{{ n.channel }}</td><td><span class="status" [class.status-paid]="n.enabled" [class.status-pending]="!n.enabled"><i></i>{{ n.enabled ? 'Enabled' : 'Muted' }}</span></td><td><button class="text-button" (click)="cfg.toggleNotification(n.id)">{{ n.enabled ? 'Mute' : 'Enable' }}</button></td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ cfg.enabledAlertsCount() }} of {{ cfg.notifications().length }} enabled</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>System &amp; help</h2><p>Environment and compliance notes</p></div><span class="alert-count">3</span></div>
        <div class="alert-list">
          <div class="alert-item"><div class="alert-symbol alert-blue">✓</div><div><strong>GSTIN Verified</strong><p>{{ draft.gstin }} active for e-invoicing.</p><span>Compliance · Valid</span></div></div>
          <div class="alert-item"><div class="alert-symbol alert-amber">◷</div><div><strong>Financial Year Lock</strong><p>{{ draft.financialYear }} open for entries.</p><span>Accounting · Open</span></div></div>
          <div class="alert-item"><div class="alert-symbol alert-violet">?</div><div><strong>Prototype Mode</strong><p>All module data persists in localStorage.</p><span>Browser · Local</span></div></div>
        </div>
        <button class="all-alerts" (click)="resetDefaults()">Reset all settings to defaults <span>→</span></button>
      </section>
    </div>
  `
})
export class SettingsPageComponent {
  readonly cfg = inject(SettingsDataService);
  readonly ctx = inject(WorkspaceContextService);
  readonly String = String;
  env = 'Prototype workspace';
  readonly activeTab = signal<SetTab>('series');
  readonly feedback = signal('');
  draft: CompanyProfile = { ...this.cfg.profile() };

  saveProfile(): void {
    this.cfg.saveProfile(this.draft);
    this.feedback.set('Company profile and tax settings saved.');
  }

  resetDefaults(): void {
    this.cfg.resetDefaults();
    this.draft = { ...this.cfg.profile() };
    this.feedback.set('Settings restored to defaults.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-settings',
      title: 'Workspace Configuration & Number Series',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Document', 'Prefix', 'Next Number', 'Sample'],
      rows: this.cfg.series().map(s => [s.document, s.prefix, String(s.nextNumber), `${s.prefix}${String(s.nextNumber).padStart(4, '0')}`])
    });
  }
}
