import { GoodsReceipt, PurchaseOrder, PurchaseRequisition, Supplier } from '../models/purchase.models';

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'Shree Components Pvt Ltd', category: 'Electrical & Switchgear', city: 'Pune', gstin: '27AABCS1122M1Z4', leadTimeDays: 4, rating: 4.8 },
  { id: 'sup-2', name: 'Bharat Steel & Alloys', category: 'Raw Materials', city: 'Jamshedpur', gstin: '20AABCB4411K1Z9', leadTimeDays: 7, rating: 4.6 },
  { id: 'sup-3', name: 'Vanguard Packaging', category: 'Packaging', city: 'Ahmedabad', gstin: '24AABCV9988P1Z1', leadTimeDays: 3, rating: 4.7 },
  { id: 'sup-4', name: 'Deccan Precision Valves', category: 'Industrial Hardware', city: 'Hyderabad', gstin: '36AABCD7766L1Z3', leadTimeDays: 5, rating: 4.5 }
];

export const INITIAL_REQUISITIONS: PurchaseRequisition[] = [
  { id: 'pr-1', reqNumber: 'PR-2026-0192', department: 'Manufacturing', itemSummary: '304 Stainless Steel Sheets (400 kg)', estimatedCost: 148000, date: '2026-12-19', status: 'Approved' },
  { id: 'pr-2', reqNumber: 'PR-2026-0191', department: 'Warehouse', itemSummary: 'Heavy-Duty Corrugated Cartons (2,500 pcs)', estimatedCost: 62500, date: '2026-12-18', status: 'Pending' },
  { id: 'pr-3', reqNumber: 'PR-2026-0188', department: 'Assembly', itemSummary: 'MCB & Relay Kits (120 units)', estimatedCost: 172800, date: '2026-12-15', status: 'Converted' }
];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  { id: 'po-1', poNumber: 'PO-2026-0391', supplier: 'Shree Components Pvt Ltd', date: '2026-12-19', expectedDate: '2026-12-23', itemsCount: 12, amount: 172800, status: 'Ordered' },
  { id: 'po-2', poNumber: 'PO-2026-0389', supplier: 'Bharat Steel & Alloys', date: '2026-12-17', expectedDate: '2026-12-24', itemsCount: 8, amount: 315000, status: 'Approved' },
  { id: 'po-3', poNumber: 'PO-2026-0385', supplier: 'Vanguard Packaging', date: '2026-12-14', expectedDate: '2026-12-17', itemsCount: 5, amount: 84200, status: 'Received' },
  { id: 'po-4', poNumber: 'PO-2026-0382', supplier: 'Deccan Precision Valves', date: '2026-12-20', expectedDate: '2026-12-27', itemsCount: 10, amount: 129500, status: 'Draft' }
];

export const INITIAL_GOODS_RECEIPTS: GoodsReceipt[] = [
  { id: 'grn-1', grnNumber: 'GRN-2026-0514', poNumber: 'PO-2026-0385', supplier: 'Vanguard Packaging', date: '2026-12-17', itemsReceived: 5, status: 'Accepted' },
  { id: 'grn-2', grnNumber: 'GRN-2026-0511', poNumber: 'PO-2026-0379', supplier: 'Shree Components Pvt Ltd', date: '2026-12-13', itemsReceived: 14, status: 'Accepted' }
];
