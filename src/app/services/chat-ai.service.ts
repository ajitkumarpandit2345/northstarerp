import { Injectable, inject, signal } from '@angular/core';
import { ERP_MODULES } from '../data/mock-data';
import { CrmDataService } from './crm-data.service';
import { ErpDataService } from './erp-data.service';
import { loadStoredState, saveStoredState } from './erp-storage.utils';
import { FinanceDataService } from './finance-data.service';
import { HrDataService } from './hr-data.service';
import { InventoryDataService } from './inventory-data.service';
import { PurchaseDataService } from './purchase-data.service';
import { SalesDataService } from './sales-data.service';
import { WorkspaceContextService } from './workspace-context.service';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
  actionLabel?: string;
  actionRoute?: string;
}

const STORAGE_KEY = 'northstar-erp-chatai-v1';

const WELCOME_MSG: ChatMessage = {
  id: 'msg-welcome',
  sender: 'ai',
  text: 'Hi! I am Northstar ChatAI. Ask me about revenue, overdue invoices, low-stock SKUs, CRM pipeline, GST, or how to use any ERP feature.',
  time: 'Now'
};

@Injectable({ providedIn: 'root' })
export class ChatAiService {
  private readonly erp = inject(ErpDataService);
  private readonly crm = inject(CrmDataService);
  private readonly sales = inject(SalesDataService);
  private readonly inv = inject(InventoryDataService);
  private readonly purchase = inject(PurchaseDataService);
  private readonly fin = inject(FinanceDataService);
  private readonly hr = inject(HrDataService);
  private readonly ctx = inject(WorkspaceContextService);

  private readonly messagesState = signal<ChatMessage[]>(
    loadStoredState(STORAGE_KEY, () => ({ messages: [WELCOME_MSG] })).messages
  );

  readonly messages = this.messagesState.asReadonly();

  send(prompt: string): void {
    const clean = prompt.trim();
    if (!clean) return;

    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
      time: now
    };

    const reply = this.generateReply(clean, now);
    const next = [...this.messagesState(), userMsg, reply];
    this.messagesState.set(next);
    saveStoredState(STORAGE_KEY, { messages: next });
  }

  clear(): void {
    const next = [{ ...WELCOME_MSG, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }];
    this.messagesState.set(next);
    saveStoredState(STORAGE_KEY, { messages: next });
  }

  private generateReply(query: string, time: string): ChatMessage {
    const q = query.toLowerCase();
    const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

    if (q.includes('export') || q.includes('excel') || q.includes('pdf') || q.includes('ppt') || q.includes('word')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: 'Every module has an "Export ▾" menu in the top-right header supporting Excel (.xls), PDF (.pdf), PowerPoint (.pptx), and Word (.doc) formatted with Sysodeama Inc branding.',
        time
      };
    }

    if (q.includes('stock') || q.includes('inventory') || q.includes('reorder') || q.includes('sku')) {
      const low = this.inv.lowStockItems();
      const names = low.map(i => `${i.name} (${i.onHand}/${i.reorderLevel})`).join(', ');
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `Inventory total value is ${inr(this.inv.totalStockValue())} across ${this.inv.items().length} SKUs. ${low.length} item(s) are below reorder level${names ? ': ' + names : ''}.`,
        time,
        actionLabel: 'Open Inventory ↗',
        actionRoute: '/inventory'
      };
    }

    if (q.includes('crm') || q.includes('lead') || q.includes('pipeline') || q.includes('deal')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `CRM currently has ${this.crm.openLeadsCount()} open leads (${this.crm.conversionRate()}% conversion) and ${inr(this.crm.totalPipelineValue())} in active pipeline (${inr(this.crm.weightedPipelineValue())} weighted).`,
        time,
        actionLabel: 'Open CRM ↗',
        actionRoute: '/crm'
      };
    }

    if (q.includes('revenue') || q.includes('sales') || q.includes('invoice') || q.includes('overdue') || q.includes('due')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `Paid revenue on Dashboard is ${inr(this.erp.totalRevenue())}. Sales has ${inr(this.sales.invoicedRevenue())} billed, ${inr(this.sales.pendingReceivables())} pending receivables, and ${this.sales.activeOrdersCount()} active orders.`,
        time,
        actionLabel: 'Open Sales ↗',
        actionRoute: '/sales'
      };
    }

    if (q.includes('purchase') || q.includes('po') || q.includes('supplier') || q.includes('approval')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `Procurement has ${this.purchase.pendingApprovalsCount()} pending approval(s) and ${inr(this.purchase.totalPoSpend())} in total PO commitments across ${this.purchase.suppliers().length} active suppliers.`,
        time,
        actionLabel: 'Open Purchase ↗',
        actionRoute: '/purchase'
      };
    }

    if (q.includes('gst') || q.includes('finance') || q.includes('tax') || q.includes('cash') || q.includes('bank')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `HDFC Current balance is ${inr(this.fin.cashBalance())}, Net GST payable is ${inr(this.fin.netGstPayable())}, Receivables are ${inr(this.fin.receivables())}, and Payables are ${inr(this.fin.payables())}.`,
        time,
        actionLabel: 'Open Finance & GST ↗',
        actionRoute: '/finance-gst'
      };
    }

    if (q.includes('hr') || q.includes('payroll') || q.includes('leave') || q.includes('employee')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `HR & Payroll tracks ${this.hr.employees().length} employees with ${this.hr.pendingLeavesCount()} pending leave request(s) and ${inr(this.hr.monthlyPayroll())} monthly net payroll.`,
        time,
        actionLabel: 'Open HR & Payroll ↗',
        actionRoute: '/hr-payroll'
      };
    }

    if (q.includes('help') || q.includes('shortcut') || q.includes('search') || q.includes('reset') || q.includes('brand')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `Shortcuts: Press Ctrl/⌘+K for Global Search, click "${this.ctx.activeBrand().name}" in the sidebar to switch brands, or click "Reset demo" in any module filter row to restore defaults.`,
        time,
        actionLabel: 'Open Settings ↗',
        actionRoute: '/settings'
      };
    }

    const matchedMod = ERP_MODULES.find(
      m => q.includes(m.label.toLowerCase()) || q.includes(m.id.toLowerCase())
    );
    if (matchedMod) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `${matchedMod.label}: ${matchedMod.description}. Click below to open it directly.`,
        time,
        actionLabel: `Open ${matchedMod.label} ↗`,
        actionRoute: matchedMod.id === 'dashboard' ? '/' : `/${matchedMod.id}`
      };
    }

    return {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: `Active brand is ${this.ctx.activeBrand().name} (${this.ctx.reportingIso()}). Try asking about "revenue & dues", "low stock", "CRM pipeline", "GST", "HR payroll", or "how to export".`,
      time
    };
  }
}
