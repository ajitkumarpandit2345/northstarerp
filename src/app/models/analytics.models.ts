export interface SavedReport {
  id: string;
  name: string;
  module: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly';
  lastRun: string;
  status: 'Ready' | 'Scheduled';
}

export interface DepartmentKpi {
  id: string;
  department: string;
  revenueSharePct: number;
  targetPct: number;
  variance: string;
}

export interface AnalyticsStateSnapshot {
  reports: SavedReport[];
  kpis: DepartmentKpi[];
}
