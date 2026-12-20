export type LeadStage = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Disqualified';
export type AccountTier = 'Enterprise' | 'Mid-Market' | 'SMB';
export type AccountStatus = 'Active' | 'Onboarding' | 'Inactive';
export type DealStage = 'Discovery' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
export type ActivityType = 'Call' | 'Email' | 'Meeting' | 'Note';
export type ActivityEntityType = 'lead' | 'account' | 'deal';

export interface CrmLead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: string;
  stage: LeadStage;
  estimatedValue: number;
  owner: string;
  createdAt: string;
  notes: string;
}

export interface CrmAccount {
  id: string;
  name: string;
  industry: string;
  tier: AccountTier;
  city: string;
  annualRevenue: number;
  status: AccountStatus;
  gstin?: string;
  createdAt: string;
}

export interface CrmContact {
  id: string;
  accountId: string;
  fullName: string;
  role: string;
  email: string;
  phone: string;
  isPrimary: boolean;
}

export interface CrmDeal {
  id: string;
  title: string;
  accountId: string;
  accountName: string;
  stage: DealStage;
  value: number;
  probability: number;
  expectedCloseDate: string;
  owner: string;
}

export interface CrmActivity {
  id: string;
  entityType: ActivityEntityType;
  entityId: string;
  entityLabel: string;
  type: ActivityType;
  summary: string;
  date: string;
  owner: string;
}

export interface CrmStateSnapshot {
  leads: CrmLead[];
  accounts: CrmAccount[];
  contacts: CrmContact[];
  deals: CrmDeal[];
  activities: CrmActivity[];
}
