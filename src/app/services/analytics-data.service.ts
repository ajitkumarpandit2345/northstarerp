import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_DEPT_KPIS, INITIAL_SAVED_REPORTS } from '../data/analytics-mock-data';
import { AnalyticsStateSnapshot, SavedReport } from '../models/analytics.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-analytics-v1';

@Injectable({ providedIn: 'root' })
export class AnalyticsDataService {
  private readonly state = signal<AnalyticsStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly reports = computed(() => this.state().reports);
  readonly kpis = computed(() => this.state().kpis);

  readonly regionBreakdown = computed(() => {
    const colors = ['#3979e8', '#20aa83', '#f0b75e', '#a999e8'];
    const dots = ['dot-one', 'dot-two', 'dot-three', 'dot-four'];
    return buildConicDonut(
      this.kpis().map((k, idx) => ({
        label: k.department.split(' ')[0],
        value: k.revenueSharePct,
        color: colors[idx % colors.length],
        dotClass: dots[idx % dots.length]
      }))
    );
  });

  readonly actionItems = computed(() => [
    { symbol: '◫', tone: 'alert-blue', title: `${this.reports().filter(r => r.status === 'Ready').length} report(s) ready`, detail: 'Download or schedule executive packs.', meta: 'BI · Ready' },
    { symbol: '↗', tone: 'alert-amber', title: 'West Region +3.0% vs target', detail: 'Driven by wholesale & distribution orders.', meta: 'Regional · Trend' },
    { symbol: '✓', tone: 'alert-violet', title: 'Cross-module metrics synced', detail: 'CRM, Sales & Finance data up to date.', meta: 'Data · Live' }
  ]);

  addReport(input: { name: string; module: string; frequency: SavedReport['frequency'] }): void {
    const cur = this.state();
    const rep: SavedReport = {
      id: `rep-${Date.now()}`,
      ...input,
      lastRun: new Date().toISOString().slice(0, 10),
      status: 'Ready'
    };
    this.commit({ ...cur, reports: [rep, ...cur.reports] });
  }

  runReport(id: string): void {
    const cur = this.state();
    this.commit({
      ...cur,
      reports: cur.reports.map(r => (r.id === id ? { ...r, lastRun: new Date().toISOString().slice(0, 10), status: 'Ready' } : r))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): AnalyticsStateSnapshot {
    return { reports: [...INITIAL_SAVED_REPORTS], kpis: [...INITIAL_DEPT_KPIS] };
  }

  private commit(next: AnalyticsStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
