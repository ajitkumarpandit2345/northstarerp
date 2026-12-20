export interface ErpModule {
  id: string;
  label: string;
  icon: string;
  description: string;
  status: 'Prototype' | 'Planned';
}

export interface Transaction {
  id: string;
  reference: string;
  customer: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Processing';
  type: 'Sales order' | 'Purchase order' | 'Invoice';
}
