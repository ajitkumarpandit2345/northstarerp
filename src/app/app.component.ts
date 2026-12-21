import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { ERP_MODULES } from './data/mock-data';

@Component({
  selector: 'erp-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell" [class.sidebar-collapsed]="collapsed()">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">N</div>
          @if (!collapsed()) {
            <div class="brand-copy"><strong>Northstar</strong><span>ENTERPRISE ERP</span></div>
          }
          <button class="icon-button collapse-button" (click)="collapsed.set(!collapsed())" aria-label="Toggle sidebar">☰</button>
        </div>
        <div class="workspace-switch">
          <div class="workspace-avatar">NP</div>
          @if (!collapsed()) {
            <div class="workspace-copy"><strong>Northstar Pvt. Ltd.</strong><span>India · Head Office</span></div>
            <span class="chevron">⌄</span>
          }
        </div>
        <div class="nav-label">@if (!collapsed()) { WORKSPACE }</div>
        <nav class="nav-list">
          @for (item of modules; track item.id) {
            <a class="nav-item" [routerLink]="item.id === 'dashboard' ? '/' : '/' + item.id"
               routerLinkActive="active" [routerLinkActiveOptions]="{ exact: item.id === 'dashboard' }"
               [title]="collapsed() ? item.label : ''">
              <span class="nav-icon">{{ item.icon }}</span>
              @if (!collapsed()) { <span>{{ item.label }}</span> }
              @if (!collapsed() && item.id !== 'dashboard' && item.status === 'Planned') { <span class="nav-dot"></span> }
            </a>
          }
        </nav>
        <div class="sidebar-bottom">
          <div class="help-card">
            @if (!collapsed()) {
              <div class="help-icon">?</div><strong>Need a hand?</strong>
              <p>Explore the ERP workspace and module roadmap.</p>
              <button (click)="goTo('settings')">Help centre <span>↗</span></button>
            } @else { <span class="help-icon">?</span> }
          </div>
          <div class="profile-row">
            <div class="profile-avatar">AP</div>
            @if (!collapsed()) { <div class="profile-copy"><strong>Ajit Pandit</strong><span>Administrator</span></div><span class="more">•••</span> }
          </div>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar">
          <div class="mobile-brand"><div class="brand-mark">N</div><strong>Northstar</strong></div>
          <div class="breadcrumbs"><span>Workspace</span><span class="crumb-sep">/</span><strong>{{ currentTitle() }}</strong></div>
          <div class="top-actions">
            <div class="global-search"><span>⌕</span><input placeholder="Search anything..." aria-label="Search anything" (input)="searchTerm.set($any($event.target).value)"><kbd>⌘ K</kbd></div>
            <button class="top-icon" aria-label="Notifications" (click)="showNotice.set(!showNotice())">♧<i></i></button>
            <button class="top-icon" aria-label="Help" (click)="showHelp.set(!showHelp())">?</button>
            <div class="top-divider"></div>
            <button class="date-chip" (click)="showDate.set(!showDate())">◷ <span>20 Dec 2026</span></button>
          </div>
        </header>
        @if (showNotice()) { <div class="floating-panel notice-panel"><strong>Notifications</strong><p>3 approvals are waiting for review.</p><p>Inventory alert: 8 products below reorder level.</p></div> }
        @if (showHelp()) { <div class="floating-panel help-panel"><strong>Workspace help</strong><p>This is a frontend prototype using sample data. Backend integrations are not connected.</p></div> }
        @if (showDate()) { <div class="floating-panel date-panel"><strong>Reporting date</strong><p>Demo workspace date: 20 December 2026.</p></div> }
        <section class="page-content">
          <router-outlet />
        </section>
        <footer class="app-footer"><span>© 2026 Northstar ERP</span><span><i class="status-dot"></i> Prototype environment <span class="footer-sep">·</span> Frontend demo data</span></footer>
      </main>
    </div>
  `
})
export class AppComponent {
  readonly modules = ERP_MODULES;
  readonly collapsed = signal(false);
  readonly showNotice = signal(false);
  readonly showHelp = signal(false);
  readonly showDate = signal(false);
  readonly searchTerm = signal('');
  private readonly router = inject(Router);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );
  readonly currentTitle = computed(() => {
    const cleanPath = this.currentUrl().split('?')[0].split('#')[0];
    const path = cleanPath.split('/')[1] || 'dashboard';
    return ERP_MODULES.find(m => m.id === path)?.label ?? 'Dashboard';
  });
  goTo(path: string): void { this.router.navigate(['/', path]); }
}
