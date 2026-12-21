import { BillOfMaterial, QualityCheck, WorkOrder } from '../models/manufacturing.models';

export const INITIAL_BOMS: BillOfMaterial[] = [
  { id: 'bom-1', bomCode: 'BOM-SW-63A', productName: '3-Phase MCB 63A Assembly', componentsCount: 14, standardCost: 1180, revision: 'Rev 2.1' },
  { id: 'bom-2', bomCode: 'BOM-CT-40A', productName: 'Industrial Contactor 40A', componentsCount: 19, standardCost: 1840, revision: 'Rev 1.4' },
  { id: 'bom-3', bomCode: 'BOM-DB-8W', productName: '8-Way Distribution Board', componentsCount: 11, standardCost: 2450, revision: 'Rev 3.0' }
];

export const INITIAL_WORK_ORDERS: WorkOrder[] = [
  { id: 'wo-1', woNumber: 'WO-2026-0308', productName: '3-Phase MCB 63A Assembly', quantity: 250, dueDate: '2026-12-23', status: 'In Progress' },
  { id: 'wo-2', woNumber: 'WO-2026-0307', productName: 'Industrial Contactor 40A', quantity: 120, dueDate: '2026-12-21', status: 'QC Pending' },
  { id: 'wo-3', woNumber: 'WO-2026-0305', productName: '8-Way Distribution Board', quantity: 80, dueDate: '2026-12-18', status: 'Completed' },
  { id: 'wo-4', woNumber: 'WO-2026-0309', productName: '3-Phase MCB 63A Assembly', quantity: 150, dueDate: '2026-12-28', status: 'Planned' }
];

export const INITIAL_QC_CHECKS: QualityCheck[] = [
  { id: 'qc-1', qcNumber: 'QC-2026-0712', woNumber: 'WO-2026-0305', productName: '8-Way Distribution Board', inspector: 'Pooja Deshmukh', result: 'Pass' },
  { id: 'qc-2', qcNumber: 'QC-2026-0713', woNumber: 'WO-2026-0307', productName: 'Industrial Contactor 40A', inspector: 'Pooja Deshmukh', result: 'Pending' }
];
