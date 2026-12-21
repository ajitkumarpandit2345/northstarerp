import { DatePipe } from '@angular/common';
import { Component, computed, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { loadStoredState, saveStoredState } from '../../services/erp-storage.utils';

interface SupportTicket {
  id: string;
  subject: string;
  module: string;
  message: string;
  createdAt: string;
  status: 'Open' | 'Logged';
}

const TICKETS_KEY = 'northstar-erp-support-v1';

const HELP_GUIDES = [
  {
    title: 'Exporting data to Excel, PDF, PPT & Word',
    module: 'All Modules',
    body: 'Click the Export ▾ button in any module header to download formatted .xls, .pdf, .pptx, or .doc files.'
  },
  {
    title: 'Global Search & Keyboard Shortcuts',
    module: 'Navigation',
    body: 'Press Ctrl+K (or ⌘+K on Mac) to focus the topbar search and jump directly to any module or record.'
  },
  {
    title: 'Quote-to-Cash & Procure-to-Receipt Flows',
    module: 'CRM, Sales & Purchase',
    body: 'Convert qualified CRM leads into Accounts & Deals, convert Sales Quotations into Orders & Invoices, and convert Purchase Requisitions into POs & GRNs.'
  },
  {
    title: 'Browser Persistence & Resetting Demo Data',
    module: 'Workspace',
    body: 'All changes save automatically in your browser localStorage. Use "Reset demo" in the filter row of any module to restore defaults.'
  }
];

@Component({
  selector: 'erp-help-center-modal',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="closed.emit()">
      <section class="modal-card modal-card-wide" (click)="$event.stopPropagation()">
        <div class="modal-heading">
          <div>
            <h2>Northstar Help Centre</h2>
            <p>Quick guides, keyboard shortcuts and support requests · <a class="company-link" href="https://sysodeama.com/" target="_blank" rel="noopener noreferrer">Sysodeama Inc</a></p>
          </div>
          <button class="icon-button" (click)="closed.emit()" aria-label="Close">×</button>
        </div>

        <div class="erp-segmented" style="margin-bottom: 14px;">
          <button type="button" class="erp-seg-btn" [class.active]="tab() === 'guides'" (click)="tab.set('guides')">Quick Guides</button>
          <button type="button" class="erp-seg-btn" [class.active]="tab() === 'shortcuts'" (click)="tab.set('shortcuts')">Shortcuts</button>
          <button type="button" class="erp-seg-btn" [class.active]="tab() === 'support'" (click)="tab.set('support')">
            Contact Support <span class="seg-count">{{ tickets().length }}</span>
          </button>
        </div>

        @if (tab() === 'guides') {
          <div class="table-search" style="width: 100%; margin-bottom: 12px;">
            <span>⌕</span>
            <input placeholder="Search help articles..." [ngModel]="query()" (ngModelChange)="query.set($event)" />
          </div>
          <div class="help-list">
            @for (g of filteredGuides(); track g.title) {
              <article class="help-guide-item">
                <div class="help-guide-head"><strong>{{ g.title }}</strong><span>{{ g.module }}</span></div>
                <p>{{ g.body }}</p>
              </article>
            } @empty {
              <div class="empty-cell">No help articles match your search.</div>
            }
          </div>
        }

        @if (tab() === 'shortcuts') {
          <div class="help-list">
            <div class="help-guide-item"><div class="help-guide-head"><strong>Focus Global Search</strong><kbd>Ctrl / ⌘ + K</kbd></div><p>Search modules, transactions, leads, orders and SKUs from anywhere.</p></div>
            <div class="help-guide-item"><div class="help-guide-head"><strong>Close Active Modal / Popover</strong><kbd>Esc</kbd></div><p>Dismiss open dialogs, search dropdowns and floating panels.</p></div>
            <div class="help-guide-item"><div class="help-guide-head"><strong>Quick Status Advance</strong><kbd>•••</kbd></div><p>Click the row menu button in any table to cycle workflow statuses.</p></div>
          </div>
        }

        @if (tab() === 'support') {
          @if (submittedMsg()) {
            <div class="erp-banner" style="margin-top: 0; margin-bottom: 12px;">
              <span>{{ submittedMsg() }}</span>
              <button (click)="submittedMsg.set('')" aria-label="Dismiss">✕</button>
            </div>
          }
          <form (ngSubmit)="submitTicket()">
            <div class="form-row">
              <label>Subject<input required [(ngModel)]="form.subject" name="subject" placeholder="Describe your issue" /></label>
              <label>Module
                <select [(ngModel)]="form.module" name="module">
                  <option>Dashboard</option><option>CRM</option><option>Sales</option><option>Purchase</option>
                  <option>Inventory</option><option>Finance &amp; GST</option><option>Other</option>
                </select>
              </label>
            </div>
            <label>Details<input required [(ngModel)]="form.message" name="message" placeholder="Steps or question for Sysodeama Inc support..." /></label>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="closed.emit()">Close</button>
              <button type="submit" class="button button-primary">Submit ticket</button>
            </div>
          </form>

          @if (tickets().length) {
            <div class="subhead-label">Recent support tickets</div>
            <div class="help-list">
              @for (t of tickets(); track t.id) {
                <div class="help-guide-item">
                  <div class="help-guide-head"><strong>{{ t.id }} · {{ t.subject }}</strong><span>{{ t.module }} · {{ t.createdAt | date:'dd MMM' }}</span></div>
                  <p>{{ t.message }}</p>
                </div>
              }
            </div>
          }
        }
      </section>
    </div>
  `
})
export class HelpCenterModalComponent {
  readonly closed = output<void>();
  readonly tab = signal<'guides' | 'shortcuts' | 'support'>('guides');
  readonly query = signal('');
  readonly submittedMsg = signal('');
  readonly tickets = signal<SupportTicket[]>(
    loadStoredState(TICKETS_KEY, () => ({ tickets: [] as SupportTicket[] })).tickets
  );

  form = { subject: '', module: 'Dashboard', message: '' };

  readonly filteredGuides = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return HELP_GUIDES;
    return HELP_GUIDES.filter(
      g => g.title.toLowerCase().includes(q) || g.body.toLowerCase().includes(q) || g.module.toLowerCase().includes(q)
    );
  });

  submitTicket(): void {
    if (!this.form.subject.trim() || !this.form.message.trim()) return;
    const ticket: SupportTicket = {
      id: `SUP-${String(101 + this.tickets().length)}`,
      subject: this.form.subject.trim(),
      module: this.form.module,
      message: this.form.message.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Logged'
    };
    const next = [ticket, ...this.tickets()];
    this.tickets.set(next);
    saveStoredState(TICKETS_KEY, { tickets: next });
    this.form = { subject: '', module: 'Dashboard', message: '' };
    this.submittedMsg.set(`Ticket ${ticket.id} logged with Sysodeama Inc support.`);
  }
}
