import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportMenuComponent } from '../../components/export-menu/export-menu.component';
import { ExportFormat, exportDataset } from '../../services/erp-export.utils';
import { WorkspaceContextService } from '../../services/workspace-context.service';
import {
  AccountStatus,
  AccountTier,
  ActivityEntityType,
  ActivityType,
  CrmAccount,
  CrmDeal,
  CrmLead,
  DealStage,
  LeadStage
} from '../../models/crm.models';
import { CrmDataService } from '../../services/crm-data.service';

type CrmTab = 'deals' | 'leads' | 'accounts';
type ActiveModal = 'lead' | 'deal' | 'account' | 'activity' | null;

@Component({
  selector: 'erp-crm-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ExportMenuComponent],
  styleUrl: './crm-page.component.css',
  template: `
    <div class="page-heading">
      <div>
        <div class="eyebrow">{{ ctx.eyebrowDate() }} <span class="eyebrow-line"></span> CUSTOMER RELATIONS</div>
        <h1>CRM &amp; Pipeline</h1>
        <p>Track B2B leads, deal pipeline, customer accounts and sales follow-ups.</p>
      </div>
      <div class="heading-actions">
        <erp-export-menu label="Export CRM" (selected)="exportAs($event)" />
        <button class="button button-primary" (click)="openModal('lead')">＋ <span>New lead</span></button>
      </div>
    </div>

    <div class="filter-row">
      <div class="period-select">
        <span>◷</span>
        <select aria-label="Reporting period" [(ngModel)]="period">
          <option>This month</option>
          <option>This quarter</option>
          <option>This year</option>
        </select>
      </div>
      <div class="filter-meta">
        <span class="updated-label"><i class="status-dot"></i> Updated just now</span>
        <button class="text-button" (click)="resetDemo()">Reset demo</button>
      </div>
    </div>

    <div class="metrics-grid">
      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Open leads</span>
          <span class="metric-icon mint">♧</span>
        </div>
        <div class="metric-value">{{ crm.openLeadsCount() }}</div>
        <div class="metric-foot">
          <span class="trend positive">↗ {{ crm.conversionRate() }}%</span>
          <span>conversion rate</span>
          <div class="sparkline spark-a"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Open pipeline</span>
          <span class="metric-icon amber">◷</span>
        </div>
        <div class="metric-value">{{ crm.totalPipelineValue() | currency:'INR':'symbol':'1.0-0' }}</div>
        <div class="metric-foot">
          <span class="trend positive">↗ {{ crm.openDeals().length }} deals</span>
          <span>in active stages</span>
          <div class="sparkline spark-b"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Weighted forecast</span>
          <span class="metric-icon blue">▤</span>
        </div>
        <div class="metric-value">{{ crm.weightedPipelineValue() | currency:'INR':'symbol':'1.0-0' }}</div>
        <div class="metric-foot">
          <span class="trend positive">↗ 62%</span>
          <span>probability-adjusted</span>
          <div class="sparkline spark-c"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Closed won</span>
          <span class="metric-icon violet">✓</span>
        </div>
        <div class="metric-value">{{ crm.wonDealsValue() | currency:'INR':'symbol':'1.0-0' }}</div>
        <div class="metric-foot">
          <span class="trend positive">{{ crm.activeAccountsCount() }} active</span>
          <span>customer accounts</span>
          <div class="sparkline spark-d"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>
    </div>

    @if (feedback()) {
      <div class="crm-banner">
        <span>{{ feedback() }}</span>
        <button (click)="feedback.set('')" aria-label="Dismiss message">✕</button>
      </div>
    }

    <div class="dashboard-grid">
      <section class="panel revenue-panel">
        <div class="panel-heading">
          <div>
            <h2>Pipeline overview</h2>
            <p>Qualified opportunity value through the year</p>
          </div>
          <div class="legend">
            <span><i class="legend-dot revenue-dot"></i> Pipeline</span>
            <span><i class="legend-dot target-dot"></i> Target</span>
          </div>
        </div>
        <div class="chart-summary">
          <strong>{{ crm.totalPipelineValue() | currency:'INR':'symbol':'1.0-0' }}</strong>
          <span class="trend positive">↗ 16.4%</span>
          <span class="summary-caption">Active pipeline ({{ period }})</span>
        </div>
        <div class="chart-wrap">
          <div class="y-axis"><span>₹30L</span><span>₹20L</span><span>₹10L</span><span>₹0</span></div>
          <div class="chart-area">
            <div class="grid-lines"><i></i><i></i><i></i><i></i></div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="CRM pipeline trend line chart">
              <defs>
                <linearGradient id="crmPipelineFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stop-color="#3979e8" stop-opacity=".20" />
                  <stop offset="100%" stop-color="#3979e8" stop-opacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 152 C40 144 65 130 98 134 S150 115 176 121 S225 94 254 104 S305 84 332 90 S380 61 410 72 S458 58 488 64 S540 39 566 49 S615 28 644 37 S675 22 700 26 L700 190 L0 190 Z" fill="url(#crmPipelineFill)" />
              <path d="M0 152 C40 144 65 130 98 134 S150 115 176 121 S225 94 254 104 S305 84 332 90 S380 61 410 72 S458 58 488 64 S540 39 566 49 S615 28 644 37 S675 22 700 26" fill="none" stroke="#3979e8" stroke-width="3" stroke-linecap="round" />
              <path d="M0 162 C60 154 90 152 156 140 S245 130 312 120 S405 110 468 102 S570 86 624 79 S670 72 700 66" fill="none" stroke="#a7b6c9" stroke-width="2" stroke-dasharray="5 6" />
              <circle cx="566" cy="49" r="5" fill="#fff" stroke="#3979e8" stroke-width="3" />
            </svg>
            <div class="x-axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
          </div>
        </div>
      </section>

      <section class="panel breakdown-panel">
        <div class="panel-heading">
          <div>
            <h2>Stage breakdown</h2>
            <p>Pipeline share by deal stage</p>
          </div>
          <button class="more-button" (click)="openModal('deal')" title="Add new deal" aria-label="Add new deal">＋</button>
        </div>
        <div class="donut-area">
          <div class="donut" [style.background]="crm.stageBreakdown().gradient">
            <div class="donut-hole">
              <strong>{{ crm.stageBreakdown().total | currency:'INR':'symbol':'1.0-0' }}</strong>
              <span>Total deals</span>
            </div>
          </div>
        </div>
        <div class="breakdown-list">
          @for (item of crm.stageBreakdown().items; track item.stage) {
            <div>
              <i class="break-dot" [class]="item.dotClass"></i>
              <span>{{ item.stage }}</span>
              <strong>{{ item.pct }}%</strong>
            </div>
          }
        </div>
      </section>
    </div>

    <div class="lower-grid">
      <section class="panel transactions-panel">
        <div class="panel-heading workspace-head">
          <div>
            <h2>CRM workspace</h2>
            <p>Manage deals, leads and customer accounts</p>
          </div>
          <div class="workspace-controls">
            <div class="crm-segmented" role="tablist" aria-label="CRM records">
              <button class="crm-seg-btn" [class.active]="activeTab() === 'deals'" (click)="activeTab.set('deals')">
                Deals <span class="seg-count">{{ crm.deals().length }}</span>
              </button>
              <button class="crm-seg-btn" [class.active]="activeTab() === 'leads'" (click)="activeTab.set('leads')">
                Leads <span class="seg-count">{{ crm.leads().length }}</span>
              </button>
              <button class="crm-seg-btn" [class.active]="activeTab() === 'accounts'" (click)="activeTab.set('accounts')">
                Accounts <span class="seg-count">{{ crm.accounts().length }}</span>
              </button>
            </div>
            @if (activeTab() === 'deals') {
              <button class="text-button" (click)="dealsView.set(dealsView() === 'table' ? 'board' : 'table')">
                {{ dealsView() === 'table' ? 'Board view ↗' : 'Table view ↗' }}
              </button>
            }
          </div>
        </div>

        @if (activeTab() === 'deals') {
          <div class="table-toolbar">
            <div class="table-search">
              <span>⌕</span>
              <input placeholder="Search deals or accounts..." [ngModel]="dealQuery()" (ngModelChange)="dealQuery.set($event)" />
            </div>
            <div class="toolbar-right">
              <select [ngModel]="dealStageFilter()" (ngModelChange)="dealStageFilter.set($event)" aria-label="Filter deals by stage">
                <option value="All">All stages</option>
                @for (s of dealStages; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
              <button class="button button-primary btn-xs" (click)="openModal('deal')">＋ Deal</button>
            </div>
          </div>

          @if (dealsView() === 'table') {
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>DEAL / ACCOUNT</th>
                    <th>CLOSE DATE</th>
                    <th>PROB.</th>
                    <th>VALUE</th>
                    <th>STAGE</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  @for (deal of filteredDeals(); track deal.id) {
                    <tr>
                      <td>
                        <strong class="reference">{{ deal.title }}</strong>
                        <small>{{ deal.accountName }} · {{ deal.owner }}</small>
                      </td>
                      <td>{{ deal.expectedCloseDate | date:'dd MMM yyyy' }}</td>
                      <td>{{ deal.probability }}%</td>
                      <td class="amount">{{ deal.value | currency:'INR':'symbol':'1.0-0' }}</td>
                      <td>
                        <span class="status" [class]="dealStatusClass(deal.stage)"><i></i>{{ deal.stage }}</span>
                      </td>
                      <td>
                        <button class="row-more" (click)="cycleDealStage(deal)" title="Advance deal stage">•••</button>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6" class="empty-cell">No deals match your search.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <div class="pipeline-board">
              @for (stage of dealStages; track stage) {
                <section class="stage-col">
                  <div class="stage-head">
                    <h3>{{ stage }}</h3>
                    <span class="stage-total">{{ stageTotal(stage) | currency:'INR':'symbol':'1.0-0' }}</span>
                  </div>
                  @for (deal of dealsByStage()[stage]; track deal.id) {
                    <article class="deal-card">
                      <strong>{{ deal.title }}</strong>
                      <span class="deal-account">{{ deal.accountName }}</span>
                      <div class="deal-meta">
                        <span>{{ deal.value | currency:'INR':'symbol':'1.0-0' }}</span>
                        <span>{{ deal.probability }}%</span>
                      </div>
                      <select
                        class="deal-stage-select"
                        [ngModel]="deal.stage"
                        (ngModelChange)="changeDealStage(deal.id, $event)"
                        aria-label="Move deal stage">
                        @for (s of dealStages; track s) {
                          <option [value]="s">{{ s }}</option>
                        }
                      </select>
                    </article>
                  } @empty {
                    <div class="empty-stage">No deals</div>
                  }
                </section>
              }
            </div>
          }

          <div class="table-foot">
            <span>Showing {{ filteredDeals().length }} of {{ crm.deals().length }} deals</span>
            <span class="demo-note">Demo data · Saved in this browser</span>
          </div>
        }

        @if (activeTab() === 'leads') {
          <div class="table-toolbar">
            <div class="table-search">
              <span>⌕</span>
              <input placeholder="Search leads or companies..." [ngModel]="leadQuery()" (ngModelChange)="leadQuery.set($event)" />
            </div>
            <div class="toolbar-right">
              <select [ngModel]="leadStageFilter()" (ngModelChange)="leadStageFilter.set($event)" aria-label="Filter leads by stage">
                <option value="All">All stages</option>
                @for (s of leadStages; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
              <button class="button button-primary btn-xs" (click)="openModal('lead')">＋ Lead</button>
            </div>
          </div>

          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>COMPANY / LEAD</th>
                  <th>SOURCE</th>
                  <th>EST. VALUE</th>
                  <th>STAGE</th>
                  <th>ACTION</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (lead of filteredLeads(); track lead.id) {
                  <tr>
                    <td>
                      <strong class="reference">{{ lead.company }}</strong>
                      <small>{{ lead.name }} · {{ lead.email }}</small>
                    </td>
                    <td>{{ lead.source }}</td>
                    <td class="amount">{{ lead.estimatedValue | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>
                      <span class="status" [class]="'status status-' + lead.stage.toLowerCase()"><i></i>{{ lead.stage }}</span>
                    </td>
                    <td>
                      @if (lead.stage !== 'Converted' && lead.stage !== 'Disqualified') {
                        <button class="text-button" (click)="convertLead(lead.id)">Convert ↗</button>
                      } @else {
                        <span>—</span>
                      }
                    </td>
                    <td>
                      @if (lead.stage !== 'Converted') {
                        <button class="row-more" (click)="cycleLeadStage(lead)" title="Advance lead stage">•••</button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="empty-cell">No leads match your search.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <div class="table-foot">
            <span>Showing {{ filteredLeads().length }} of {{ crm.leads().length }} leads</span>
            <span class="demo-note">Demo data · Saved in this browser</span>
          </div>
        }

        @if (activeTab() === 'accounts') {
          <div class="table-toolbar">
            <div class="table-search">
              <span>⌕</span>
              <input placeholder="Search accounts or cities..." [ngModel]="accountQuery()" (ngModelChange)="accountQuery.set($event)" />
            </div>
            <button class="button button-primary btn-xs" (click)="openModal('account')">＋ Account</button>
          </div>

          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ACCOUNT</th>
                  <th>TIER</th>
                  <th>CONTACTS / DEALS</th>
                  <th>ANNUAL REV.</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                @for (acc of filteredAccounts(); track acc.id) {
                  <tr class="clickable-row" (click)="selectedAccount.set(acc)">
                    <td>
                      <strong class="reference">{{ acc.name }}</strong>
                      <small>{{ acc.industry }} · {{ acc.city }}</small>
                    </td>
                    <td>{{ acc.tier }}</td>
                    <td>{{ contactsFor(acc.id).length }} / {{ dealsFor(acc.id).length }}</td>
                    <td class="amount">{{ acc.annualRevenue | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>
                      <span
                        class="status"
                        [class.status-paid]="acc.status === 'Active'"
                        [class.status-pending]="acc.status === 'Onboarding'"
                        [class.status-overdue]="acc.status === 'Inactive'">
                        <i></i>{{ acc.status }}
                      </span>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="empty-cell">No accounts match your search.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <div class="table-foot">
            <span>Showing {{ filteredAccounts().length }} of {{ crm.accounts().length }} accounts · Click a row for details</span>
            <span class="demo-note">Demo data · Saved in this browser</span>
          </div>
        }
      </section>

      <section class="panel alerts-panel">
        <div class="panel-heading">
          <div>
            <h2>Follow-ups &amp; activity</h2>
            <p>CRM priorities and recent touchpoints</p>
          </div>
          <span class="alert-count">{{ crm.actionItems().length }}</span>
        </div>

        <div class="alert-list">
          @for (item of crm.actionItems(); track item.title) {
            <div class="alert-item">
              <div class="alert-symbol" [class]="item.tone">{{ item.symbol }}</div>
              <div>
                <strong>{{ item.title }}</strong>
                <p>{{ item.detail }}</p>
                <span>{{ item.meta }}</span>
              </div>
              <button (click)="activeTab.set('leads')" aria-label="View item">›</button>
            </div>
          }
        </div>

        <div class="activity-subhead">Recent activities</div>
        <div class="alert-list">
          @for (act of crm.activities().slice(0, 3); track act.id) {
            <div class="alert-item">
              <div class="alert-symbol alert-blue">{{ act.type.slice(0, 1) }}</div>
              <div>
                <strong>{{ act.entityLabel }} · {{ act.type }}</strong>
                <p>{{ act.summary }}</p>
                <span>{{ act.date | date:'dd MMM' }} · {{ act.owner }}</span>
              </div>
            </div>
          }
        </div>

        <button class="all-alerts" (click)="openModal('activity')">Log sales activity <span>→</span></button>
      </section>
    </div>

    <!-- Create Lead Modal -->
    @if (activeModal() === 'lead') {
      <div class="modal-backdrop" (click)="activeModal.set(null)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div><h2>New lead</h2><p>Capture a prospective customer into the CRM funnel.</p></div>
            <button class="icon-button" (click)="activeModal.set(null)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submitLead()">
            <div class="form-row">
              <label>Contact name <input required [(ngModel)]="leadForm.name" name="name" placeholder="e.g. Suresh Raina" /></label>
              <label>Company <input required [(ngModel)]="leadForm.company" name="company" placeholder="e.g. Raina Metals" /></label>
            </div>
            <div class="form-row">
              <label>Email <input required type="email" [(ngModel)]="leadForm.email" name="email" placeholder="name@company.in" /></label>
              <label>Phone <input [(ngModel)]="leadForm.phone" name="phone" placeholder="+91 98..." /></label>
            </div>
            <div class="form-row">
              <label>Est. value (₹) <input required type="number" min="0" [(ngModel)]="leadForm.estimatedValue" name="estimatedValue" /></label>
              <label>Source
                <select [(ngModel)]="leadForm.source" name="source">
                  <option value="Website">Website</option>
                  <option value="Referral">Referral</option>
                  <option value="Trade Expo">Trade Expo</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Outbound">Outbound</option>
                </select>
              </label>
            </div>
            <label>Notes <input [(ngModel)]="leadForm.notes" name="notes" placeholder="Requirement summary..." /></label>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="activeModal.set(null)">Cancel</button>
              <button type="submit" class="button button-primary">Save lead</button>
            </div>
          </form>
        </section>
      </div>
    }

    <!-- Create Deal Modal -->
    @if (activeModal() === 'deal') {
      <div class="modal-backdrop" (click)="activeModal.set(null)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div><h2>New deal</h2><p>Add an opportunity to the sales pipeline.</p></div>
            <button class="icon-button" (click)="activeModal.set(null)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submitDeal()">
            <label>Deal title <input required [(ngModel)]="dealForm.title" name="title" placeholder="e.g. Q2 Annual Supply Contract" /></label>
            <label>Account
              <select required [(ngModel)]="dealForm.accountId" name="accountId">
                @for (acc of crm.accounts(); track acc.id) {
                  <option [value]="acc.id">{{ acc.name }}</option>
                }
              </select>
            </label>
            <div class="form-row">
              <label>Value (₹) <input required type="number" min="0" [(ngModel)]="dealForm.value" name="value" /></label>
              <label>Stage
                <select [(ngModel)]="dealForm.stage" name="stage">
                  @for (s of dealStages; track s) {
                    <option [value]="s">{{ s }}</option>
                  }
                </select>
              </label>
            </div>
            <label>Expected close date <input required type="date" [(ngModel)]="dealForm.expectedCloseDate" name="expectedCloseDate" /></label>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="activeModal.set(null)">Cancel</button>
              <button type="submit" class="button button-primary">Create deal</button>
            </div>
          </form>
        </section>
      </div>
    }

    <!-- Create Account Modal -->
    @if (activeModal() === 'account') {
      <div class="modal-backdrop" (click)="activeModal.set(null)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div><h2>New account</h2><p>Add a customer organization and primary contact.</p></div>
            <button class="icon-button" (click)="activeModal.set(null)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submitAccount()">
            <div class="form-row">
              <label>Account name <input required [(ngModel)]="accountForm.name" name="accName" /></label>
              <label>Industry <input required [(ngModel)]="accountForm.industry" name="industry" /></label>
            </div>
            <div class="form-row">
              <label>City <input required [(ngModel)]="accountForm.city" name="city" /></label>
              <label>Tier
                <select [(ngModel)]="accountForm.tier" name="tier">
                  <option value="Enterprise">Enterprise</option>
                  <option value="Mid-Market">Mid-Market</option>
                  <option value="SMB">SMB</option>
                </select>
              </label>
            </div>
            <div class="form-row">
              <label>Primary contact <input [(ngModel)]="accountForm.contactName" name="contactName" placeholder="Full name" /></label>
              <label>Contact email <input type="email" [(ngModel)]="accountForm.contactEmail" name="contactEmail" /></label>
            </div>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="activeModal.set(null)">Cancel</button>
              <button type="submit" class="button button-primary">Save account</button>
            </div>
          </form>
        </section>
      </div>
    }

    <!-- Log Activity Modal -->
    @if (activeModal() === 'activity') {
      <div class="modal-backdrop" (click)="activeModal.set(null)">
        <section class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div><h2>Log activity</h2><p>Record a customer call, email, meeting or note.</p></div>
            <button class="icon-button" (click)="activeModal.set(null)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submitActivity()">
            <div class="form-row">
              <label>Type
                <select [(ngModel)]="activityForm.type" name="actType">
                  @for (t of activityTypes; track t) {
                    <option [value]="t">{{ t }}</option>
                  }
                </select>
              </label>
              <label>Account
                <select required [(ngModel)]="activityForm.accountId" name="actAccountId">
                  @for (acc of crm.accounts(); track acc.id) {
                    <option [value]="acc.id">{{ acc.name }}</option>
                  }
                </select>
              </label>
            </div>
            <label>Summary <input required [(ngModel)]="activityForm.summary" name="summary" placeholder="What was discussed or decided?" /></label>
            <div class="modal-actions">
              <button type="button" class="button button-secondary" (click)="activeModal.set(null)">Cancel</button>
              <button type="submit" class="button button-primary">Log activity</button>
            </div>
          </form>
        </section>
      </div>
    }

    <!-- Account Detail Modal -->
    @if (selectedAccount(); as acc) {
      <div class="modal-backdrop" (click)="selectedAccount.set(null)">
        <section class="modal-card modal-card-wide" (click)="$event.stopPropagation()">
          <div class="modal-heading">
            <div>
              <h2>{{ acc.name }}</h2>
              <p>{{ acc.industry }} · {{ acc.city }} · {{ acc.tier }} @if (acc.gstin) { · GSTIN: {{ acc.gstin }} }</p>
            </div>
            <button class="icon-button" (click)="selectedAccount.set(null)" aria-label="Close">×</button>
          </div>

          <div class="detail-section detail-section-first">
            <h4>Contacts ({{ contactsFor(acc.id).length }})</h4>
            <div class="mini-list">
              @for (c of contactsFor(acc.id); track c.id) {
                <div class="mini-item">
                  <div>
                    <strong>{{ c.fullName }} @if (c.isPrimary) { (Primary) }</strong>
                    <small>{{ c.role }} · {{ c.email }} · {{ c.phone }}</small>
                  </div>
                </div>
              } @empty {
                <div class="empty-stage">No contacts added yet.</div>
              }
            </div>
          </div>

          <div class="detail-section">
            <h4>Deals ({{ dealsFor(acc.id).length }})</h4>
            <div class="mini-list">
              @for (d of dealsFor(acc.id); track d.id) {
                <div class="mini-item">
                  <div>
                    <strong>{{ d.title }}</strong>
                    <small>{{ d.stage }} · Close {{ d.expectedCloseDate | date:'dd MMM yyyy' }}</small>
                  </div>
                  <strong>{{ d.value | currency:'INR':'symbol':'1.0-0' }}</strong>
                </div>
              } @empty {
                <div class="empty-stage">No deals linked to this account.</div>
              }
            </div>
          </div>

          <div class="modal-actions modal-footer-gap">
            <button class="button button-secondary" (click)="selectedAccount.set(null)">Close</button>
          </div>
        </section>
      </div>
    }
  `
})
export class CrmPageComponent {
  readonly crm = inject(CrmDataService);
  readonly ctx = inject(WorkspaceContextService);

