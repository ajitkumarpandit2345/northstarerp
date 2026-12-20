import { Injectable, computed, signal } from '@angular/core';
import {
  INITIAL_CRM_ACCOUNTS,
  INITIAL_CRM_ACTIVITIES,
  INITIAL_CRM_CONTACTS,
  INITIAL_CRM_DEALS,
  INITIAL_CRM_LEADS
} from '../data/crm-mock-data';
import {
  AccountStatus,
  AccountTier,
  CrmAccount,
  CrmActivity,
  CrmContact,
  CrmDeal,
  CrmLead,
  CrmStateSnapshot,
  DealStage,
  LeadStage
} from '../models/crm.models';

const CRM_STORAGE_KEY = 'northstar-erp-crm-v1';

const STAGE_PROBABILITY: Record<DealStage, number> = {
  Discovery: 25,
  Proposal: 50,
  Negotiation: 75,
  'Closed Won': 100,
  'Closed Lost': 0
};

@Injectable({ providedIn: 'root' })
export class CrmDataService {
  private readonly state = signal<CrmStateSnapshot>(this.loadState());

  readonly leads = computed(() => this.state().leads);
  readonly accounts = computed(() => this.state().accounts);
  readonly contacts = computed(() => this.state().contacts);
  readonly deals = computed(() => this.state().deals);
  readonly activities = computed(() => this.state().activities);

  readonly openLeadsCount = computed(
    () => this.leads().filter(l => l.stage === 'New' || l.stage === 'Contacted' || l.stage === 'Qualified').length
  );

  readonly conversionRate = computed(() => {
    const total = this.leads().length;
    if (!total) return 0;
    const converted = this.leads().filter(l => l.stage === 'Converted').length;
    return Math.round((converted / total) * 100);
  });

  readonly openDeals = computed(() =>
    this.deals().filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
  );

  readonly totalPipelineValue = computed(() =>
    this.openDeals().reduce((sum, d) => sum + d.value, 0)
  );

  readonly weightedPipelineValue = computed(() =>
    Math.round(this.openDeals().reduce((sum, d) => sum + d.value * (d.probability / 100), 0))
  );

  readonly wonDealsValue = computed(() =>
    this.deals()
      .filter(d => d.stage === 'Closed Won')
      .reduce((sum, d) => sum + d.value, 0)
  );

  readonly activeAccountsCount = computed(
    () => this.accounts().filter(a => a.status === 'Active').length
  );

  readonly stageBreakdown = computed(() => {
    const stages: Array<{ stage: DealStage; color: string; dotClass: string }> = [
      { stage: 'Discovery', color: '#3979e8', dotClass: 'dot-one' },
      { stage: 'Proposal', color: '#20aa83', dotClass: 'dot-two' },
      { stage: 'Negotiation', color: '#f0b75e', dotClass: 'dot-three' },
      { stage: 'Closed Won', color: '#a999e8', dotClass: 'dot-four' }
    ];
    const deals = this.deals().filter(d => d.stage !== 'Closed Lost');
    const total = deals.reduce((sum, d) => sum + d.value, 0);
    let cursor = 0;
    const segments: string[] = [];

    const items = stages.map(s => {
      const value = deals.filter(d => d.stage === s.stage).reduce((sum, d) => sum + d.value, 0);
      const pct = total ? Math.round((value / total) * 100) : 0;
      const start = cursor;
      cursor += pct;
      segments.push(`${s.color} ${start}% ${cursor}%`);
      return { ...s, value, pct };
    });

    const gradient = total
      ? `conic-gradient(${segments.join(', ')})`
      : 'conic-gradient(#e9edf3 0 100%)';

    return { total, items, gradient };
  });

  readonly actionItems = computed(() => {
    const qualifiedCount = this.leads().filter(l => l.stage === 'Qualified').length;
    const negotiationDeals = this.deals().filter(d => d.stage === 'Negotiation');
    const negotiationValue = negotiationDeals.reduce((sum, d) => sum + d.value, 0);
    const onboardingCount = this.accounts().filter(a => a.status === 'Onboarding').length;

    return [
      {
        symbol: '!',
        tone: 'alert-amber',
        title: `${qualifiedCount} qualified lead(s) ready`,
        detail: 'Convert qualified prospects into customer accounts.',
        meta: 'Leads · Action due'
      },
      {
        symbol: '₹',
        tone: 'alert-blue',
        title: `${negotiationDeals.length} deal(s) in negotiation`,
        detail: `₹${(negotiationValue / 100000).toFixed(2)}L awaiting final sign-off.`,
        meta: 'Pipeline · Priority'
      },
      {
        symbol: '✓',
        tone: 'alert-violet',
        title: `${onboardingCount} account(s) onboarding`,
        detail: 'Complete primary contact and GSTIN verification.',
        meta: 'Accounts · Setup'
      }
    ];
  });

  addLead(input: Omit<CrmLead, 'id' | 'createdAt'>): void {
    const lead: CrmLead = {
      ...input,
      id: `lead-${Date.now()}`,
      createdAt: this.todayIso()
    };
    this.commit({
      ...this.state(),
      leads: [lead, ...this.state().leads]
    });
  }

  updateLeadStage(leadId: string, stage: LeadStage): void {
    const leads = this.state().leads.map(l => (l.id === leadId ? { ...l, stage } : l));
    this.commit({ ...this.state(), leads });
  }

