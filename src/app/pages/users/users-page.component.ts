import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserRoleName } from '../../models/users.models';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { UsersDataService } from '../../services/users-data.service';

type UsersTab = 'users' | 'roles';

@Component({
  selector: 'erp-users-page',
  standalone: true,
  imports: [DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> ACCESS CONTROL</div><h1>Users &amp; Roles</h1><p>Manage team members, RBAC role assignments and security policies.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export users" (selected)="exportAs($event)" /><button class="button button-primary" (click)="modalOpen.set(true)">＋ <span>Invite user</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active users</span><span class="metric-icon mint">♙</span></div><div class="metric-value">{{ usr.activeUsersCount() }}</div><div class="metric-foot"><span class="trend positive">{{ usr.users().length }} total</span><span>in workspace</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Pending invites</span><span class="metric-icon amber">◷</span></div><div class="metric-value">{{ usr.pendingInvitesCount() }}</div><div class="metric-foot"><span class="trend negative">Awaiting</span><span>first sign-in</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Defined roles</span><span class="metric-icon blue">▤</span></div><div class="metric-value">{{ usr.roles().length }}</div><div class="metric-foot"><span class="trend positive">RBAC</span><span>module policies</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">2FA enabled</span><span class="metric-icon violet">✓</span></div><div class="metric-value">{{ usr.twoFactorPct() }}%</div><div class="metric-foot"><span class="trend positive">Enforced</span><span>for admins</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Login &amp; audit activity</h2><p>Weekly authenticated sessions vs. baseline</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Logins</span><span><i class="legend-dot target-dot"></i> Baseline</span></div></div>
        <div class="chart-summary"><strong>186 sessions</strong><span class="trend positive">0 anomalies</span><span class="summary-caption">Audit trail ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>240</span><span>180</span><span>120</span><span>0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Login activity trend">
              <defs><linearGradient id="usrFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 140 C80 124 160 118 240 122 S390 96 470 100 S600 72 700 60 L700 190 L0 190 Z" fill="url(#usrFill)"/>
              <path d="M0 140 C80 124 160 118 240 122 S390 96 470 100 S600 72 700 60" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 115 L700 95" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Users by role</h2><p>Role distribution</p></div><button class="more-button" (click)="modalOpen.set(true)" aria-label="Invite user">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="usr.roleBreakdown().gradient"><div class="donut-hole"><strong>{{ usr.roleBreakdown().total }}</strong><span>Users</span></div></div></div>
        <div class="breakdown-list">@for (item of usr.roleBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Access workspace</h2><p>Team members and RBAC role definitions</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'users'" (click)="activeTab.set('users')">Users <span class="seg-count">{{ usr.users().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'roles'" (click)="activeTab.set('roles')">Roles <span class="seg-count">{{ usr.roles().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search users or roles..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="modalOpen.set(true)">＋ Invite</button>
        </div>

        @if (activeTab() === 'users') {
          <div class="table-scroll"><table><thead><tr><th>USER</th><th>ROLE</th><th>2FA</th><th>LAST ACTIVE</th><th>STATUS</th><th></th></tr></thead><tbody>
            @for (u of filteredUsers(); track u.id) {
              <tr>
                <td><strong class="reference">{{ u.name }}</strong><small>{{ u.email }}</small></td>
                <td>{{ u.role }}</td><td>{{ u.twoFactorEnabled ? 'Enabled' : 'Off' }}</td><td>{{ u.lastActive | date:'dd MMM yyyy' }}</td>
                <td><span class="status" [class.status-paid]="u.status === 'Active'" [class.status-pending]="u.status === 'Invited'" [class.status-overdue]="u.status === 'Suspended'"><i></i>{{ u.status }}</span></td>
                <td><button class="row-more" (click)="toggle(u.id)" title="Cycle status">•••</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredUsers().length }} users</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'roles') {
          <div class="table-scroll"><table><thead><tr><th>ROLE</th><th>MODULE PERMISSIONS</th><th>MEMBERS</th></tr></thead><tbody>
            @for (r of usr.roles(); track r.id) {
              <tr><td><strong class="reference">{{ r.name }}</strong></td><td>{{ r.modulesAccess }}</td><td>{{ r.membersCount }}</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>{{ usr.roles().length }} RBAC roles</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Security &amp; onboarding</p></div><span class="alert-count">{{ usr.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of usr.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('users')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="modalOpen.set(true)">Invite team member <span>→</span></button>
      </section>
    </div>

    @if (modalOpen()) {
      <div class="modal-backdrop" (click)="modalOpen.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>Invite user</h2><p>Send a workspace invite with an assigned role.</p></div><button class="icon-button" (click)="modalOpen.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submit()">
            <div class="form-row"><label>Full name<input required [(ngModel)]="form.name" name="name" /></label><label>Email<input required type="email" [(ngModel)]="form.email" name="email" /></label></div>
            <label>Role<select [(ngModel)]="form.role" name="role"><option>Administrator</option><option>Sales Manager</option><option>Finance Controller</option><option>Warehouse Lead</option></select></label>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="modalOpen.set(false)">Cancel</button><button type="submit" class="button button-primary">Send invite</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class UsersPageComponent {
  readonly usr = inject(UsersDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<UsersTab>('users');
  readonly modalOpen = signal(false);
  readonly feedback = signal('');
  form = { name: '', email: '', role: 'Sales Manager' as UserRoleName };

  readonly filteredUsers = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.usr.users().filter(u => !q || u.name.toLowerCase().includes(q) || u.role.toLowerCase().includes(q));
  });

  toggle(id: string): void {
    this.usr.toggleUserStatus(id);
    this.feedback.set('User access status updated.');
  }

  submit(): void {
    if (!this.form.name.trim() || !this.form.email.trim()) return;
    this.usr.inviteUser({ ...this.form });
    this.form.name = '';
    this.form.email = '';
    this.modalOpen.set(false);
    this.feedback.set('User invitation sent.');
  }

  resetDemo(): void {
    this.usr.resetDemoData();
    this.feedback.set('Users & Roles demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-users',
      title: 'Users & Roles — Access Directory',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Name', 'Email', 'Role', '2FA', 'Last Active', 'Status'],
      rows: this.usr.users().map(u => [u.name, u.email, u.role, u.twoFactorEnabled ? 'Yes' : 'No', u.lastActive, u.status])
    });
  }
}
