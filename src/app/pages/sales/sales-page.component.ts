import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import {
  InvoiceStatus,
  PaymentMode,
  QuotationStatus,
  SalesInvoice,
  SalesOrder,
  SalesOrderStatus,
  SalesQuotation
} from '../../models/sales.models';
import { SalesDataService } from '../../services/sales-data.service';

type SalesTab = 'orders' | 'quotations' | 'invoices' | 'collections';
type ActiveModal = 'quotation' | 'order' | 'payment' | null;

@Component({
  selector: 'erp-sales-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  styleUrl: './sales-page.component.css',
  template: `
    <div class="page-heading">
      <div>
        <div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> SALES &amp; COLLECTIONS</div>
        <h1>Sales &amp; Orders</h1>
        <p>Manage quotations, sales orders, GST invoicing and customer collections.</p>
      </div>
      <div class="heading-actions">
        <erp-export-menu label="Export sales" (selected)="exportAs($event)" />
        <button class="button button-primary" (click)="openModal('quotation')">＋ <span>New quotation</span></button>
      </div>
    </div>

    <div class="filter-row">
      <div class="period-select">
        <span>◷</span>
        <select aria-label="Reporting period" [(ngModel)]="period">
          <option>This month</option>
          <option>This quarter</option>
          <option>This year</option>
        </select>
      </div>
      <div class="filter-meta">
        <span class="updated-label"><i class="status-dot"></i> Updated just now</span>
        <button class="text-button" (click)="resetDemo()">Reset demo</button>
      </div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Invoiced sales</span>
          <span class="metric-icon mint">↗</span>
        </div>
        <div class="metric-value">{{ sales.invoicedRevenue() | currency:'INR':'symbol':'1.0-0' }}</div>
        <div class="metric-foot">
          <span class="trend positive">↗ 11.4%</span>
          <span>{{ sales.invoices().length }} invoices</span>
          <div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Pending receivables</span>
          <span class="metric-icon amber">◷</span>
        </div>
        <div class="metric-value">{{ sales.pendingReceivables() | currency:'INR':'symbol':'1.0-0' }}</div>
        <div class="metric-foot">
          <span class="trend negative">↑ Due</span>
          <span>awaiting collection</span>
          <div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Active sales orders</span>
          <span class="metric-icon blue">▤</span>
        </div>
        <div class="metric-value">{{ sales.activeOrdersCount() }}</div>
        <div class="metric-foot">
          <span class="trend positive">↗ {{ sales.orders().length }} total</span>
          <span>in fulfillment</span>
          <div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Open quotations</span>
          <span class="metric-icon violet">₹</span>
        </div>
        <div class="metric-value">{{ sales.openQuotationsValue() | currency:'INR':'symbol':'1.0-0' }}</div>
        <div class="metric-foot">
          <span class="trend positive">{{ sales.openQuotations().length }} active</span>
          <span>quotes pending</span>
          <div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>
    </div>

    @if (feedback()) {
      <div class="sales-banner">
        <span>{{ feedback() }}</span>
        <button (click)="feedback.set('')" aria-label="Dismiss message">✕</button>
      </div>
    }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading">
          <div>
            <h2>Sales &amp; collections overview</h2>
            <p>Monthly booked sales vs. target</p>
          </div>
          <div class="legend">
            <span><i class="legend-dot revenue-dot"></i> Sales</span>
            <span><i class="legend-dot target-dot"></i> Target</span>
          </div>
        </div>
        <div class="chart-summary">
          <strong>{{ sales.invoicedRevenue() | currency:'INR':'symbol':'1.0-0' }}</strong>
          <span class="trend positive">↗ 13.8%</span>
          <span class="summary-caption">Booked sales ({{ period }})</span>
        </div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹30L</span><span>₹20L</span><span>₹10L</span><span>₹0</span></div>
          <div class="chart-area">
            <div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Sales performance line chart">
              <defs>
                <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stop-color="#3979e8" stop-opacity=".20" />
                  <stop offset="100%" stop-color="#3979e8" stop-opacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 150 C35 141 55 128 84 132 S140 112 166 117 S215 90 244 99 S295 79 322 87 S370 57 400 68 S448 56 478 62 S530 38 556 48 S605 27 634 38 S675 19 700 24 L700 190 L0 190 Z" fill="url(#salesFill)" />
              <path d="M0 150 C35 141 55 128 84 132 S140 112 166 117 S215 90 244 99 S295 79 322 87 S370 57 400 68 S448 56 478 62 S530 38 556 48 S605 27 634 38 S675 19 700 24" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round" />
              <path d="M0 160 C60 151 90 149 156 138 S245 129 312 119 S405 109 468 100 S570 85 624 78 S670 71 700 65" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6" />
              <circle cx="556" cy="48" r="5" fill="#fff" stroke="#3979e8" stroke-width="3" />
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading">
          <div>
            <h2>Invoice breakdown</h2>
            <p>Receivables by payment status</p>
          </div>
          <button class="more-button" (click)="openModal('payment')" title="Record payment" aria-label="Record payment">＋</button>
        </div>
        <div class="donut-area">
          <div class="donut" [style.background]="sales.invoiceBreakdown().gradient">
            <div class="donut-hole">
              <strong>{{ sales.invoiceBreakdown().total | currency:'INR':'symbol':'1.0-0' }}</strong>
              <span>Total billed</span>
            </div>
          </div>
        </div>
        <div class="breakdown-list">
          @for (item of sales.invoiceBreakdown().items; track item.status) {
            <div>
              <i class="break-dot" [class]="item.dotClass"></i>
              <span>{{ item.status }}</span>
              <strong>{{ item.pct }}%</strong>
            </div>
          }
        </div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div>
            <h2>Sales workspace</h2>
            <p>Orders, quotations, invoices and collections</p>
          </div>
          <div class="sales-segmented" role="tablist" aria-label="Sales records">
            <button class="sales-seg-btn" [class.active]="activeTab() === 'orders'" (click)="activeTab.set('orders')">
              Orders <span class="seg-count">{{ sales.orders().length }}</span>
            </button>
            <button class="sales-seg-btn" [class.active]="activeTab() === 'quotations'" (click)="activeTab.set('quotations')">
              Quotations <span class="seg-count">{{ sales.quotations().length }}</span>
            </button>
            <button class="sales-seg-btn" [class.active]="activeTab() === 'invoices'" (click)="activeTab.set('invoices')">
              Invoices <span class="seg-count">{{ sales.invoices().length }}</span>
            </button>
            <button class="sales-seg-btn" [class.active]="activeTab() === 'collections'" (click)="activeTab.set('collections')">
              Collections <span class="seg-count">{{ sales.collections().length }}</span>
            </button>
          </div>
        </div>

        @if (activeTab() === 'orders') {
          <div class="table-toolbar">
            <div class="table-search">
              <span>⌕</span>
              <input placeholder="Search orders or customers..." [ngModel]="orderQuery()" (ngModelChange)="orderQuery.set($event)" />
            </div>
            <div class="toolbar-right">
              <select [ngModel]="orderStatusFilter()" (ngModelChange)="orderStatusFilter.set($event)" aria-label="Filter orders by status">
                <option value="All">All status</option>
                @for (s of orderStatuses; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
              <button class="button button-primary btn-xs" (click)="openModal('order')">＋ Order</button>
            </div>
          </div>

          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>DELIVERY</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                  <th>INVOICE</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (ord of filteredOrders(); track ord.id) {
                  <tr>
                    <td>
                      <strong class="reference">{{ ord.orderNumber }}</strong>
                      <small>{{ ord.itemsCount }} items @if (ord.quotationRef) { · {{ ord.quotationRef }} }</small>
                    </td>
                    <td>{{ ord.customer }}</td>
                    <td>{{ ord.deliveryDate | date:'dd MMM yyyy' }}</td>
                    <td class="amount">{{ ord.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>
                      <span class="status" [class]="orderStatusClass(ord.status)"><i></i>{{ ord.status }}</span>
                    </td>
                    <td>
                      @if (hasInvoiceForOrder(ord.orderNumber)) {
                        <span>Billed</span>
                      } @else if (ord.status !== 'Cancelled') {
                        <button class="text-button" (click)="generateInvoice(ord.id)">Invoice ↗</button>
                      } @else {
                        <span>—</span>
                      }
                    </td>
                    <td>
                      <button class="row-more" (click)="cycleOrderStatus(ord)" title="Advance order status">•••</button>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="empty-cell">No sales orders match your search.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <div class="table-foot">
            <span>Showing {{ filteredOrders().length }} of {{ sales.orders().length }} orders</span>
            <span class="demo-note">Demo data · Saved in this browser</span>
          </div>
        }

        @if (activeTab() === 'quotations') {
          <div class="table-toolbar">
            <div class="table-search">
              <span>⌕</span>
              <input placeholder="Search quotations or customers..." [ngModel]="quoteQuery()" (ngModelChange)="quoteQuery.set($event)" />
            </div>
            <div class="toolbar-right">
              <select [ngModel]="quoteStatusFilter()" (ngModelChange)="quoteStatusFilter.set($event)" aria-label="Filter quotations by status">
                <option value="All">All status</option>
                @for (s of quotationStatuses; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
              <button class="button button-primary btn-xs" (click)="openModal('quotation')">＋ Quote</button>
            </div>
          </div>

          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>QUOTATION</th>
                  <th>CUSTOMER</th>
                  <th>VALID UNTIL</th>
                  <th>TOTAL (INCL. GST)</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (qt of filteredQuotations(); track qt.id) {
                  <tr>
                    <td>
                      <strong class="reference">{{ qt.quoteNumber }}</strong>
                      <small>{{ qt.itemsCount }} items</small>
                    </td>
                    <td>{{ qt.customer }}</td>
                    <td>{{ qt.validUntil | date:'dd MMM yyyy' }}</td>
                    <td class="amount">{{ qt.total | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>
                      <span class="status" [class]="quoteStatusClass(qt.status)"><i></i>{{ qt.status }}</span>
                    </td>
                    <td>
                      @if (qt.status !== 'Converted' && qt.status !== 'Expired') {
                        <button class="text-button" (click)="convertQuote(qt.id)">Convert → Order</button>
                      } @else {
                        <span>—</span>
                      }
                    </td>
                    <td>
                      @if (qt.status !== 'Converted') {
                        <button class="row-more" (click)="cycleQuoteStatus(qt)" title="Cycle quotation status">•••</button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="empty-cell">No quotations match your search.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <div class="table-foot">
            <span>Showing {{ filteredQuotations().length }} of {{ sales.quotations().length }} quotations</span>
            <span class="demo-note">Demo data · Saved in this browser</span>
          </div>
        }

        @if (activeTab() === 'invoices') {
          <div class="table-toolbar">
            <div class="table-search">
              <span>⌕</span>
              <input placeholder="Search invoices or customers..." [ngModel]="invoiceQuery()" (ngModelChange)="invoiceQuery.set($event)" />
            </div>
            <div class="toolbar-right">
              <select [ngModel]="invoiceStatusFilter()" (ngModelChange)="invoiceStatusFilter.set($event)" aria-label="Filter invoices by status">
                <option value="All">All status</option>
                @for (s of invoiceStatuses; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
              <button class="button button-primary btn-xs" (click)="openModal('payment')">＋ Payment</button>
            </div>
          </div>

          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>INVOICE</th>
                  <th>CUSTOMER</th>
                  <th>DUE DATE</th>
                  <th>AMOUNT</th>
                  <th>BALANCE</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                @for (inv of filteredInvoices(); track inv.id) {
                  <tr>
                    <td>
                      <strong class="reference">{{ inv.invoiceNumber }}</strong>
                      <small>{{ inv.orderNumber ?? 'Direct invoice' }}</small>
                    </td>
                    <td>{{ inv.customer }}</td>
                    <td>{{ inv.dueDate | date:'dd MMM yyyy' }}</td>
                    <td class="amount">{{ inv.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ (inv.amount - inv.paidAmount) | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>
                      <span class="status" [class]="invoiceStatusClass(inv.status)"><i></i>{{ inv.status }}</span>
                    </td>
                    <td>
                      @if (inv.status !== 'Paid') {
                        <button class="text-button" (click)="openPaymentFor(inv)">Pay ↗</button>
                      } @else {
                        <span>Settled</span>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="empty-cell">No invoices match your search.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <div class="table-foot">
            <span>Showing {{ filteredInvoices().length }} of {{ sales.invoices().length }} invoices</span>
            <span class="demo-note">Demo data · Saved in this browser</span>
          </div>
        }

        @if (activeTab() === 'collections') {
          <div class="table-toolbar">
            <div class="table-search">
              <span>⌕</span>
              <input placeholder="Search receipts or customers..." [ngModel]="collectionQuery()" (ngModelChange)="collectionQuery.set($event)" />
            </div>
            <button class="button button-primary btn-xs" (click)="openModal('payment')">＋ Record payment</button>
          </div>

          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>RECEIPT</th>
                  <th>INVOICE</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>MODE</th>
                  <th>AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                @for (col of filteredCollections(); track col.id) {
                  <tr>
                    <td><strong class="reference">{{ col.receiptNumber }}</strong></td>
                    <td>{{ col.invoiceNumber }}</td>
                    <td>{{ col.customer }}</td>
                    <td>{{ col.date | date:'dd MMM yyyy' }}</td>
                    <td>{{ col.mode }}</td>
                    <td class="amount">{{ col.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="empty-cell">No collection receipts found.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <div class="table-foot">
            <span>Showing {{ filteredCollections().length }} of {{ sales.collections().length }} receipts</span>
            <span class="demo-note">Total collected: {{ sales.collectionsReceived() | currency:'INR':'symbol':'1.0-0' }}</span>
          </div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading">
          <div>
            <h2>Action required</h2>
            <p>Sales items and recent receipts</p>
          </div>
          <span class="alert-count">{{ sales.actionItems().length }}</span>
        </div>

        <div class="alert-list">
          @for (item of sales.actionItems(); track item.title) {
            <div class="alert-item">
              <div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div>
              <div>
                <strong>{{ item.title }}</strong>
                <p>{{ item.detail }}</p>
                <span>{{ item.meta }}</span>
              </div>
              <button (click)="activeTab.set('invoices')" aria-label="View">›</button>
            </div>
          }
        </div>

        <div class="receipt-subhead">Recent collections</div>
        <div class="alert-list">
          @for (col of sales.collections().slice(0, 2); track col.id) {
            <div class="alert-item">
              <div class="alert-symbol alert-blue">₹</div>
              <div>
                <strong>{{ col.receiptNumber }} · {{ col.mode }}</strong>
                <p>{{ col.customer }} ({{ col.invoiceNumber }})</p>
                <span>{{ col.amount | currency:'INR':'symbol':'1.0-0' }} · {{ col.date | date:'dd MMM' }}</span>
              </div>
            </div>
          }
        </div>

        <button class="all-alerts" (click)="openModal('payment')">Record collection <span>→</span></button>
      </section>
    </div>

    <!-- New Quotation Modal -->
    @if (activeModal() === 'quotation') {
      <div class="modal-backdrop" (click)="activeModal.set(null)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div><h2>New quotation</h2><p>Create a GST-inclusive customer quote.</p></div>
            <button class="icon-button" (click)="activeModal.set(null)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submitQuotation()">
            <label>Customer <input required [(ngModel)]="quoteForm.customer" name="qCustomer" placeholder="e.g. Aarav Distributors" /></label>
            <div class="form-row">
              <label>Items count <input required type="number" min="1" [(ngModel)]="quoteForm.itemsCount" name="qItems" /></label>
              <label>Valid until <input required type="date" [(ngModel)]="quoteForm.validUntil" name="qValid" /></label>
            </div>
            <label>Subtotal (₹) <input required type="number" min="1" [(ngModel)]="quoteForm.subtotal" name="qSubtotal" /></label>
            <div class="quote-preview">
              <span>18% GST: {{ quoteForm.subtotal * 0.18 | currency:'INR':'symbol':'1.0-0' }}</span>
              <strong>Total: {{ quoteForm.subtotal * 1.18 | currency:'INR':'symbol':'1.0-0' }}</strong>
            </div>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="activeModal.set(null)">Cancel</button>
              <button type="submit" class="button button-primary">Save quotation</button>
            </div>
          </form>
        </section>
      </div>
    }

    <!-- New Order Modal -->
    @if (activeModal() === 'order') {
      <div class="modal-backdrop" (click)="activeModal.set(null)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div><h2>New sales order</h2><p>Confirm a direct sales order for fulfillment.</p></div>
            <button class="icon-button" (click)="activeModal.set(null)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submitOrder()">
            <label>Customer <input required [(ngModel)]="orderForm.customer" name="oCustomer" placeholder="Customer name" /></label>
            <div class="form-row">
              <label>Items count <input required type="number" min="1" [(ngModel)]="orderForm.itemsCount" name="oItems" /></label>
              <label>Delivery date <input required type="date" [(ngModel)]="orderForm.deliveryDate" name="oDelivery" /></label>
            </div>
            <label>Order amount (₹) <input required type="number" min="1" [(ngModel)]="orderForm.amount" name="oAmount" /></label>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="activeModal.set(null)">Cancel</button>
              <button type="submit" class="button button-primary">Create order</button>
            </div>
          </form>
        </section>
      </div>
    }

    <!-- Record Payment Modal -->
    @if (activeModal() === 'payment') {
      <div class="modal-backdrop" (click)="activeModal.set(null)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div><h2>Record collection</h2><p>Apply a payment receipt against an open invoice.</p></div>
            <button class="icon-button" (click)="activeModal.set(null)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submitPayment()">
            <label>Invoice
              <select required [(ngModel)]="paymentForm.invoiceId" name="pInvoice" (ngModelChange)="onPaymentInvoiceChange($event)">
                @for (inv of unpaidInvoices(); track inv.id) {
                  <option [value]="inv.id">
                    {{ inv.invoiceNumber }} — {{ inv.customer }} (Bal: ₹{{ inv.amount - inv.paidAmount }})
                  </option>
                }
              </select>
            </label>
            <div class="form-row">
              <label>Amount (₹) <input required type="number" min="1" [(ngModel)]="paymentForm.amount" name="pAmount" /></label>
              <label>Payment mode
                <select [(ngModel)]="paymentForm.mode" name="pMode">
                  @for (m of paymentModes; track m) {
                    <option [value]="m">{{ m }}</option>
                  }
                </select>
              </label>
            </div>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="activeModal.set(null)">Cancel</button>
              <button type="submit" class="button button-primary" [disabled]="!unpaidInvoices().length">Record payment</button>
            </div>
          </form>
        </section>
      </div>
    }
  `
})
export class SalesPageComponent {
  readonly sales = inject(SalesDataService);
  readonly ctx = inject(WorkspaceContextService);

