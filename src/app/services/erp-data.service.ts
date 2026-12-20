import { Injectable, signal, computed } from '@angular/core';
import { INITIAL_TRANSACTIONS } from '../data/mock-data';
import { Transaction } from '../models/erp.models';

const STORAGE_KEY = 'northstar-erp-transactions-v1';

@Injectable({ providedIn: 'root' })
export class ErpDataService {
  private readonly transactionsState = signal<Transaction[]>(this.loadTransactions());
  readonly transactions = this.transactionsState.asReadonly();
  readonly totalRevenue = computed(() =>
    this.transactionsState().filter(t => t.status === 'Paid').reduce((sum, t) => sum + t.amount, 0)
  );
  readonly pendingAmount = computed(() =>
    this.transactionsState().filter(t => t.status === 'Pending' || t.status === 'Overdue').reduce((sum, t) => sum + t.amount, 0)
  );

  addTransaction(transaction: Transaction): void {
    const updated = [transaction, ...this.transactionsState()];
    this.transactionsState.set(updated);
    this.persist(updated);
  }

  updateStatus(id: string, status: Transaction['status']): void {
    const updated = this.transactionsState().map(t => t.id === id ? { ...t, status } : t);
    this.transactionsState.set(updated);
    this.persist(updated);
  }

  resetDemoData(): void {
    this.transactionsState.set([...INITIAL_TRANSACTIONS]);
    this.persist([...INITIAL_TRANSACTIONS]);
  }

  private loadTransactions(): Transaction[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) as Transaction[] : [...INITIAL_TRANSACTIONS];
    } catch {
      return [...INITIAL_TRANSACTIONS];
    }
  }

  private persist(data: Transaction[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
}
