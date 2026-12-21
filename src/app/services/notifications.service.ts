import { Injectable, computed, signal } from '@angular/core';
import { loadStoredState, saveStoredState } from './erp-storage.utils';

export interface ErpNotification {
  id: string;
  title: string;
  detail: string;
  route: string;
  timeLabel: string;
  read: boolean;
}

const STORAGE_KEY = 'northstar-erp-notifications-v1';

const INITIAL_NOTIFICATIONS: ErpNotification[] = [
  {
    id: 'n-1',
    title: 'Purchase approvals waiting',
    detail: 'Draft POs & requisitions need sign-off.',
    route: '/purchase',
    timeLabel: '12 min ago',
    read: false
  },
  {
    id: 'n-2',
    title: 'Low stock reorder alert',
    detail: '304 Stainless Sheet & Export Box below safety level.',
    route: '/inventory',
    timeLabel: '28 min ago',
    read: false
  },
  {
    id: 'n-3',
    title: 'Overdue invoice INV-2026-1215',
    detail: 'Omni Trade House — ₹4,18,000 past due date.',
    route: '/sales',
    timeLabel: '1 hour ago',
    read: false
  },
  {
    id: 'n-4',
    title: 'Qualified lead ready to convert',
    detail: 'Apex Precision Works (₹5,40,000) in CRM.',
    route: '/crm',
    timeLabel: '2 hours ago',
    read: true
  }
];

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly itemsState = signal<ErpNotification[]>(
    loadStoredState(STORAGE_KEY, () => ({ items: [...INITIAL_NOTIFICATIONS] })).items
  );

  readonly notifications = this.itemsState.asReadonly();
  readonly unreadCount = computed(() => this.itemsState().filter(n => !n.read).length);

  markAsRead(id: string): void {
    const next = this.itemsState().map(n => (n.id === id ? { ...n, read: true } : n));
    this.commit(next);
  }

  markAllRead(): void {
    const next = this.itemsState().map(n => ({ ...n, read: true }));
    this.commit(next);
  }

  resetDemo(): void {
    this.commit([...INITIAL_NOTIFICATIONS]);
  }

  private commit(items: ErpNotification[]): void {
    this.itemsState.set(items);
    saveStoredState(STORAGE_KEY, { items });
  }
}
