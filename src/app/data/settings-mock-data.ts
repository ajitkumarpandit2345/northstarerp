import { CompanyProfile, NotificationPreference, NumberSeriesConfig } from '../models/settings.models';

export const INITIAL_COMPANY_PROFILE: CompanyProfile = {
  companyName: 'Northstar Pvt. Ltd.',
  gstin: '27AABCN4821M1Z2',
  financialYear: 'FY 2026-27',
  currency: 'INR (₹)',
  defaultGstRate: 18,
  headOffice: 'Andheri East, Mumbai 400069'
};

export const INITIAL_NUMBER_SERIES: NumberSeriesConfig[] = [
  { id: 'ns-1', document: 'Sales Order', prefix: 'SO-2026-', nextNumber: 843 },
  { id: 'ns-2', document: 'Sales Invoice', prefix: 'INV-2026-', nextNumber: 1221 },
  { id: 'ns-3', document: 'Purchase Order', prefix: 'PO-2026-', nextNumber: 392 },
  { id: 'ns-4', document: 'Quotation', prefix: 'QT-2026-', nextNumber: 413 }
];

export const INITIAL_NOTIFICATION_PREFS: NotificationPreference[] = [
  { id: 'nt-1', label: 'Low stock reorder alerts', channel: 'In-app & Email', enabled: true },
  { id: 'nt-2', label: 'Overdue invoice reminders', channel: 'Email & WhatsApp', enabled: true },
  { id: 'nt-3', label: 'Daily executive digest', channel: 'Email (09:00 IST)', enabled: false }
];
