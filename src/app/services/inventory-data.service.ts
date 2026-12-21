import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_INVENTORY_ITEMS, INITIAL_STOCK_MOVEMENTS } from '../data/inventory-mock-data';
import { InventoryItem, InventoryStateSnapshot, StockMovement, StockMovementType } from '../models/inventory.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-inventory-v1';

@Injectable({ providedIn: 'root' })
export class InventoryDataService {
  private readonly state = signal<InventoryStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly items = computed(() => this.state().items);
  readonly movements = computed(() => this.state().movements);

  readonly totalStockValue = computed(() =>
    this.items().reduce((s, i) => s + i.onHand * i.unitCost, 0)
  );
  readonly lowStockItems = computed(() => this.items().filter(i => i.onHand <= i.reorderLevel));

  readonly categoryBreakdown = computed(() => {
    const val = (cat: InventoryItem['category']) =>
      this.items().filter(i => i.category === cat).reduce((s, i) => s + i.onHand * i.unitCost, 0);
    return buildConicDonut([
      { label: 'Switchgear', value: val('Switchgear'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Fasteners', value: val('Fasteners'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Raw Materials', value: val('Raw Materials'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Packaging', value: val('Packaging'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-red', title: `${this.lowStockItems().length} SKU(s) below reorder`, detail: 'Trigger replenishment for critical items.', meta: 'Stock · Alert' },
    { symbol: '▤', tone: 'alert-blue', title: `${this.movements().length} recent movements`, detail: 'Inward, outward & cycle count logs.', meta: 'Ledger · Synced' },
    { symbol: '✓', tone: 'alert-violet', title: `${this.items().length} active SKUs`, detail: 'All HSN codes & unit costs mapped.', meta: 'Catalogue · Ready' }
  ]);

  addItem(input: Omit<InventoryItem, 'id'>): void {
    const cur = this.state();
    const item: InventoryItem = { ...input, id: `inv-${Date.now()}` };
    this.commit({ ...cur, items: [item, ...cur.items] });
  }

  adjustStock(itemId: string, delta: number, type: StockMovementType, reference: string): void {
    const cur = this.state();
    const item = cur.items.find(i => i.id === itemId);
    if (!item || delta === 0) return;
    const movement: StockMovement = {
      id: `mv-${Date.now()}`,
      reference: reference || `ADJ-${Date.now().toString().slice(-4)}`,
      sku: item.sku,
      itemName: item.name,
      type,
      quantity: delta,
      date: new Date().toISOString().slice(0, 10)
    };
    this.commit({
      items: cur.items.map(i => (i.id === itemId ? { ...i, onHand: Math.max(0, i.onHand + delta) } : i)),
      movements: [movement, ...cur.movements]
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): InventoryStateSnapshot {
    return { items: [...INITIAL_INVENTORY_ITEMS], movements: [...INITIAL_STOCK_MOVEMENTS] };
  }

  private commit(next: InventoryStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
