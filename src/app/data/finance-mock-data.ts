import { GstReturnItem, JournalEntry, LedgerAccount } from '../models/finance.models';

export const INITIAL_LEDGER_ACCOUNTS: LedgerAccount[] = [
  { id: 'acc-1', code: '1010', name: 'HDFC Current Account', type: 'Asset', balance: 3240000 },
  { id: 'acc-2', code: '1200', name: 'Accounts Receivable', type: 'Asset', balance: 1133100 },
  { id: 'acc-3', code: '2100', name: 'Accounts Payable', type: 'Liability', balance: 487800 },
  { id: 'acc-4', code: '2200', name: 'GST Output Payable', type: 'Liability', balance: 214500 },
  { id: 'acc-5', code: '4000', name: 'Sales Revenue', type: 'Income', balance: 4860000 },
  { id: 'acc-6', code: '5100', name: 'Operating Expenses', type: 'Expense', balance: 1420000 }
];

export const INITIAL_JOURNALS: JournalEntry[] = [
  { id: 'jv-1', voucherNumber: 'JV-2026-0612', date: '2026-12-20', particulars: 'Customer receipt — Aarav Distributors', debitAccount: 'HDFC Current Account', creditAccount: 'Accounts Receivable', amount: 284500, status: 'Posted' },
  { id: 'jv-2', voucherNumber: 'JV-2026-0611', date: '2026-12-19', particulars: 'Supplier bill — Shree Components', debitAccount: 'Operating Expenses', creditAccount: 'Accounts Payable', amount: 172800, status: 'Posted' },
  { id: 'jv-3', voucherNumber: 'JV-2026-0610', date: '2026-12-18', particulars: 'December GST ITC adjustment', debitAccount: 'GST Output Payable', creditAccount: 'HDFC Current Account', amount: 64200, status: 'Draft' }
];

export const INITIAL_GST_RETURNS: GstReturnItem[] = [
  { id: 'gst-1', returnName: 'GSTR-1 (Outward Supplies)', period: 'Nov 2026', taxableValue: 2140000, taxAmount: 385200, dueDate: '2026-12-11', status: 'Filed' },
  { id: 'gst-2', returnName: 'GSTR-3B (Monthly Summary)', period: 'Nov 2026', taxableValue: 2140000, taxAmount: 214500, dueDate: '2026-12-20', status: 'Ready' },
  { id: 'gst-3', returnName: 'GSTR-1 (Outward Supplies)', period: 'Dec 2026', taxableValue: 1850000, taxAmount: 333000, dueDate: '2027-01-11', status: 'Pending' }
];
