export type WorkOrderStatus = 'Planned' | 'In Progress' | 'QC Pending' | 'Completed';

export interface BillOfMaterial {
  id: string;
  bomCode: string;
  productName: string;
  componentsCount: number;
  standardCost: number;
  revision: string;
}

export interface WorkOrder {
  id: string;
  woNumber: string;
  productName: string;
  quantity: number;
  dueDate: string;
  status: WorkOrderStatus;
}

export interface QualityCheck {
  id: string;
  qcNumber: string;
  woNumber: string;
  productName: string;
  inspector: string;
  result: 'Pass' | 'Hold' | 'Pending';
}

export interface ManufacturingStateSnapshot {
  boms: BillOfMaterial[];
  workOrders: WorkOrder[];
  qcChecks: QualityCheck[];
}
