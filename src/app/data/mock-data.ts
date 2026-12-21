import { ErpModule, Transaction } from '../models/erp.models';

export const ERP_MODULES: ErpModule[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦', description: 'Company-wide performance overview', status: 'Prototype' },
  { id: 'crm', label: 'CRM', icon: '♧', description: 'Leads, accounts, contacts and customer relationships', status: 'Prototype' },
  { id: 'sales', label: 'Sales', icon: '↗', description: 'Quotations, sales orders, invoicing and collections', status: 'Prototype' },
  { id: 'purchase', label: 'Purchase', icon: '⇩', description: 'Suppliers, requisitions, purchase orders and receipts', status: 'Prototype' },
  { id: 'inventory', label: 'Inventory', icon: '▤', description: 'Product catalogue, stock ledger and replenishment', status: 'Prototype' },
  { id: 'warehouse', label: 'Warehouse', icon: '▥', description: 'Locations, bins, picking, packing and transfers', status: 'Prototype' },
  { id: 'finance-gst', label: 'Finance & GST', icon: '₹', description: 'Accounts, journals, receivables, payables and tax', status: 'Prototype' },
  { id: 'hr-payroll', label: 'HR & Payroll', icon: '♙', description: 'Employees, attendance, leave and payroll', status: 'Prototype' },
  { id: 'manufacturing', label: 'Manufacturing', icon: '⚙', description: 'BOM, production planning and quality checks', status: 'Prototype' },
  { id: 'logistics', label: 'Logistics', icon: '⇢', description: 'Dispatches, shipments, routes and delivery status', status: 'Prototype' },
  { id: 'projects', label: 'Projects', icon: '▧', description: 'Projects, tasks, budgets and resource allocation', status: 'Prototype' },
  { id: 'analytics', label: 'Analytics', icon: '◫', description: 'Management reports, trends and business intelligence', status: 'Prototype' },
  { id: 'ai-automation', label: 'AI Automation', icon: '✧', description: 'Assisted insights, forecasting and workflow suggestions', status: 'Prototype' },
  { id: 'users', label: 'Users & Roles', icon: '♙', description: 'Users, role assignments and access policies', status: 'Prototype' },
  { id: 'settings', label: 'Settings', icon: '⚙', description: 'Company profile, preferences and configuration', status: 'Prototype' }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', reference: 'SO-2026-0842', customer: 'Aarav Distributors', date: '2026-12-20', amount: 284500, status: 'Paid', type: 'Sales order' },
  { id: '2', reference: 'PO-2026-0391', customer: 'Shree Components Pvt Ltd', date: '2026-12-19', amount: 172800, status: 'Processing', type: 'Purchase order' },
  { id: '3', reference: 'INV-2026-1218', customer: 'Metro Retail Group', date: '2026-12-18', amount: 96350, status: 'Pending', type: 'Invoice' },
  { id: '4', reference: 'SO-2026-0837', customer: 'Omni Trade House', date: '2026-12-17', amount: 418000, status: 'Overdue', type: 'Sales order' },
  { id: '5', reference: 'INV-2026-1212', customer: 'Kavya Enterprises', date: '2026-12-16', amount: 135700, status: 'Paid', type: 'Invoice' }
];