  readonly dealStages: DealStage[] = ['Discovery', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
  readonly leadStages: LeadStage[] = ['New', 'Contacted', 'Qualified', 'Converted', 'Disqualified'];
  readonly activityTypes: ActivityType[] = ['Call', 'Email', 'Meeting', 'Note'];

  period = 'This month';
  readonly activeTab = signal<CrmTab>('deals');
  readonly dealsView = signal<'table' | 'board'>('table');
  readonly activeModal = signal<ActiveModal>(null);
  readonly selectedAccount = signal<CrmAccount | null>(null);
  readonly feedback = signal('');

  readonly dealQuery = signal('');
  readonly dealStageFilter = signal<'All' | DealStage>('All');
  readonly leadQuery = signal('');
  readonly leadStageFilter = signal<'All' | LeadStage>('All');
  readonly accountQuery = signal('');

  readonly dealsByStage = computed(() => {
    const grouped: Record<DealStage, CrmDeal[]> = {
      Discovery: [],
      Proposal: [],
      Negotiation: [],
      'Closed Won': [],
      'Closed Lost': []
    };
    for (const deal of this.filteredDeals()) {
      grouped[deal.stage].push(deal);
    }
    return grouped;
  });

  readonly filteredDeals = computed(() => {
    const q = this.dealQuery().trim().toLowerCase();
    const stage = this.dealStageFilter();
    return this.crm.deals().filter(d => {
      const matchesStage = stage === 'All' || d.stage === stage;
      const matchesQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.accountName.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  });

  readonly filteredLeads = computed(() => {
    const q = this.leadQuery().trim().toLowerCase();
    const stage = this.leadStageFilter();
    return this.crm.leads().filter(l => {
      const matchesStage = stage === 'All' || l.stage === stage;
      const matchesQuery =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.owner.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  });

  readonly filteredAccounts = computed(() => {
    const q = this.accountQuery().trim().toLowerCase();
    if (!q) return this.crm.accounts();
    return this.crm.accounts().filter(
      a => a.name.toLowerCase().includes(q) || a.industry.toLowerCase().includes(q) || a.city.toLowerCase().includes(q)
    );
  });

  leadForm = {
    name: '',
    company: '',
    email: '',
    phone: '',
    source: 'Website',
    estimatedValue: 250000,
    notes: ''
  };

  dealForm = {
    title: '',
    accountId: '',
    value: 300000,
    stage: 'Discovery' as DealStage,
    expectedCloseDate: '2027-01-31'
  };

  accountForm = {
    name: '',
    industry: '',
    city: '',
    tier: 'Mid-Market' as AccountTier,
    status: 'Active' as AccountStatus,
    annualRevenue: 1500000,
    contactName: '',
    contactEmail: ''
  };

  activityForm = {
    type: 'Call' as ActivityType,
    accountId: '',
    summary: ''
  };

  stageTotal(stage: DealStage): number {
    return this.dealsByStage()[stage].reduce((sum, d) => sum + d.value, 0);
  }

  contactsFor(accountId: string) {
    return this.crm.contacts().filter(c => c.accountId === accountId);
  }

  dealsFor(accountId: string) {
    return this.crm.deals().filter(d => d.accountId === accountId);
  }

  dealStatusClass(stage: DealStage): string {
    switch (stage) {
      case 'Closed Won':
        return 'status status-paid';
      case 'Closed Lost':
        return 'status status-overdue';
      case 'Negotiation':
        return 'status status-pending';
      default:
        return 'status status-processing';
    }
  }

  openModal(modal: ActiveModal): void {
    const firstAccountId = this.crm.accounts()[0]?.id ?? '';
    if (modal === 'deal' && !this.dealForm.accountId) {
      this.dealForm.accountId = firstAccountId;
    }
    if (modal === 'activity' && !this.activityForm.accountId) {
      this.activityForm.accountId = firstAccountId;
    }
    this.activeModal.set(modal);
  }

  changeDealStage(dealId: string, stage: DealStage): void {
    this.crm.updateDealStage(dealId, stage);
    this.feedback.set(`Deal moved to ${stage}.`);
  }

  cycleDealStage(deal: CrmDeal): void {
    const next = this.dealStages[(this.dealStages.indexOf(deal.stage) + 1) % this.dealStages.length];
    this.crm.updateDealStage(deal.id, next);
    this.feedback.set(`"${deal.title}" moved to ${next}.`);
  }

  cycleLeadStage(lead: CrmLead): void {
    const cycle: LeadStage[] = ['New', 'Contacted', 'Qualified', 'Disqualified'];
    const idx = cycle.indexOf(lead.stage);
    const next = cycle[(idx + 1) % cycle.length];
    this.crm.updateLeadStage(lead.id, next);
  }

  convertLead(leadId: string): void {
    const account = this.crm.convertLead(leadId, true);
    if (account) {
      this.feedback.set(`Converted lead into Account "${account.name}" with a Discovery deal.`);
    }
  }

  submitLead(): void {
    if (!this.leadForm.name.trim() || !this.leadForm.company.trim()) return;
    this.crm.addLead({
      name: this.leadForm.name.trim(),
      company: this.leadForm.company.trim(),
      email: this.leadForm.email.trim(),
      phone: this.leadForm.phone.trim(),
      source: this.leadForm.source,
      stage: 'New',
      estimatedValue: Number(this.leadForm.estimatedValue) || 0,
      owner: 'Ajit Pandit',
      notes: this.leadForm.notes.trim()
    });
    this.leadForm = { name: '', company: '', email: '', phone: '', source: 'Website', estimatedValue: 250000, notes: '' };
    this.activeModal.set(null);
    this.activeTab.set('leads');
    this.feedback.set('New lead added.');
  }

  submitDeal(): void {
    if (!this.dealForm.title.trim() || !this.dealForm.accountId) return;
    this.crm.addDeal({
      title: this.dealForm.title.trim(),
      accountId: this.dealForm.accountId,
      value: Number(this.dealForm.value) || 0,
      stage: this.dealForm.stage,
      expectedCloseDate: this.dealForm.expectedCloseDate,
      owner: 'Ajit Pandit'
    });
    this.dealForm.title = '';
    this.activeModal.set(null);
    this.activeTab.set('deals');
    this.feedback.set('New deal added to pipeline.');
  }

  submitAccount(): void {
    if (!this.accountForm.name.trim()) return;
    this.crm.addAccount(
      {
        name: this.accountForm.name.trim(),
        industry: this.accountForm.industry.trim() || 'B2B',
        city: this.accountForm.city.trim() || 'India',
        tier: this.accountForm.tier,
        status: this.accountForm.status,
        annualRevenue: this.accountForm.annualRevenue
      },
      this.accountForm.contactName.trim()
        ? {
            fullName: this.accountForm.contactName.trim(),
            role: 'Primary Contact',
            email: this.accountForm.contactEmail.trim(),
            phone: ''
          }
        : undefined
    );
    this.accountForm = {
      name: '',
      industry: '',
      city: '',
      tier: 'Mid-Market',
      status: 'Active',
      annualRevenue: 1500000,
      contactName: '',
      contactEmail: ''
    };
    this.activeModal.set(null);
    this.activeTab.set('accounts');
    this.feedback.set('New customer account created.');
  }

  submitActivity(): void {
    if (!this.activityForm.summary.trim() || !this.activityForm.accountId) return;
    const acc = this.crm.accounts().find(a => a.id === this.activityForm.accountId);
    this.crm.logActivity({
      entityType: 'account' as ActivityEntityType,
      entityId: this.activityForm.accountId,
      entityLabel: acc?.name ?? 'Account',
      type: this.activityForm.type,
      summary: this.activityForm.summary.trim(),
      owner: 'Ajit Pandit'
    });
    this.activityForm.summary = '';
    this.activeModal.set(null);
    this.feedback.set('Activity logged.');
  }

  resetDemo(): void {
    this.crm.resetDemoData();
    this.feedback.set('CRM demo data restored to defaults.');
  }

  exportAs(format: ExportFormat): void {
    exportDataset(format, {
      filenameBase: 'northstar-erp-crm-deals',
      title: 'CRM & Pipeline — Deals Report',
      brandName: this.ctx.activeBrand().name,
      reportingDate: this.ctx.reportingIso(),
      headers: ['Title', 'Account', 'Stage', 'Value', 'Probability', 'Close Date', 'Owner'],
      rows: this.crm.deals().map(d => [
        d.title,
        d.accountName,
        d.stage,
        String(d.value),
        `${d.probability}%`,
        d.expectedCloseDate,
        d.owner
      ])
    });
  }
}