  convertLead(leadId: string, createDeal = true): CrmAccount | null {
    const current = this.state();
    const lead = current.leads.find(l => l.id === leadId);
    if (!lead || lead.stage === 'Converted') return null;

    const accountId = `acc-${Date.now()}`;
    const account: CrmAccount = {
      id: accountId,
      name: lead.company,
      industry: 'General B2B',
      tier: this.inferTier(lead.estimatedValue),
      city: 'India',
      annualRevenue: lead.estimatedValue * 3,
      status: 'Onboarding',
      createdAt: this.todayIso()
    };

    const contact: CrmContact = {
      id: `cnt-${Date.now()}`,
      accountId,
      fullName: lead.name,
      role: 'Primary Contact',
      email: lead.email,
      phone: lead.phone,
      isPrimary: true
    };

    const newDeals = [...current.deals];
    if (createDeal) {
      newDeals.unshift({
        id: `deal-${Date.now()}`,
        title: `${lead.company} — Initial Opportunity`,
        accountId,
        accountName: lead.company,
        stage: 'Discovery',
        value: lead.estimatedValue,
        probability: STAGE_PROBABILITY.Discovery,
        expectedCloseDate: this.plusDaysIso(30),
        owner: lead.owner
      });
    }

    const activity: CrmActivity = {
      id: `act-${Date.now()}`,
      entityType: 'account',
      entityId: accountId,
      entityLabel: account.name,
      type: 'Note',
      summary: `Lead ${lead.name} (${lead.company}) converted to Account${createDeal ? ' and Discovery Deal' : ''}.`,
      date: this.todayIso(),
      owner: lead.owner
    };

    this.commit({
      leads: current.leads.map(l => (l.id === leadId ? { ...l, stage: 'Converted' } : l)),
      accounts: [account, ...current.accounts],
      contacts: [contact, ...current.contacts],
      deals: newDeals,
      activities: [activity, ...current.activities]
    });

    return account;
  }

  addAccount(
    input: {
      name: string;
      industry: string;
      tier: AccountTier;
      city: string;
      annualRevenue: number;
      status: AccountStatus;
      gstin?: string;
    },
    primaryContact?: { fullName: string; role: string; email: string; phone: string }
  ): void {
    const current = this.state();
    const accountId = `acc-${Date.now()}`;
    const account: CrmAccount = {
      ...input,
      id: accountId,
      createdAt: this.todayIso()
    };

    const contacts = [...current.contacts];
    if (primaryContact?.fullName.trim()) {
      contacts.unshift({
        id: `cnt-${Date.now()}`,
        accountId,
        fullName: primaryContact.fullName.trim(),
        role: primaryContact.role.trim() || 'Primary Contact',
        email: primaryContact.email.trim(),
        phone: primaryContact.phone.trim(),
        isPrimary: true
      });
    }

    this.commit({
      ...current,
      accounts: [account, ...current.accounts],
      contacts
    });
  }

  addContact(input: Omit<CrmContact, 'id'>): void {
    const contact: CrmContact = {
      ...input,
      id: `cnt-${Date.now()}`
    };
    this.commit({
      ...this.state(),
      contacts: [contact, ...this.state().contacts]
    });
  }

  addDeal(input: Omit<CrmDeal, 'id' | 'probability' | 'accountName'>): void {
    const account = this.accounts().find(a => a.id === input.accountId);
    const deal: CrmDeal = {
      ...input,
      id: `deal-${Date.now()}`,
      accountName: account?.name ?? 'Unknown Account',
      probability: STAGE_PROBABILITY[input.stage]
    };
    this.commit({
      ...this.state(),
      deals: [deal, ...this.state().deals]
    });
  }

  updateDealStage(dealId: string, stage: DealStage): void {
    const deals = this.state().deals.map(d =>
      d.id === dealId ? { ...d, stage, probability: STAGE_PROBABILITY[stage] } : d
    );
    this.commit({ ...this.state(), deals });
  }

  logActivity(input: Omit<CrmActivity, 'id' | 'date'> & { date?: string }): void {
    const activity: CrmActivity = {
      ...input,
      id: `act-${Date.now()}`,
      date: input.date || this.todayIso()
    };
    this.commit({
      ...this.state(),
      activities: [activity, ...this.state().activities]
    });
  }

  resetDemoData(): void {
    this.commit(this.defaultSnapshot());
  }

  private inferTier(value: number): AccountTier {
    if (value >= 600000) return 'Enterprise';
    if (value >= 300000) return 'Mid-Market';
    return 'SMB';
  }

  private todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private plusDaysIso(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  private defaultSnapshot(): CrmStateSnapshot {
    return {
      leads: [...INITIAL_CRM_LEADS],
      accounts: [...INITIAL_CRM_ACCOUNTS],
      contacts: [...INITIAL_CRM_CONTACTS],
      deals: [...INITIAL_CRM_DEALS],
      activities: [...INITIAL_CRM_ACTIVITIES]
    };
  }

  private loadState(): CrmStateSnapshot {
    try {
      const raw = localStorage.getItem(CRM_STORAGE_KEY);
      if (!raw) return this.defaultSnapshot();
      const parsed = JSON.parse(raw) as Partial<CrmStateSnapshot>;
      return {
        leads: parsed.leads ?? [...INITIAL_CRM_LEADS],
        accounts: parsed.accounts ?? [...INITIAL_CRM_ACCOUNTS],
        contacts: parsed.contacts ?? [...INITIAL_CRM_CONTACTS],
        deals: parsed.deals ?? [...INITIAL_CRM_DEALS],
        activities: parsed.activities ?? [...INITIAL_CRM_ACTIVITIES]
      };
    } catch {
      return this.defaultSnapshot();
    }
  }

  private commit(next: CrmStateSnapshot): void {
    this.state.set(next);
    try {
      localStorage.setItem(CRM_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }
}
