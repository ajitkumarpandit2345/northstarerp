import { Injectable, computed, signal } from '@angular/core';
import {
  INITIAL_SALES_COLLECTIONS,
  INITIAL_SALES_INVOICES,
  INITIAL_SALES_ORDERS,
  INITIAL_SALES_QUOTATIONS
} from '../data/sales-mock-data';
import {
  InvoiceStatus,
  PaymentMode,
  QuotationStatus,
  SalesCollection,
  SalesInvoice,
  SalesOrder,
  SalesOrderStatus,
  SalesQuotation,
  SalesStateSnapshot
} from '../models/sales.models';

const SALES_STORAGE_KEY = 'northstar-erp-sales-v1';

@Injectable({ providedIn: 'root' })
export class SalesDataService {
  private readonly state = signal<SalesStateSnapshot>(this.loadState());

  readonly quotations = computed(() => this.state().quotations);
  readonly orders = computed(() => this.state().orders);
  readonly invoices = computed(() => this.state().invoices);
  readonly collections = computed(() => this.state().collections);

  readonly invoicedRevenue = computed(() =>
    this.invoices().reduce((sum, inv) => sum + inv.amount, 0)
  );

  readonly pendingReceivables = computed(() =>
    this.invoices()
      .filter(inv => inv.status !== 'Paid')
      .reduce((sum, inv) => sum + Math.max(0, inv.amount - inv.paidAmount), 0)
  );

  readonly activeOrders = computed(() =>
    this.orders().filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled')
  );

  readonly activeOrdersCount = computed(() => this.activeOrders().length);

  readonly openQuotations = computed(() =>
    this.quotations().filter(q => q.status === 'Draft' || q.status === 'Sent' || q.status === 'Accepted')
  );

  readonly openQuotationsValue = computed(() =>
    this.openQuotations().reduce((sum, q) => sum + q.total, 0)
  );

  readonly collectionsReceived = computed(() =>
    this.collections().reduce((sum, c) => sum + c.amount, 0)
  );

  readonly invoiceBreakdown = computed(() => {
    const statuses: Array<{ status: InvoiceStatus; color: string; dotClass: string }> = [
      { status: 'Paid', color: '#3979e8', dotClass: 'dot-one' },
      { status: 'Partial', color: '#20aa83', dotClass: 'dot-two' },
      { status: 'Unpaid', color: '#f0b75e', dotClass: 'dot-three' },
      { status: 'Overdue', color: '#a999e8', dotClass: 'dot-four' }
    ];
    const invoices = this.invoices();
    const total = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    let cursor = 0;
    const segments: string[] = [];

    const items = statuses.map(s => {
      const value = invoices
        .filter(inv => inv.status === s.status)
        .reduce((sum, inv) => sum + inv.amount, 0);
      const pct = total ? Math.round((value / total) * 100) : 0;
      const start = cursor;
      cursor += pct;
      segments.push(`${s.color} ${start}% ${cursor}%`);
      return { ...s, value, pct };
    });

    const gradient = total
      ? `conic-gradient(${segments.join(', ')})`
      : 'conic-gradient(#e9edf3 0 100%)';

    return { total, items, gradient };
  });

  readonly actionItems = computed(() => {
    const overdueInvoices = this.invoices().filter(i => i.status === 'Overdue');
    const overdueTotal = overdueInvoices.reduce((s, i) => s + (i.amount - i.paidAmount), 0);
    const pendingDispatch = this.orders().filter(o => o.status === 'Confirmed' || o.status === 'Packing').length;
    const acceptedQuotes = this.quotations().filter(q => q.status === 'Accepted').length;

    return [
      {
        symbol: '!',
        tone: 'alert-red',
        title: `${overdueInvoices.length} overdue invoice(s)`,
        detail: `₹${(overdueTotal / 100000).toFixed(2)}L past due date.`,
        meta: 'Invoices · Follow-up'
      },
      {
        symbol: '▤',
        tone: 'alert-amber',
        title: `${pendingDispatch} order(s) awaiting dispatch`,
        detail: 'Confirm packing and schedule logistics.',
        meta: 'Orders · Fulfillment'
      },
      {
        symbol: '✓',
        tone: 'alert-blue',
        title: `${acceptedQuotes} accepted quotation(s)`,
        detail: 'Ready to convert into confirmed sales orders.',
        meta: 'Quotations · Action due'
      }
    ];
  });

  addQuotation(input: {
    customer: string;
    validUntil: string;
    itemsCount: number;
    subtotal: number;
    status?: QuotationStatus;
  }): void {
    const current = this.state();
    const gstAmount = Math.round(input.subtotal * 0.18);
    const quotation: SalesQuotation = {
      id: `qt-${Date.now()}`,
      quoteNumber: `QT-2026-${String(413 + current.quotations.length).padStart(4, '0')}`,
      customer: input.customer,
      date: this.todayIso(),
      validUntil: input.validUntil,
      itemsCount: input.itemsCount,
      subtotal: input.subtotal,
      gstAmount,
      total: input.subtotal + gstAmount,
      status: input.status ?? 'Sent'
    };
    this.commit({
      ...current,
      quotations: [quotation, ...current.quotations]
    });
  }

