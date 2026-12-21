export type PickStatus = 'Pending' | 'Picking' | 'Packed' | 'Dispatched';
export type TransferStatus = 'Requested' | 'In Transit' | 'Completed';

export interface WarehouseLocation {
  id: string;
  code: string;
  name: string;
  city: string;
  binsTotal: number;
  binsUsed: number;
  utilizationPct: number;
}

export interface PickPackTask {
  id: string;
  taskNumber: string;
  orderRef: string;
  warehouse: string;
  bin: string;
  itemsCount: number;
  status: PickStatus;
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromHub: string;
  toHub: string;
  itemsCount: number;
  date: string;
  status: TransferStatus;
}

export interface WarehouseStateSnapshot {
  locations: WarehouseLocation[];
  tasks: PickPackTask[];
  transfers: StockTransfer[];
}
