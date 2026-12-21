import { InventoryItem, StockMovement } from '../models/inventory.models';

export const INITIAL_INVENTORY_ITEMS: InventoryItem[] = [
  { id: 'inv-1', sku: 'SKU-SW-101', name: '3-Phase MCB 63A', category: 'Switchgear', onHand: 420, reorderLevel: 150, unitCost: 1450 },
  { id: 'inv-2', sku: 'SKU-RM-204', name: '304 Stainless Sheet (kg)', category: 'Raw Materials', onHand: 95, reorderLevel: 200, unitCost: 370 },
  { id: 'inv-3', sku: 'SKU-FS-310', name: 'Hex Bolt M12 Pack (100)', category: 'Fasteners', onHand: 680, reorderLevel: 250, unitCost: 420 },
  { id: 'inv-4', sku: 'SKU-PK-405', name: 'Corrugated Export Box', category: 'Packaging', onHand: 180, reorderLevel: 300, unitCost: 45 },
  { id: 'inv-5', sku: 'SKU-SW-118', name: 'Industrial Contactor 40A', category: 'Switchgear', onHand: 210, reorderLevel: 100, unitCost: 2250 }
];

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  { id: 'mv-1', reference: 'GRN-2026-0514', sku: 'SKU-PK-405', itemName: 'Corrugated Export Box', type: 'Inward', quantity: 500, date: '2026-12-17' },
  { id: 'mv-2', reference: 'SO-2026-0842', sku: 'SKU-SW-101', itemName: '3-Phase MCB 63A', type: 'Outward', quantity: -80, date: '2026-12-20' },
  { id: 'mv-3', reference: 'ADJ-2026-0091', sku: 'SKU-RM-204', itemName: '304 Stainless Sheet (kg)', type: 'Adjustment', quantity: -15, date: '2026-12-19' }
];
