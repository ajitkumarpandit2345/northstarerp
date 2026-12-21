export interface LedgerAccount {
  id: string;
  code: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Income' | 'Expense';
  balance: number;
}

export interface JournalEntry {
  id: string;
  voucherNumber: string;
  date: string;
  particulars: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: 'Posted' | 'Draft';
}

export interface GstReturnItem {
  id: string;
  returnName: string;
  period: string;
  taxableValue: number;
  taxAmount: number;
  dueDate: string;
  status: 'Filed' | 'Ready' | 'Pending';
}

export interface FinanceStateSnapshot {
  accounts: LedgerAccount[];
  journals: JournalEntry[];
  gstReturns: GstReturnItem[];
}