  readonly orderStatuses: SalesOrderStatus[] = ['Confirmed', 'Packing', 'Dispatched', 'Delivered', 'Cancelled'];
  readonly quotationStatuses: QuotationStatus[] = ['Draft', 'Sent', 'Accepted', 'Converted', 'Expired'];
  readonly invoiceStatuses: InvoiceStatus[] = ['Paid', 'Partial', 'Unpaid', 'Overdue'];
  readonly paymentModes: PaymentMode[] = ['NEFT', 'RTGS', 'UPI', 'Cheque'];

  period = 'This month';
  readonly activeTab = signal<SalesTab>('orders');
  readonly activeModal = signal<ActiveModal>(null);
  readonly feedback = signal('');

  readonly orderQuery = signal('');
  readonly orderStatusFilter = signal<'All' | SalesOrderStatus>('All');
  readonly quoteQuery = signal('');
  readonly quoteStatusFilter = signal<'All' | QuotationStatus>('All');
  readonly invoiceQuery = signal('');
  readonly invoiceStatusFilter = signal<'All' | InvoiceStatus>('All');
  readonly collectionQuery = signal('');

  readonly unpaidInvoices = computed(() =>
    this.sales.invoices().filter(inv => inv.status !== 'Paid')
  );

  readonly filteredOrders = computed(() => {
    const q = this.orderQuery().trim().toLowerCase();
    const st = this.orderStatusFilter();
    return this.sales.orders().filter(
      o => (st === 'All' || o.status === st) && (!q || o.orderNumber.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q))
    );
  });

  readonly filteredQuotations = computed(() => {
    const q = this.quoteQuery().trim().toLowerCase();
    const st = this.quoteStatusFilter();
    return this.sales.quotations().filter(
      qt => (st === 'All' || qt.status === st) && (!q || qt.quoteNumber.toLowerCase().includes(q) || qt.customer.toLowerCase().includes(q))
    );
  });

  readonly filteredInvoices = computed(() => {
    const q = this.invoiceQuery().trim().toLowerCase();
    const st = this.invoiceStatusFilter();
    return this.sales.invoices().filter(
      inv => (st === 'All' || inv.status === st) && (!q || inv.invoiceNumber.toLowerCase().includes(q) || inv.customer.toLowerCase().includes(q))
    );
  });

  readonly filteredCollections = computed(() => {
    const q = this.collectionQuery().trim().toLowerCase();
    if (!q) return this.sales.collections();
    return this.sales.collections().filter(
      c =>
        c.receiptNumber.toLowerCase().includes(q) ||
        c.invoiceNumber.toLowerCase().includes(q) ||
        c.customer.toLowerCase().includes(q)
    );
  });

  quoteForm = { customer: '', itemsCount: 5, validUntil: '2026-12-31', subtotal: 150000 };
  orderForm = { customer: '', itemsCount: 6, deliveryDate: '2026-12-27', amount: 180000 };
  paymentForm = { invoiceId: '', amount: 0, mode: 'NEFT' as PaymentMode };

  hasInvoiceForOrder(orderNumber: string): boolean {
    return this.sales.invoices().some(inv => inv.orderNumber === orderNumber);
  }

  orderStatusClass(status: SalesOrderStatus): string {
    switch (status) {
      case 'Delivered':
        return 'status status-paid';
      case 'Cancelled':
        return 'status status-overdue';
      case 'Confirmed':
        return 'status status-pending';
      default:
        return 'status status-processing';
    }
  }

  quoteStatusClass(status: QuotationStatus): string {
    switch (status) {
      case 'Converted':
      case 'Accepted':
        return 'status status-paid';
      case 'Expired':
        return 'status status-overdue';
      case 'Draft':
        return 'status status-pending';
      default:
        return 'status status-processing';
    }
  }

  invoiceStatusClass(status: InvoiceStatus): string {
    switch (status) {
      case 'Paid':
        return 'status status-paid';
      case 'Overdue':
        return 'status status-overdue';
      case 'Partial':
      case 'Unpaid':
        return 'status status-pending';
    }
  }

  openModal(modal: ActiveModal): void {
    if (modal === 'payment') {
      const first = this.unpaidInvoices()[0];
      if (first) {
        this.paymentForm.invoiceId = first.id;
        this.paymentForm.amount = first.amount - first.paidAmount;
      }
    }
    this.activeModal.set(modal);
  }

  openPaymentFor(inv: SalesInvoice): void {
    this.paymentForm.invoiceId = inv.id;
    this.paymentForm.amount = inv.amount - inv.paidAmount;
    this.activeModal.set('payment');
  }

  onPaymentInvoiceChange(invoiceId: string): void {
    const inv = this.sales.invoices().find(i => i.id === invoiceId);
    if (inv) {
      this.paymentForm.amount = inv.amount - inv.paidAmount;
    }
  }

  cycleOrderStatus(order: SalesOrder): void {
    const cycle: SalesOrderStatus[] = ['Confirmed', 'Packing', 'Dispatched', 'Delivered'];
    const idx = cycle.indexOf(order.status);
    const next = cycle[(idx + 1) % cycle.length];
    this.sales.updateOrderStatus(order.id, next);
    this.feedback.set(`${order.orderNumber} updated to ${next}.`);
  }

  cycleQuoteStatus(quote: SalesQuotation): void {
    const cycle: QuotationStatus[] = ['Draft', 'Sent', 'Accepted', 'Expired'];
    const idx = cycle.indexOf(quote.status);
    const next = cycle[(idx + 1) % cycle.length];
    this.sales.updateQuotationStatus(quote.id, next);
  }

  convertQuote(quoteId: string): void {
    const order = this.sales.convertQuotationToOrder(quoteId);
    if (order) {
      this.activeTab.set('orders');
      this.feedback.set(`Converted quotation to Sales Order ${order.orderNumber}.`);
    }
  }

  generateInvoice(orderId: string): void {
    const inv = this.sales.generateInvoiceFromOrder(orderId);
    if (inv) {
      this.activeTab.set('invoices');
      this.feedback.set(`Generated Invoice ${inv.invoiceNumber}.`);
    }
  }

  submitQuotation(): void {
    if (!this.quoteForm.customer.trim() || this.quoteForm.subtotal <= 0) return;
    this.sales.addQuotation({
      customer: this.quoteForm.customer.trim(),
      validUntil: this.quoteForm.validUntil,
      itemsCount: Number(this.quoteForm.itemsCount) || 1,
      subtotal: Number(this.quoteForm.subtotal)
    });
    this.quoteForm.customer = '';
    this.activeModal.set(null);
    this.activeTab.set('quotations');
    this.feedback.set('New quotation created.');
  }

  submitOrder(): void {
    if (!this.orderForm.customer.trim() || this.orderForm.amount <= 0) return;
    this.sales.addOrder({
      customer: this.orderForm.customer.trim(),
      deliveryDate: this.orderForm.deliveryDate,
      itemsCount: Number(this.orderForm.itemsCount) || 1,
      amount: Number(this.orderForm.amount)
    });
    this.orderForm.customer = '';
    this.activeModal.set(null);
    this.activeTab.set('orders');
    this.feedback.set('New sales order confirmed.');
  }

  submitPayment(): void {
    if (!this.paymentForm.invoiceId || this.paymentForm.amount <= 0) return;
    const receipt = this.sales.recordPayment(
      this.paymentForm.invoiceId,
      Number(this.paymentForm.amount),
      this.paymentForm.mode
    );
    this.activeModal.set(null);
    if (receipt) {
      this.activeTab.set('collections');
      this.feedback.set(`Recorded receipt ${receipt.receiptNumber} for ${receipt.invoiceNumber}.`);
    }
  }

  resetDemo(): void {
    this.sales.resetDemoData();
    this.feedback.set('Sales demo data restored to defaults.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-sales-orders',
      title: 'Sales & Orders Report',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Order Number', 'Customer', 'Date', 'Delivery Date', 'Items', 'Amount', 'Status'],
      rows: this.sales.orders().map(o => [
        o.orderNumber,
        o.customer,
        o.date,
        o.deliveryDate,
        String(o.itemsCount),
        String(o.amount),
        o.status
      ])
    });
  }
}