  updateQuotationStatus(id: string, status: QuotationStatus): void {
    const current = this.state();
    this.commit({
      ...current,
      quotations: current.quotations.map(q => (q.id === id ? { ...q, status } : q))
    });
  }

  convertQuotationToOrder(quotationId: string): SalesOrder | null {
    const current = this.state();
    const quote = current.quotations.find(q => q.id === quotationId);
    if (!quote || quote.status === 'Converted') return null;

    const order: SalesOrder = {
      id: `so-${Date.now()}`,
      orderNumber: `SO-2026-${String(843 + current.orders.length).padStart(4, '0')}`,
      customer: quote.customer,
      date: this.todayIso(),
      deliveryDate: this.plusDaysIso(5),
      itemsCount: quote.itemsCount,
      amount: quote.total,
      status: 'Confirmed',
      quotationRef: quote.quoteNumber
    };

    this.commit({
      ...current,
      quotations: current.quotations.map(q => (q.id === quotationId ? { ...q, status: 'Converted' } : q)),
      orders: [order, ...current.orders]
    });
    return order;
  }

  addOrder(input: { customer: string; deliveryDate: string; itemsCount: number; amount: number }): void {
    const current = this.state();
    const order: SalesOrder = {
      id: `so-${Date.now()}`,
      orderNumber: `SO-2026-${String(843 + current.orders.length).padStart(4, '0')}`,
      customer: input.customer,
      date: this.todayIso(),
      deliveryDate: input.deliveryDate,
      itemsCount: input.itemsCount,
      amount: input.amount,
      status: 'Confirmed'
    };
    this.commit({
      ...current,
      orders: [order, ...current.orders]
    });
  }

  updateOrderStatus(orderId: string, status: SalesOrderStatus): void {
    const current = this.state();
    this.commit({
      ...current,
      orders: current.orders.map(o => (o.id === orderId ? { ...o, status } : o))
    });
  }

  generateInvoiceFromOrder(orderId: string): SalesInvoice | null {
    const current = this.state();
    const order = current.orders.find(o => o.id === orderId);
    if (!order) return null;

    const existing = current.invoices.find(inv => inv.orderNumber === order.orderNumber);
    if (existing) return existing;

    const invoice: SalesInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2026-${String(1221 + current.invoices.length).padStart(4, '0')}`,
      orderNumber: order.orderNumber,
      customer: order.customer,
      date: this.todayIso(),
      dueDate: this.plusDaysIso(15),
      amount: order.amount,
      paidAmount: 0,
      status: 'Unpaid'
    };

    this.commit({
      ...current,
      invoices: [invoice, ...current.invoices]
    });
    return invoice;
  }

  recordPayment(invoiceId: string, amount: number, mode: PaymentMode): SalesCollection | null {
    const current = this.state();
    const invoice = current.invoices.find(inv => inv.id === invoiceId);
    if (!invoice || amount <= 0) return null;

    const newPaid = Math.min(invoice.amount, invoice.paidAmount + amount);
    const nextStatus: InvoiceStatus = newPaid >= invoice.amount ? 'Paid' : 'Partial';

    const receipt: SalesCollection = {
      id: `col-${Date.now()}`,
      receiptNumber: `RCP-2026-${String(319 + current.collections.length).padStart(4, '0')}`,
      invoiceNumber: invoice.invoiceNumber,
      customer: invoice.customer,
      date: this.todayIso(),
      amount: Math.min(amount, invoice.amount - invoice.paidAmount) || amount,
      mode
    };

    this.commit({
      ...current,
      invoices: current.invoices.map(inv =>
        inv.id === invoiceId ? { ...inv, paidAmount: newPaid, status: nextStatus } : inv
      ),
      collections: [receipt, ...current.collections]
    });
    return receipt;
  }

  resetDemoData(): void {
    this.commit(this.defaultSnapshot());
  }

  private todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private plusDaysIso(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  private defaultSnapshot(): SalesStateSnapshot {
    return {
      quotations: [...INITIAL_SALES_QUOTATIONS],
      orders: [...INITIAL_SALES_ORDERS],
      invoices: [...INITIAL_SALES_INVOICES],
      collections: [...INITIAL_SALES_COLLECTIONS]
    };
  }

  private loadState(): SalesStateSnapshot {
    try {
      const raw = localStorage.getItem(SALES_STORAGE_KEY);
      if (!raw) return this.defaultSnapshot();
      const parsed = JSON.parse(raw) as Partial<SalesStateSnapshot>;
      return {
        quotations: parsed.quotations ?? [...INITIAL_SALES_QUOTATIONS],
        orders: parsed.orders ?? [...INITIAL_SALES_ORDERS],
        invoices: parsed.invoices ?? [...INITIAL_SALES_INVOICES],
        collections: parsed.collections ?? [...INITIAL_SALES_COLLECTIONS]
      };
    } catch {
      return this.defaultSnapshot();
    }
  }

  private commit(next: SalesStateSnapshot): void {
    this.state.set(next);
    try {
      localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }
}
