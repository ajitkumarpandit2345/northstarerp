import { DatePipe } from '@angular/common';
import { Component, inject, output } from '@angular/core';
import { Router } from '@angular/router';
import { WorkspaceContextService } from '../../services/workspace-context.service';

@Component({
  selector: 'erp-admin-profile-modal',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="modal-backdrop" (click)="closed.emit()">
      <section class="modal-card modal-card-wide" (click)="$event.stopPropagation()">
        <div class="modal-heading">
          <div class="admin-head">
            <div class="admin-avatar-lg">AP</div>
            <div>
              <h2>Ajit Pandit</h2>
              <p>Administrator · EMP-101 · Operations</p>
            </div>
          </div>
          <button class="icon-button" (click)="closed.emit()" aria-label="Close">×</button>
        </div>

        <div class="admin-grid">
          <div class="admin-info-card">
            <small>Email</small>
            <strong>ajit&#64;northstarerp.in</strong>
          </div>
          <div class="admin-info-card">
            <small>Security</small>
            <strong>2FA Enabled · Full RBAC</strong>
          </div>
          <div class="admin-info-card">
            <small>Active Brand</small>
            <strong>{{ ctx.activeBrand().name }}</strong>
          </div>
          <div class="admin-info-card">
            <small>Reporting Date</small>
            <strong>{{ ctx.reportingDate() | date:'dd MMM yyyy' }}</strong>
          </div>
        </div>

        <div class="detail-section">
          <h4>Access Scope &amp; Session</h4>
          <div class="mini-list">
            <div class="mini-item">
              <div>
                <strong>All 15 ERP Modules Enabled</strong>
                <small>Dashboard, CRM, Sales, Purchase, Inventory, Warehouse, Finance &amp; GST, HR, Manufacturing, Logistics, Projects, Analytics, AI, Users, Settings</small>
              </div>
              <span class="status status-paid"><i></i>Active</span>
            </div>
            <div class="mini-item">
              <div>
                <strong>Browser Persistence</strong>
                <small>Changes across modules are saved locally in browser storage.</small>
              </div>
              <span class="status status-processing"><i></i>Synced</span>
            </div>
          </div>
        </div>

        <div class="modal-actions modal-footer-gap">
          <button type="button" class="button button-secondary" (click)="go('/users')">Manage Users</button>
          <button type="button" class="button button-secondary" (click)="go('/settings')">Workspace Settings</button>
          <button type="button" class="button button-primary" (click)="closed.emit()">Done</button>
        </div>
      </section>
    </div>
  `
})
export class AdminProfileModalComponent {
  readonly ctx = inject(WorkspaceContextService);
  private readonly router = inject(Router);
  readonly closed = output<void>();

  go(route: string): void {
    this.closed.emit();
    this.router.navigateByUrl(route);
  }
}
