import {
  CrmAccount,
  CrmActivity,
  CrmContact,
  CrmDeal,
  CrmLead
} from '../models/crm.models';

export const INITIAL_CRM_LEADS: CrmLead[] = [
  {
    id: 'lead-1',
    name: 'Rohan Kulkarni',
    company: 'Apex Precision Works',
    email: 'rohan@apexprecision.in',
    phone: '+91 98201 44120',
    source: 'Trade Expo',
    stage: 'Qualified',
    estimatedValue: 540000,
    owner: 'Ajit Pandit',
    createdAt: '2026-12-15',
    notes: 'Requested multi-warehouse inventory + GST billing demo.'
  },
  {
    id: 'lead-2',
    name: 'Meera Nair',
    company: 'Sahyadri Agro Traders',
    email: 'meera.nair@sahyadriagro.co.in',
    phone: '+91 98450 77219',
    source: 'Website',
    stage: 'Contacted',
    estimatedValue: 310000,
    owner: 'Neha Verma',
    createdAt: '2026-12-17',
    notes: 'Evaluating annual supply contract and dealer portal.'
  },
  {
    id: 'lead-3',
    name: 'Vikramjit Singh',
    company: 'Northern Fasteners Ltd',
    email: 'v.singh@northernfasteners.com',
    phone: '+91 98111 30984',
    source: 'Referral',
    stage: 'New',
    estimatedValue: 420000,
    owner: 'Ajit Pandit',
    createdAt: '2026-12-19',
    notes: 'Referred by Aarav Distributors.'
  },
  {
    id: 'lead-4',
    name: 'Ananya Deshmukh',
    company: 'Vanguard Packaging',
    email: 'ananya@vanguardpack.in',
    phone: '+91 97654 21890',
    source: 'LinkedIn',
    stage: 'Converted',
    estimatedValue: 680000,
    owner: 'Neha Verma',
    createdAt: '2026-12-08',
    notes: 'Converted to enterprise account and Q1 rollout deal.'
  }
];

export const INITIAL_CRM_ACCOUNTS: CrmAccount[] = [
  {
    id: 'acc-1',
    name: 'Aarav Distributors',
    industry: 'Wholesale & Distribution',
    tier: 'Enterprise',
    city: 'Mumbai',
    annualRevenue: 4800000,
    status: 'Active',
    gstin: '27AABCA1234F1Z5',
    createdAt: '2026-04-12'
  },
  {
    id: 'acc-2',
    name: 'Metro Retail Group',
    industry: 'Retail Chains',
    tier: 'Enterprise',
    city: 'Bengaluru',
    annualRevenue: 6200000,
    status: 'Active',
    gstin: '29AABCM5678K1Z2',
    createdAt: '2026-06-03'
  },
  {
    id: 'acc-3',
    name: 'Omni Trade House',
    industry: 'Industrial Trading',
    tier: 'Mid-Market',
    city: 'Pune',
    annualRevenue: 2450000,
    status: 'Active',
    gstin: '27AABCO9012M1Z8',
    createdAt: '2026-08-19'
  },
  {
    id: 'acc-4',
    name: 'Kavya Enterprises',
    industry: 'Electrical Components',
    tier: 'SMB',
    city: 'Ahmedabad',
    annualRevenue: 1350000,
    status: 'Onboarding',
    gstin: '24AABCK3456P1Z1',
    createdAt: '2026-11-24'
  }
];

export const INITIAL_CRM_CONTACTS: CrmContact[] = [
  {
    id: 'cnt-1',
    accountId: 'acc-1',
    fullName: 'Siddharth Mehta',
    role: 'VP Procurement',
    email: 'siddharth@aaravdist.in',
    phone: '+91 98200 11223',
    isPrimary: true
  },
  {
    id: 'cnt-2',
    accountId: 'acc-1',
    fullName: 'Priya Joshi',
    role: 'Finance Controller',
    email: 'priya.j@aaravdist.in',
    phone: '+91 98200 11229',
    isPrimary: false
  },
  {
    id: 'cnt-3',
    accountId: 'acc-2',
    fullName: 'Karthik Rao',
    role: 'Head of Supply Chain',
    email: 'karthik.rao@metroretail.in',
    phone: '+91 98451 99880',
    isPrimary: true
  },
  {
    id: 'cnt-4',
    accountId: 'acc-3',
    fullName: 'Nitin Patwardhan',
    role: 'Managing Partner',
    email: 'nitin@omnitrade.co.in',
    phone: '+91 98220 55431',
    isPrimary: true
  },
  {
    id: 'cnt-5',
    accountId: 'acc-4',
    fullName: 'Kavya Shah',
    role: 'Founder & Director',
    email: 'kavya@kavyaenterprises.in',
    phone: '+91 98250 66712',
    isPrimary: true
  }
];

export const INITIAL_CRM_DEALS: CrmDeal[] = [
  {
    id: 'deal-1',
    title: 'Annual Distribution Replenishment',
    accountId: 'acc-1',
    accountName: 'Aarav Distributors',
    stage: 'Negotiation',
    value: 850000,
    probability: 75,
    expectedCloseDate: '2026-12-29',
    owner: 'Ajit Pandit'
  },
  {
    id: 'deal-2',
    title: 'South Zone POS & Warehouse Sync',
    accountId: 'acc-2',
    accountName: 'Metro Retail Group',
    stage: 'Proposal',
    value: 620000,
    probability: 50,
    expectedCloseDate: '2027-01-12',
    owner: 'Neha Verma'
  },
  {
    id: 'deal-3',
    title: 'Q1 Bulk Valve Supply',
    accountId: 'acc-3',
    accountName: 'Omni Trade House',
    stage: 'Discovery',
    value: 418000,
    probability: 25,
    expectedCloseDate: '2027-01-25',
    owner: 'Ajit Pandit'
  },
  {
    id: 'deal-4',
    title: 'Switchgear Batch Contract',
    accountId: 'acc-4',
    accountName: 'Kavya Enterprises',
    stage: 'Closed Won',
    value: 345000,
    probability: 100,
    expectedCloseDate: '2026-12-16',
    owner: 'Neha Verma'
  }
];

export const INITIAL_CRM_ACTIVITIES: CrmActivity[] = [
  {
    id: 'act-1',
    entityType: 'deal',
    entityId: 'deal-1',
    entityLabel: 'Annual Distribution Replenishment',
    type: 'Meeting',
    summary: 'Reviewed volume slab discounts and credit terms with Siddharth.',
    date: '2026-12-20',
    owner: 'Ajit Pandit'
  },
  {
    id: 'act-2',
    entityType: 'lead',
    entityId: 'lead-1',
    entityLabel: 'Apex Precision Works',
    type: 'Call',
    summary: 'Confirmed 3 warehouse locations and GST e-invoicing requirement.',
    date: '2026-12-19',
    owner: 'Ajit Pandit'
  },
  {
    id: 'act-3',
    entityType: 'account',
    entityId: 'acc-2',
    entityLabel: 'Metro Retail Group',
    type: 'Email',
    summary: 'Sent revised commercial proposal with SLA schedule.',
    date: '2026-12-18',
    owner: 'Neha Verma'
  },
  {
    id: 'act-4',
    entityType: 'deal',
    entityId: 'deal-4',
    entityLabel: 'Switchgear Batch Contract',
    type: 'Note',
    summary: 'PO signed and onboarding checklist shared with Kavya Shah.',
    date: '2026-12-16',
    owner: 'Neha Verma'
  }
];
