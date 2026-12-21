import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatAiService } from '../../services/chat-ai.service';

@Component({
  selector: 'erp-chat-ai-widget',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (open()) {
      <section class="chatai-drawer" role="dialog" aria-label="Northstar ChatAI">
        <header class="chatai-head">
          <div class="chatai-brand">
            <span class="chatai-orb">✧</span>
            <div>
              <strong>Northstar ChatAI</strong>
              <small>Instant ERP Copilot</small>
            </div>
          </div>
          <div class="chatai-head-actions">
            <button type="button" class="chatai-clear" (click)="chat.clear()">Clear</button>
            <button type="button" class="icon-button" (click)="open.set(false)" aria-label="Close ChatAI">×</button>
          </div>
        </header>

        <div class="chatai-prompts">
          @for (p of quickPrompts; track p) {
            <button type="button" (click)="ask(p)">{{ p }}</button>
          }
        </div>

        <div class="chatai-messages">
          @for (m of chat.messages(); track m.id) {
            <div class="chatai-msg" [class.user]="m.sender === 'user'">
              <div class="chatai-bubble">
                <p>{{ m.text }}</p>
                @if (m.actionRoute && m.actionLabel) {
                  <button type="button" class="chatai-action-pill" (click)="go(m.actionRoute!)">
                    {{ m.actionLabel }}
                  </button>
                }
              </div>
              <span class="chatai-time">{{ m.time }}</span>
            </div>
          }
        </div>

        <form class="chatai-input-bar" (ngSubmit)="submit()">
          <input
            [(ngModel)]="draft"
            name="draft"
            placeholder="Ask about revenue, stock, CRM, GST..."
            aria-label="Ask Northstar ChatAI"
            autocomplete="off" />
          <button type="submit" class="button button-primary btn-xs">Send</button>
        </form>
      </section>
    }

    <button
      type="button"
      class="chatai-fab"
      (click)="open.set(!open())"
      [attr.aria-expanded]="open()"
      aria-label="Ask Northstar ChatAI">
      <span class="chatai-fab-icon">✧</span>
      <span>Ask ChatAI</span>
    </button>
  `
})
export class ChatAiWidgetComponent {
  readonly chat = inject(ChatAiService);
  private readonly router = inject(Router);
  readonly open = signal(false);
  draft = '';

  readonly quickPrompts = [
    'Revenue & pending dues',
    'Low stock alerts',
    'CRM pipeline',
    'How to export?'
  ];

  ask(prompt: string): void {
    this.chat.send(prompt);
  }

  submit(): void {
    if (!this.draft.trim()) return;
    this.chat.send(this.draft);
    this.draft = '';
  }

  go(route: string): void {
    this.open.set(false);
    this.router.navigateByUrl(route);
  }
}
