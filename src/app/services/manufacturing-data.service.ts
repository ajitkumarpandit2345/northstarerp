import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_BOMS, INITIAL_QC_CHECKS, INITIAL_WORK_ORDERS } from '../data/manufacturing-mock-data';
import { ManufacturingStateSnapshot, WorkOrder, WorkOrderStatus } from '../models/manufacturing.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-manufacturing-v1';

@Injectable({ providedIn: 'root' })
export class ManufacturingDataService {
  private readonly state = signal<ManufacturingStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly boms = computed(() => this.state().boms);
  readonly workOrders = computed(() => this.state().workOrders);
  readonly qcChecks = computed(() => this.state().qcChecks);

  readonly totalUnitsPlanned = computed(() => this.workOrders().reduce((s, w) => s + w.quantity, 0));
  readonly qcPendingCount = computed(() => this.workOrders().filter(w => w.status === 'QC Pending').length);
  readonly activeWoCount = computed(() => this.workOrders().filter(w => w.status !== 'Completed').length);

  readonly woBreakdown = computed(() => {
    const count = (st: WorkOrderStatus) => this.workOrders().filter(w => w.status === st).length;
    return buildConicDonut([
      { label: 'In Progress', value: count('In Progress'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Completed', value: count('Completed'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'QC Pending', value: count('QC Pending'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Planned', value: count('Planned'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-amber', title: `${this.qcPendingCount()} batch(es) awaiting QC`, detail: 'Complete inspection to release finished goods.', meta: 'Quality · Floor' },
    { symbol: '⚙', tone: 'alert-blue', title: `${this.activeWoCount()} active work order(s)`, detail: 'Track assembly line progress against due dates.', meta: 'Production · Schedule' },
    { symbol: '✓', tone: 'alert-violet', title: `${this.boms().length} active BOMs`, detail: 'Standard costing updated for Q4.', meta: 'Engineering · Synced' }
  ]);

  addWorkOrder(input: { productName: string; quantity: number; dueDate: string }): void {
    const cur = this.state();
    const wo: WorkOrder = {
      id: `wo-${Date.now()}`,
      woNumber: `WO-2026-${String(310 + cur.workOrders.length).padStart(4, '0')}`,
      ...input,
      status: 'Planned'
    };
    this.commit({ ...cur, workOrders: [wo, ...cur.workOrders] });
  }

  advanceWorkOrder(id: string): void {
    const cycle: WorkOrderStatus[] = ['Planned', 'In Progress', 'QC Pending', 'Completed'];
    const cur = this.state();
    this.commit({
      ...cur,
      workOrders: cur.workOrders.map(w => (w.id === id ? { ...w, status: cycle[(cycle.indexOf(w.status) + 1) % cycle.length] } : w))
    });
  }

  passQc(id: string): void {
    const cur = this.state();
    this.commit({
      ...cur,
      qcChecks: cur.qcChecks.map(q => (q.id === id ? { ...q, result: 'Pass' } : q))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): ManufacturingStateSnapshot {
    return { boms: [...INITIAL_BOMS], workOrders: [...INITIAL_WORK_ORDERS], qcChecks: [...INITIAL_QC_CHECKS] };
  }

  private commit(next: ManufacturingStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
