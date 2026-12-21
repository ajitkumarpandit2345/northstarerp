export type RequisitionStatus = 'Pending' | 'Approved' | 'Converted' | 'Rejected';
export type PurchaseOrderStatus = 'Draft' | 'Approved' | 'Ordered' | 'Received' | 'Cancelled';

export interface Supplier {
  id: string;
  name: string;
  category: string;
  city: string;
  gstin: string;
  leadTimeDays: number;
  rating: number;
}

export interface PurchaseRequisition {
  id: string;
  reqNumber: string;
  department: string;
  itemSummary: string;
  estimatedCost: number;
  date: string;
  status: RequisitionStatus;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  date: string;
  expectedDate: string;
  itemsCount: number;
  amount: number;
  status: PurchaseOrderStatus;
}

export interface GoodsReceipt {
  id: string;
  grnNumber: string;
  poNumber: string;
  supplier: string;
  date: string;
  itemsReceived: number;
  status: 'Inspected' | 'Accepted';
}

export interface PurchaseStateSnapshot {
  suppliers: Supplier[];
  requisitions: PurchaseRequisition[];
  orders: PurchaseOrder[];
  receipts: GoodsReceipt[];
}
