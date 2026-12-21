import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_PICK_TASKS, INITIAL_TRANSFERS, INITIAL_WAREHOUSE_LOCATIONS } from '../data/warehouse-mock-data';
import { PickStatus, StockTransfer, TransferStatus, WarehouseStateSnapshot } from '../models/warehouse.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-warehouse-v1';

@Injectable({ providedIn: 'root' })
export class WarehouseDataService {
  private readonly state = signal<WarehouseStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly locations = computed(() => this.state().locations);
  readonly tasks = computed(() => this.state().tasks);
  readonly transfers = computed(() => this.state().transfers);

  readonly avgUtilization = computed(() => {
    const locs = this.locations();
    return locs.length ? Math.round(locs.reduce((s, l) => s + l.utilizationPct, 0) / locs.length) : 0;
  });

  readonly pendingPickCount = computed(() => this.tasks().filter(t => t.status !== 'Dispatched').length);
  readonly inTransitCount = computed(() => this.transfers().filter(t => t.status === 'In Transit').length);

  readonly hubBreakdown = computed(() => {
    const colors = ['#3979e8', '#20aa83', '#f0b75e', '#a999e8'];
    const dots = ['dot-one', 'dot-two', 'dot-three', 'dot-four'];
    return buildConicDonut(
      this.locations().map((l, idx) => ({
        label: l.code,
        value: l.binsUsed,
        color: colors[idx % colors.length],
        dotClass: dots[idx % dots.length]
      }))
    );
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-amber', title: `${this.pendingPickCount()} pick/pack task(s) open`, detail: 'Complete picking & packing for today’s dispatches.', meta: 'Fulfillment · Floor' },
    { symbol: '⇄', tone: 'alert-blue', title: `${this.inTransitCount()} transfer(s) in transit`, detail: 'Confirm hub receipt on arrival.', meta: 'Transfers · Logistics' },
    { symbol: '▥', tone: 'alert-violet', title: `Mumbai Hub at 86% capacity`, detail: 'Consider rebalancing overflow to Pune Plant.', meta: 'Capacity · Alert' }
  ]);

  advancePickTask(id: string): void {
    const cycle: PickStatus[] = ['Pending', 'Picking', 'Packed', 'Dispatched'];
    const cur = this.state();
    this.commit({
      ...cur,
      tasks: cur.tasks.map(t => (t.id === id ? { ...t, status: cycle[(cycle.indexOf(t.status) + 1) % cycle.length] } : t))
    });
  }

  createTransfer(input: { fromHub: string; toHub: string; itemsCount: number }): void {
    const cur = this.state();
    const tr: StockTransfer = {
      id: `tr-${Date.now()}`,
      transferNumber: `TRF-2026-${String(212 + cur.transfers.length).padStart(4, '0')}`,
      fromHub: input.fromHub,
      toHub: input.toHub,
      itemsCount: input.itemsCount,
      date: new Date().toISOString().slice(0, 10),
      status: 'Requested'
    };
    this.commit({ ...cur, transfers: [tr, ...cur.transfers] });
  }

  advanceTransfer(id: string): void {
    const cycle: TransferStatus[] = ['Requested', 'In Transit', 'Completed'];
    const cur = this.state();
    this.commit({
      ...cur,
      transfers: cur.transfers.map(t => (t.id === id ? { ...t, status: cycle[(cycle.indexOf(t.status) + 1) % cycle.length] } : t))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): WarehouseStateSnapshot {
    return {
      locations: [...INITIAL_WAREHOUSE_LOCATIONS],
      tasks: [...INITIAL_PICK_TASKS],
      transfers: [...INITIAL_TRANSFERS]
    };
  }

  private commit(next: WarehouseStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
