import { Injectable, computed, signal } from '@angular/core';
import {
  INITIAL_GOODS_RECEIPTS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_REQUISITIONS,
  INITIAL_SUPPLIERS
} from '../data/purchase-mock-data';
import {
  GoodsReceipt,
  PurchaseOrder,
  PurchaseOrderStatus,
  PurchaseRequisition,
  PurchaseStateSnapshot
} from '../models/purchase.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-purchase-v1';

@Injectable({ providedIn: 'root' })
export class PurchaseDataService {
  private readonly state = signal<PurchaseStateSnapshot>(this.load());

  readonly suppliers = computed(() => this.state().suppliers);
  readonly requisitions = computed(() => this.state().requisitions);
  readonly orders = computed(() => this.state().orders);
  readonly receipts = computed(() => this.state().receipts);

  readonly totalPoSpend = computed(() =>
    this.orders().filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.amount, 0)
  );
  readonly pendingApprovalsCount = computed(() =>
    this.orders().filter(o => o.status === 'Draft').length + this.requisitions().filter(r => r.status === 'Pending').length
  );
  readonly openRequisitionsCount = computed(() =>
    this.requisitions().filter(r => r.status === 'Pending' || r.status === 'Approved').length
  );

  readonly poBreakdown = computed(() => {
    const orders = this.orders();
    const sumBy = (st: PurchaseOrderStatus) => orders.filter(o => o.status === st).reduce((s, o) => s + o.amount, 0);
    return buildConicDonut([
      { label: 'Ordered', value: sumBy('Ordered'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Received', value: sumBy('Received'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Approved', value: sumBy('Approved'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Draft', value: sumBy('Draft'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-amber', title: `${this.pendingApprovalsCount()} approval(s) pending`, detail: 'Review draft POs and department requisitions.', meta: 'Procurement · Action due' },
    { symbol: '▤', tone: 'alert-blue', title: `${this.orders().filter(o => o.status === 'Ordered').length} PO(s) in transit`, detail: 'Record GRN once shipments arrive at gate.', meta: 'Receiving · Warehouse' },
    { symbol: '✓', tone: 'alert-violet', title: `${this.suppliers().length} active suppliers`, detail: 'All vendor GSTINs verified for FY 2026-27.', meta: 'Vendors · Compliance' }
  ]);

  addOrder(input: { supplier: string; expectedDate: string; itemsCount: number; amount: number }): void {
    const cur = this.state();
    const po: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-2026-${String(392 + cur.orders.length).padStart(4, '0')}`,
      supplier: input.supplier,
      date: new Date().toISOString().slice(0, 10),
      expectedDate: input.expectedDate,
      itemsCount: input.itemsCount,
      amount: input.amount,
      status: 'Draft'
    };
    this.commit({ ...cur, orders: [po, ...cur.orders] });
  }

  updateOrderStatus(id: string, status: PurchaseOrderStatus): void {
    const cur = this.state();
    this.commit({ ...cur, orders: cur.orders.map(o => (o.id === id ? { ...o, status } : o)) });
  }

  convertRequisitionToPo(reqId: string): PurchaseOrder | null {
    const cur = this.state();
    const req = cur.requisitions.find(r => r.id === reqId);
    if (!req || req.status === 'Converted') return null;
    const po: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-2026-${String(392 + cur.orders.length).padStart(4, '0')}`,
      supplier: cur.suppliers[0]?.name ?? 'Approved Vendor',
      date: new Date().toISOString().slice(0, 10),
      expectedDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      itemsCount: 5,
      amount: req.estimatedCost,
      status: 'Approved'
    };
    this.commit({
      ...cur,
      requisitions: cur.requisitions.map(r => (r.id === reqId ? { ...r, status: 'Converted' } : r)),
      orders: [po, ...cur.orders]
    });
    return po;
  }

  receiveGoods(poId: string): GoodsReceipt | null {
    const cur = this.state();
    const po = cur.orders.find(o => o.id === poId);
    if (!po || po.status === 'Received') return null;
    const grn: GoodsReceipt = {
      id: `grn-${Date.now()}`,
      grnNumber: `GRN-2026-${String(515 + cur.receipts.length).padStart(4, '0')}`,
      poNumber: po.poNumber,
      supplier: po.supplier,
      date: new Date().toISOString().slice(0, 10),
      itemsReceived: po.itemsCount,
      status: 'Accepted'
    };
    this.commit({
      ...cur,
      orders: cur.orders.map(o => (o.id === poId ? { ...o, status: 'Received' } : o)),
      receipts: [grn, ...cur.receipts]
    });
    return grn;
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): PurchaseStateSnapshot {
    return {
      suppliers: [...INITIAL_SUPPLIERS],
      requisitions: [...INITIAL_REQUISITIONS],
      orders: [...INITIAL_PURCHASE_ORDERS],
      receipts: [...INITIAL_GOODS_RECEIPTS]
    };
  }

  private load(): PurchaseStateSnapshot {
    return loadStoredState(STORAGE_KEY, () => this.defaults());
  }

  private commit(next: PurchaseStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
