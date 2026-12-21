import { PickPackTask, StockTransfer, WarehouseLocation } from '../models/warehouse.models';

export const INITIAL_WAREHOUSE_LOCATIONS: WarehouseLocation[] = [
  { id: 'wh-1', code: 'WH-MUM', name: 'Mumbai Central Hub', city: 'Mumbai', binsTotal: 400, binsUsed: 344, utilizationPct: 86 },
  { id: 'wh-2', code: 'WH-PUN', name: 'Pune Plant Store', city: 'Pune', binsTotal: 250, binsUsed: 185, utilizationPct: 74 },
  { id: 'wh-3', code: 'WH-BLR', name: 'Bengaluru South DC', city: 'Bengaluru', binsTotal: 300, binsUsed: 204, utilizationPct: 68 },
  { id: 'wh-4', code: 'WH-AMD', name: 'Ahmedabad Depot', city: 'Ahmedabad', binsTotal: 180, binsUsed: 108, utilizationPct: 60 }
];

export const INITIAL_PICK_TASKS: PickPackTask[] = [
  { id: 'pk-1', taskNumber: 'PCK-2026-0912', orderRef: 'SO-2026-0842', warehouse: 'Mumbai Central Hub', bin: 'A-14-02', itemsCount: 12, status: 'Dispatched' },
  { id: 'pk-2', taskNumber: 'PCK-2026-0913', orderRef: 'SO-2026-0839', warehouse: 'Bengaluru South DC', bin: 'B-08-05', itemsCount: 8, status: 'Picking' },
  { id: 'pk-3', taskNumber: 'PCK-2026-0914', orderRef: 'SO-2026-0837', warehouse: 'Pune Plant Store', bin: 'C-02-01', itemsCount: 16, status: 'Pending' }
];

export const INITIAL_TRANSFERS: StockTransfer[] = [
  { id: 'tr-1', transferNumber: 'TRF-2026-0211', fromHub: 'Mumbai Central Hub', toHub: 'Pune Plant Store', itemsCount: 45, date: '2026-12-20', status: 'In Transit' },
  { id: 'tr-2', transferNumber: 'TRF-2026-0209', fromHub: 'Ahmedabad Depot', toHub: 'Mumbai Central Hub', itemsCount: 120, date: '2026-12-18', status: 'Completed' }
];
