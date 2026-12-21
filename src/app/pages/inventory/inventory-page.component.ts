import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventoryItem } from '../../models/inventory.models';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import { InventoryDataService } from '../../services/inventory-data.service';

type InvTab = 'catalogue' | 'ledger' | 'replenishment';

@Component({
  selector: 'erp-inventory-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> STOCK &amp; CATALOGUE</div><h1>Inventory &amp; Stock</h1><p>Manage product SKUs, stock ledger movements and reorder replenishment.</p></div>
      <div class="heading-actions"><erp-export-menu label="Export stock" (selected)="exportAs($event)" /><button class="button button-primary" (click)="skuModal.set(true)">＋ <span>Add SKU</span></button></div>
    </div>

    <div class="filter-row">
      <div class="period-select"><span>◷</span><select aria-label="Reporting period" [(ngModel)]="period"><option>This month</option><option>This quarter</option><option>This year</option></select></div>
      <div class="filter-meta"><span class="updated-label"><i class="status-dot"></i> Updated just now</span><button class="text-button" (click)="resetDemo()">Reset demo</button></div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Total stock value</span><span class="metric-icon mint">▤</span></div><div class="metric-value">{{ inv.totalStockValue() | currency:'INR':'symbol':'1.0-0' }}</div><div class="metric-foot"><span class="trend positive">↗ 3.1%</span><span>across all hubs</span><div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Low stock SKUs</span><span class="metric-icon amber">!</span></div><div class="metric-value">{{ inv.lowStockItems().length }}</div><div class="metric-foot"><span class="trend negative">↑ Reorder</span><span>below safety level</span><div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Active SKUs</span><span class="metric-icon blue">▥</span></div><div class="metric-value">{{ inv.items().length }}</div><div class="metric-foot"><span class="trend positive">100%</span><span>HSN mapped</span><div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
      <article class="metric-card"><div class="metric-top"><span class="metric-label">Stock movements</span><span class="metric-icon violet">⇄</span></div><div class="metric-value">{{ inv.movements().length }}</div><div class="metric-foot"><span class="trend positive">Synced</span><span>ledger entries</span><div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></article>
    </div>

    @if (feedback()) { <div class="erp-banner"><span>{{ feedback() }}</span><button (click)="feedback.set('')" aria-label="Dismiss">✕</button></div> }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading"><div><h2>Stock valuation trend</h2><p>Monthly inventory value vs. target cap</p></div><div class="legend"><span><i class="legend-dot revenue-dot"></i> Valuation</span><span><i class="legend-dot target-dot"></i> Cap</span></div></div>
        <div class="chart-summary"><strong>{{ inv.totalStockValue() | currency:'INR':'symbol':'1.0-0' }}</strong><span class="trend positive">Optimal</span><span class="summary-caption">Current valuation ({{ period }})</span></div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹20L</span><span>₹15L</span><span>₹10L</span><span>₹0</span></div>
          <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Stock valuation trend">
              <defs><linearGradient id="invFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3979e8" stop-opacity=".20"/><stop offset="100%" stop-color="#3979e8" stop-opacity="0"/></linearGradient></defs>
              <path d="M0 130 C60 120 110 110 170 116 S280 95 340 100 S460 78 530 84 S630 62 700 66 L700 190 L0 190 Z" fill="url(#invFill)"/>
              <path d="M0 130 C60 120 110 110 170 116 S280 95 340 100 S460 78 530 84 S630 62 700 66" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 95 L700 80" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6"/>
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading"><div><h2>Stock by category</h2><p>Value distribution</p></div><button class="more-button" (click)="skuModal.set(true)" aria-label="Add SKU">＋</button></div>
        <div class="donut-area"><div class="donut" [style.background]="inv.categoryBreakdown().gradient"><div class="donut-hole"><strong>{{ inv.categoryBreakdown().total | currency:'INR':'symbol':'1.0-0' }}</strong><span>Total value</span></div></div></div>
        <div class="breakdown-list">@for (item of inv.categoryBreakdown().items; track item.label) { <div><i class="break-dot" [class]="item.dotClass"></i><span>{{ item.label }}</span><strong>{{ item.pct }}%</strong></div> }</div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div><h2>Inventory workspace</h2><p>SKU catalogue, stock ledger and low-stock replenishment</p></div>
          <div class="erp-segmented">
            <button class="erp-seg-btn" [class.active]="activeTab() === 'catalogue'" (click)="activeTab.set('catalogue')">Catalogue <span class="seg-count">{{ inv.items().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'ledger'" (click)="activeTab.set('ledger')">Ledger <span class="seg-count">{{ inv.movements().length }}</span></button>
            <button class="erp-seg-btn" [class.active]="activeTab() === 'replenishment'" (click)="activeTab.set('replenishment')">Replenish <span class="seg-count">{{ inv.lowStockItems().length }}</span></button>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-search"><span>⌕</span><input placeholder="Search SKU or item..." [(ngModel)]="query" /></div>
          <button class="button button-primary btn-xs" (click)="skuModal.set(true)">＋ Add SKU</button>
        </div>

        @if (activeTab() === 'catalogue') {
          <div class="table-scroll"><table><thead><tr><th>SKU / ITEM</th><th>CATEGORY</th><th>ON HAND</th><th>REORDER</th><th>VALUE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            @for (item of filteredItems(); track item.id) {
              <tr>
                <td><strong class="reference">{{ item.name }}</strong><small>{{ item.sku }}</small></td>
                <td>{{ item.category }}</td><td>{{ item.onHand }}</td><td>{{ item.reorderLevel }}</td>
                <td class="amount">{{ (item.onHand * item.unitCost) | currency:'INR':'symbol':'1.0-0' }}</td>
                <td><span class="status" [class.status-paid]="item.onHand > item.reorderLevel" [class.status-overdue]="item.onHand <= item.reorderLevel"><i></i>{{ item.onHand <= item.reorderLevel ? 'Low stock' : 'Healthy' }}</span></td>
                <td><button class="text-button" (click)="replenish(item)">+50 Inward</button></td>
              </tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ filteredItems().length }} of {{ inv.items().length }} SKUs</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'ledger') {
          <div class="table-scroll"><table><thead><tr><th>REFERENCE</th><th>ITEM</th><th>TYPE</th><th>QTY</th><th>DATE</th></tr></thead><tbody>
            @for (mv of inv.movements(); track mv.id) {
              <tr><td><strong class="reference">{{ mv.reference }}</strong><small>{{ mv.sku }}</small></td><td>{{ mv.itemName }}</td><td><span class="status" [class.status-paid]="mv.type === 'Inward'" [class.status-pending]="mv.type === 'Adjustment'" [class.status-processing]="mv.type === 'Outward'"><i></i>{{ mv.type }}</span></td><td class="amount">{{ mv.quantity > 0 ? '+' + mv.quantity : mv.quantity }}</td><td>{{ mv.date | date:'dd MMM yyyy' }}</td></tr>
            }
          </tbody></table></div>
          <div class="table-foot"><span>Showing {{ inv.movements().length }} ledger movements</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }

        @if (activeTab() === 'replenishment') {
          <div class="table-scroll"><table><thead><tr><th>SKU / ITEM</th><th>ON HAND</th><th>REORDER LEVEL</th><th>ACTION</th></tr></thead><tbody>
            @for (item of inv.lowStockItems(); track item.id) {
              <tr><td><strong class="reference">{{ item.name }}</strong><small>{{ item.sku }}</small></td><td>{{ item.onHand }}</td><td>{{ item.reorderLevel }}</td><td><button class="button button-primary btn-xs" (click)="replenish(item)">Replenish +150</button></td></tr>
            } @empty { <tr><td colspan="4" class="empty-cell">All SKUs are above reorder levels.</td></tr> }
          </tbody></table></div>
          <div class="table-foot"><span>{{ inv.lowStockItems().length }} item(s) need replenishment</span><span class="demo-note">Demo data · Saved in this browser</span></div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading"><div><h2>Action required</h2><p>Stock alerts and ledger updates</p></div><span class="alert-count">{{ inv.actionItems().length }}</span></div>
        <div class="alert-list">@for (item of inv.actionItems(); track item.title) { <div class="alert-item"><div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div><div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p><span>{{ item.meta }}</span></div><button (click)="activeTab.set('replenishment')" aria-label="View">›</button></div> }</div>
        <button class="all-alerts" (click)="skuModal.set(true)">Add new SKU <span>→</span></button>
      </section>
    </div>

    @if (skuModal()) {
      <div class="modal-backdrop" (click)="skuModal.set(false)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading"><div><h2>New SKU</h2><p>Add a product to the inventory catalogue.</p></div><button class="icon-button" (click)="skuModal.set(false)" aria-label="Close">×</button></div>
          <form (ngSubmit)="submitSku()">
            <div class="form-row"><label>SKU Code<input required [(ngModel)]="form.sku" name="sku" placeholder="SKU-..." /></label><label>Category<select [(ngModel)]="form.category" name="category"><option>Switchgear</option><option>Fasteners</option><option>Packaging</option><option>Raw Materials</option></select></label></div>
            <label>Item Name<input required [(ngModel)]="form.name" name="name" placeholder="Product description" /></label>
            <div class="form-row"><label>On hand<input required type="number" min="0" [(ngModel)]="form.onHand" name="onHand" /></label><label>Unit cost (₹)<input required type="number" min="1" [(ngModel)]="form.unitCost" name="unitCost" /></label></div>
            <div class="modal-actions"><button type="button" class="button button-secondary" (click)="skuModal.set(false)">Cancel</button><button type="submit" class="button button-primary">Save SKU</button></div>
          </form>
        </section>
      </div>
    }
  `
})
export class InventoryPageComponent {
  readonly inv = inject(InventoryDataService);
  readonly ctx = inject(WorkspaceContextService);
  period = 'This month';
  query = '';
  readonly activeTab = signal<InvTab>('catalogue');
  readonly skuModal = signal(false);
  readonly feedback = signal('');
  form = { sku: 'SKU-SW-125', name: '', category: 'Switchgear' as InventoryItem['category'], onHand: 100, reorderLevel: 50, unitCost: 950 };

  readonly filteredItems = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.inv.items().filter(i => !q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q));
  });

  replenish(item: InventoryItem): void {
    const qty = this.activeTab() === 'replenishment' ? 150 : 50;
    this.inv.adjustStock(item.id, qty, 'Inward', `REP-${Date.now().toString().slice(-4)}`);
    this.feedback.set(`Added +${qty} units to ${item.sku}.`);
  }

  submitSku(): void {
    if (!this.form.name.trim() || !this.form.sku.trim()) return;
    this.inv.addItem({ ...this.form, onHand: Number(this.form.onHand), reorderLevel: Number(this.form.reorderLevel), unitCost: Number(this.form.unitCost) });
    this.form.name = '';
    this.skuModal.set(false);
    this.feedback.set('New SKU added to catalogue.');
  }

  resetDemo(): void {
    this.inv.resetDemoData();
    this.feedback.set('Inventory demo data restored.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-inventory',
      title: 'Inventory & Stock Report',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['SKU', 'Name', 'Category', 'On Hand', 'Reorder Level', 'Unit Cost'],
      rows: this.inv.items().map(i => [i.sku, i.name, i.category, String(i.onHand), String(i.reorderLevel), String(i.unitCost)])
    });
  }
}
