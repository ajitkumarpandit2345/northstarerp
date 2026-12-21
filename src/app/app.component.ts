import { DatePipe } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AdminProfileModalComponent } from './components/admin-profile-modal/admin-profile-modal.component';
import { ChatAiWidgetComponent } from './components/chat-ai-widget/chat-ai-widget.component';
import { HelpCenterModalComponent } from './components/help-center-modal/help-center-modal.component';
import { ERP_MODULES } from './data/mock-data';
import { CrmDataService } from './services/crm-data.service';
import { ErpDataService } from './services/erp-data.service';
import { InventoryDataService } from './services/inventory-data.service';
import { ErpNotification, NotificationsService } from './services/notifications.service';
import { SalesDataService } from './services/sales-data.service';
import { WorkspaceBrand, WorkspaceContextService } from './services/workspace-context.service';

interface SearchResult {
  title: string;
  subtitle: string;
  kind: string;
  route: string;
}

@Component({
  selector: 'erp-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DatePipe, FormsModule, HelpCenterModalComponent, AdminProfileModalComponent, ChatAiWidgetComponent],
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

        <div class="workspace-switch" (click)="showBrands.set(!showBrands()); $event.stopPropagation()" role="button" tabindex="0" aria-label="Switch brand">
          <div class="workspace-avatar">{{ ctx.activeBrand().initials }}</div>
          @if (!collapsed()) {
            <div class="workspace-copy"><strong>{{ ctx.activeBrand().name }}</strong><span>{{ ctx.activeBrand().location }}</span></div>
            <span class="chevron">⌄</span>
          }
        </div>

        @if (showBrands() && !collapsed()) {
          <div class="brand-menu" (click)="$event.stopPropagation()">
            @for (b of ctx.brands(); track b.id) {
              <button type="button" class="brand-option" [class.active]="b.id === ctx.activeBrand().id" (click)="selectBrand(b)">
                <div class="workspace-avatar">{{ b.initials }}</div>
                <div><strong>{{ b.name }}</strong><small>{{ b.location }}</small></div>
              </button>
            }
            <div class="brand-add">
              <input placeholder="New brand name..." [(ngModel)]="newBrandName" name="brandName" />
              <input placeholder="Location (e.g. Delhi)" [(ngModel)]="newBrandLoc" name="brandLoc" />
              <button type="button" class="button button-primary btn-xs" (click)="createBrand()">＋ Add brand</button>
            </div>
          </div>
        }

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
              <p>Explore guides, shortcuts and support.</p>
              <button type="button" (click)="openHelp()">Help centre <span>↗</span></button>
            } @else {
              <button type="button" class="collapsed-help-btn" (click)="openHelp()" aria-label="Help centre">
                <span class="help-icon">?</span>
              </button>
            }
          </div>
          <div class="profile-row" (click)="adminOpen.set(true); $event.stopPropagation()" role="button" tabindex="0" aria-label="Administrator profile">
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
            <div class="global-search">
              <span>⌕</span>
              <input
                #searchInput
                placeholder="Search anything..."
                aria-label="Search anything"
                [ngModel]="searchTerm()"
                (ngModelChange)="onSearchInput($event)"
                (focus)="searchOpen.set(true)"
                (keydown.enter)="openFirstSearchResult()" />
              <kbd>⌘ K</kbd>

              @if (searchOpen() && searchTerm().trim()) {
                <div class="search-results-panel" (click)="$event.stopPropagation()">
                  @for (res of searchResults(); track res.title + res.route) {
                    <button type="button" class="search-result-item" (click)="navigateResult(res)">
                      <div>
                        <strong>{{ res.title }}</strong>
                        <small>{{ res.subtitle }}</small>
                      </div>
                      <span class="search-kind">{{ res.kind }}</span>
                    </button>
                  } @empty {
                    <div class="empty-cell">No matching modules or records.</div>
                  }
                </div>
              }
            </div>

            <button class="top-icon" aria-label="Notifications" (click)="toggleNotice(); $event.stopPropagation()">
              ♧
              @if (notifications.unreadCount() > 0) {
                <span class="badge-count">{{ notifications.unreadCount() }}</span>
              }
            </button>
            <button class="top-icon" aria-label="Help" (click)="openHelp()">?</button>
            <div class="top-divider"></div>
            <button class="date-chip" (click)="showDate.set(!showDate()); $event.stopPropagation()">◷ <span>{{ ctx.reportingDate() | date:'dd MMM yyyy' }}</span></button>
          </div>
        </header>

        @if (showNotice()) {
          <div class="floating-panel notice-panel notice-panel-wide" (click)="$event.stopPropagation()">
            <div class="notice-head">
              <strong>Notifications ({{ notifications.unreadCount() }} unread)</strong>
              <button type="button" class="text-button" (click)="notifications.markAllRead()">Mark all read</button>
            </div>
            <div class="erp-segmented" style="margin-bottom: 8px;">
              <button type="button" class="erp-seg-btn" [class.active]="noticeFilter() === 'all'" (click)="noticeFilter.set('all')">All</button>
              <button type="button" class="erp-seg-btn" [class.active]="noticeFilter() === 'unread'" (click)="noticeFilter.set('unread')">Unread</button>
            </div>
            @for (n of filteredNotifications(); track n.id) {
              <div class="notice-item" [class.unread]="!n.read" (click)="openNotification(n)">
                <strong>{{ n.title }}</strong>
                <p>{{ n.detail }}</p>
                <span>{{ n.timeLabel }} · Click to open</span>
              </div>
            } @empty {
              <div class="empty-cell">All caught up!</div>
            }
            <button type="button" class="text-button" (click)="notifications.resetDemo()">Reset notifications</button>
          </div>
        }

        @if (showDate()) {
          <div class="floating-panel date-panel" (click)="$event.stopPropagation()">
            <strong>Reporting date</strong>
            <p>{{ ctx.reportingDate() | date:'EEEE, dd MMMM yyyy' }}</p>
            <input type="date" style="width:100%;border:1px solid #e3e8ef;border-radius:6px;padding:6px;font-size:11px;margin:6px 0;" [ngModel]="ctx.reportingIso()" (ngModelChange)="ctx.setReportingDate($event)" />
            <button type="button" class="text-button" (click)="ctx.resetReportingDate()">Reset to today</button>
          </div>
        }

        <section class="page-content">
          <router-outlet />
        </section>

        <footer class="app-footer">
          <span>© {{ ctx.currentYear() }} <a class="company-link" href="https://sysodeama.com/" target="_blank" rel="noopener noreferrer">Sysodeama Inc</a> · Northstar ERP</span>
          <span><i class="status-dot"></i> {{ ctx.activeBrand().name }} <span class="footer-sep">·</span> Prototype environment</span>
        </footer>
      </main>
    </div>

    @if (helpOpen()) {
      <erp-help-center-modal (closed)="helpOpen.set(false)" />
    }

    @if (adminOpen()) {
      <erp-admin-profile-modal (closed)="adminOpen.set(false)" />
    }

    <erp-chat-ai-widget />
  `
})
export class AppComponent {
  readonly modules = ERP_MODULES;
  readonly ctx = inject(WorkspaceContextService);
  readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router);
  private readonly erpData = inject(ErpDataService);
  private readonly crmData = inject(CrmDataService);
  private readonly salesData = inject(SalesDataService);
  private readonly invData = inject(InventoryDataService);

  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;

  readonly collapsed = signal(false);
  readonly showNotice = signal(false);
  readonly showDate = signal(false);
  readonly showBrands = signal(false);
  readonly helpOpen = signal(false);
  readonly adminOpen = signal(false);
  readonly searchTerm = signal('');
  readonly searchOpen = signal(false);
  readonly noticeFilter = signal<'all' | 'unread'>('all');

  newBrandName = '';
  newBrandLoc = '';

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

  readonly filteredNotifications = computed(() =>
    this.noticeFilter() === 'unread'
      ? this.notifications.notifications().filter(n => !n.read)
      : this.notifications.notifications()
  );

  readonly searchResults = computed<SearchResult[]>(() => {
    const q = this.searchTerm().trim().toLowerCase();
    if (!q) return [];
    const results: SearchResult[] = [];

    for (const m of this.modules) {
      if (m.label.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)) {
        results.push({ title: m.label, subtitle: m.description, kind: 'Module', route: m.id === 'dashboard' ? '/' : `/${m.id}` });
      }
    }
    for (const tx of this.erpData.transactions()) {
      if (tx.reference.toLowerCase().includes(q) || tx.customer.toLowerCase().includes(q)) {
        results.push({ title: tx.reference, subtitle: `${tx.customer} · ${tx.type}`, kind: 'Dashboard', route: '/' });
      }
    }
    for (const lead of this.crmData.leads()) {
      if (lead.company.toLowerCase().includes(q) || lead.name.toLowerCase().includes(q)) {
        results.push({ title: lead.company, subtitle: `Lead: ${lead.name}`, kind: 'CRM', route: '/crm' });
      }
    }
    for (const ord of this.salesData.orders()) {
      if (ord.orderNumber.toLowerCase().includes(q) || ord.customer.toLowerCase().includes(q)) {
        results.push({ title: ord.orderNumber, subtitle: `Sales Order · ${ord.customer}`, kind: 'Sales', route: '/sales' });
      }
    }
    for (const sku of this.invData.items()) {
      if (sku.sku.toLowerCase().includes(q) || sku.name.toLowerCase().includes(q)) {
        results.push({ title: sku.name, subtitle: `${sku.sku} · On hand: ${sku.onHand}`, kind: 'Inventory', route: '/inventory' });
      }
    }
    return results.slice(0, 8);
  });

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchOpen.set(true);
      this.searchInput?.nativeElement.focus();
    } else if (event.key === 'Escape') {
      this.searchOpen.set(false);
      this.showNotice.set(false);
      this.showDate.set(false);
      this.showBrands.set(false);
      this.helpOpen.set(false);
      this.adminOpen.set(false);
    }
  }

  @HostListener('document:click')
  onDocClick(): void {
    this.searchOpen.set(false);
    this.showNotice.set(false);
    this.showDate.set(false);
    this.showBrands.set(false);
  }

  onSearchInput(value: string): void {
    this.searchTerm.set(value);
    this.searchOpen.set(true);
  }

  openFirstSearchResult(): void {
    const first = this.searchResults()[0];
    if (first) this.navigateResult(first);
  }

  navigateResult(res: SearchResult): void {
    this.searchOpen.set(false);
    this.searchTerm.set('');
    this.router.navigateByUrl(res.route);
  }

  toggleNotice(): void {
    this.showNotice.set(!this.showNotice());
    this.showDate.set(false);
  }

  openNotification(n: ErpNotification): void {
    this.notifications.markAsRead(n.id);
    this.showNotice.set(false);
    this.router.navigateByUrl(n.route);
  }

  selectBrand(b: WorkspaceBrand): void {
    this.ctx.selectBrand(b.id);
    this.showBrands.set(false);
  }

  createBrand(): void {
    if (!this.newBrandName.trim()) return;
    this.ctx.addBrand(this.newBrandName, this.newBrandLoc);
    this.newBrandName = '';
    this.newBrandLoc = '';
    this.showBrands.set(false);
  }

  openHelp(): void {
    this.helpOpen.set(true);
    this.showNotice.set(false);
    this.showDate.set(false);
  }

  goTo(path: string): void {
    this.router.navigate(['/', path]);
  }
}
