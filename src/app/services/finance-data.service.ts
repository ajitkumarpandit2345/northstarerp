import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_GST_RETURNS, INITIAL_JOURNALS, INITIAL_LEDGER_ACCOUNTS } from '../data/finance-mock-data';
import { FinanceStateSnapshot, JournalEntry, LedgerAccount } from '../models/finance.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-finance-v1';

@Injectable({ providedIn: 'root' })
export class FinanceDataService {
  private readonly state = signal<FinanceStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly accounts = computed(() => this.state().accounts);
  readonly journals = computed(() => this.state().journals);
  readonly gstReturns = computed(() => this.state().gstReturns);

  readonly cashBalance = computed(() => this.accounts().find(a => a.code === '1010')?.balance ?? 0);
  readonly receivables = computed(() => this.accounts().find(a => a.code === '1200')?.balance ?? 0);
  readonly payables = computed(() => this.accounts().find(a => a.code === '2100')?.balance ?? 0);
  readonly netGstPayable = computed(() => this.accounts().find(a => a.code === '2200')?.balance ?? 0);

  readonly ledgerBreakdown = computed(() => {
    const sumType = (t: LedgerAccount['type']) =>
      this.accounts().filter(a => a.type === t).reduce((s, a) => s + a.balance, 0);
    return buildConicDonut([
      { label: 'Income', value: sumType('Income'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Assets', value: sumType('Asset'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Expenses', value: sumType('Expense'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Liabilities', value: sumType('Liability'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '₹', tone: 'alert-amber', title: 'GSTR-3B ready for filing', detail: 'Nov 2026 summary due 20 Dec 2026.', meta: 'GST · Compliance' },
    { symbol: '!', tone: 'alert-blue', title: `${this.journals().filter(j => j.status === 'Draft').length} draft journal(s)`, detail: 'Review and post pending vouchers.', meta: 'Ledger · Action due' },
    { symbol: '✓', tone: 'alert-violet', title: 'Bank reconciliation synced', detail: 'HDFC Current Account matched.', meta: 'Banking · Up to date' }
  ]);

  addJournal(input: { particulars: string; debitAccount: string; creditAccount: string; amount: number }): void {
    const cur = this.state();
    const jv: JournalEntry = {
      id: `jv-${Date.now()}`,
      voucherNumber: `JV-2026-${String(613 + cur.journals.length).padStart(4, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      particulars: input.particulars,
      debitAccount: input.debitAccount,
      creditAccount: input.creditAccount,
      amount: input.amount,
      status: 'Posted'
    };
    this.commit({ ...cur, journals: [jv, ...cur.journals] });
  }

  postDraftJournal(id: string): void {
    const cur = this.state();
    this.commit({
      ...cur,
      journals: cur.journals.map(j => (j.id === id ? { ...j, status: 'Posted' } : j))
    });
  }

  markGstFiled(id: string): void {
    const cur = this.state();
    this.commit({
      ...cur,
      gstReturns: cur.gstReturns.map(g => (g.id === id ? { ...g, status: 'Filed' } : g))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): FinanceStateSnapshot {
    return {
      accounts: [...INITIAL_LEDGER_ACCOUNTS],
      journals: [...INITIAL_JOURNALS],
      gstReturns: [...INITIAL_GST_RETURNS]
    };
  }

  private commit(next: FinanceStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
