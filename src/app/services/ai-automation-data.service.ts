import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_AI_SUGGESTIONS, INITIAL_AUTOMATION_RULES } from '../data/ai-automation-mock-data';
import { AiAutomationStateSnapshot, AutomationRule } from '../models/ai-automation.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-ai-v1';

@Injectable({ providedIn: 'root' })
export class AiAutomationDataService {
  private readonly state = signal<AiAutomationStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly rules = computed(() => this.state().rules);
  readonly suggestions = computed(() => this.state().suggestions);

  readonly activeRulesCount = computed(() => this.rules().filter(r => r.status === 'Active').length);
  readonly pendingSuggestionsCount = computed(() => this.suggestions().filter(s => s.status === 'Pending').length);

  readonly moduleBreakdown = computed(() => {
    const runs = (m: AutomationRule['module']) => this.rules().filter(r => r.module === m).reduce((s, r) => s + r.runsCount, 0);
    return buildConicDonut([
      { label: 'CRM', value: runs('CRM'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Finance', value: runs('Finance'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Inventory', value: runs('Inventory'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Sales', value: runs('Sales'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '✧', tone: 'alert-violet', title: `${this.pendingSuggestionsCount()} AI suggestion(s) ready`, detail: 'Review high-confidence operational actions.', meta: 'Copilot · Recommended' },
    { symbol: '⚙', tone: 'alert-blue', title: `${this.activeRulesCount()} active workflow rules`, detail: '244 automated runs completed this month.', meta: 'Automation · Live' },
    { symbol: '✓', tone: 'alert-amber', title: '92% forecast accuracy', detail: 'Demand & cashflow models calibrated.', meta: 'Models · Updated' }
  ]);

  addRule(input: { name: string; module: AutomationRule['module']; trigger: string }): void {
    const cur = this.state();
    const rule: AutomationRule = { id: `rul-${Date.now()}`, ...input, runsCount: 0, status: 'Active' };
    this.commit({ ...cur, rules: [rule, ...cur.rules] });
  }

  toggleRule(id: string): void {
    const cur = this.state();
    this.commit({
      ...cur,
      rules: cur.rules.map(r => (r.id === id ? { ...r, status: r.status === 'Active' ? 'Paused' : 'Active' } : r))
    });
  }

  applySuggestion(id: string): void {
    const cur = this.state();
    this.commit({
      ...cur,
      suggestions: cur.suggestions.map(s => (s.id === id ? { ...s, status: 'Applied' } : s))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): AiAutomationStateSnapshot {
    return { rules: [...INITIAL_AUTOMATION_RULES], suggestions: [...INITIAL_AI_SUGGESTIONS] };
  }

  private commit(next: AiAutomationStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
