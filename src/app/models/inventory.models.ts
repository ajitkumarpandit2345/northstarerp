export type StockMovementType = 'Inward' | 'Outward' | 'Adjustment';

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Switchgear' | 'Fasteners' | 'Packaging' | 'Raw Materials';
  onHand: number;
  reorderLevel: number;
  unitCost: number;
}

export interface StockMovement {
  id: string;
  reference: string;
  sku: string;
  itemName: string;
  type: StockMovementType;
  quantity: number;
  date: string;
}

export interface InventoryStateSnapshot {
  items: InventoryItem[];
  movements: StockMovement[];
}
