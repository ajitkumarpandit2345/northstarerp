import { DepartmentKpi, SavedReport } from '../models/analytics.models';

export const INITIAL_SAVED_REPORTS: SavedReport[] = [
  { id: 'rep-1', name: 'Executive P&L Summary', module: 'Finance & GST', frequency: 'Monthly', lastRun: '2026-12-20', status: 'Ready' },
  { id: 'rep-2', name: 'Salesperson Pipeline Leaderboard', module: 'CRM & Sales', frequency: 'Weekly', lastRun: '2026-12-19', status: 'Ready' },
  { id: 'rep-3', name: 'Inventory Aging & Turnover', module: 'Inventory', frequency: 'Weekly', lastRun: '2026-12-18', status: 'Scheduled' },
  { id: 'rep-4', name: 'GSTR-1 vs Books Reconciliation', module: 'Finance & GST', frequency: 'Monthly', lastRun: '2026-12-15', status: 'Ready' }
];

export const INITIAL_DEPT_KPIS: DepartmentKpi[] = [
  { id: 'kpi-1', department: 'West Region (Mumbai/Pune)', revenueSharePct: 48, targetPct: 45, variance: '+3.0%' },
  { id: 'kpi-2', department: 'South Region (Bengaluru)', revenueSharePct: 29, targetPct: 30, variance: '-1.0%' },
  { id: 'kpi-3', department: 'North Region (Delhi NCR)', revenueSharePct: 15, targetPct: 15, variance: '0.0%' },
  { id: 'kpi-4', department: 'Export & Other', revenueSharePct: 8, targetPct: 10, variance: '-2.0%' }
];
