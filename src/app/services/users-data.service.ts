import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_ERP_ROLES, INITIAL_ERP_USERS } from '../data/users-mock-data';
import { ErpUser, UserRoleName, UsersStateSnapshot } from '../models/users.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-users-v1';

@Injectable({ providedIn: 'root' })
export class UsersDataService {
  private readonly state = signal<UsersStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly users = computed(() => this.state().users);
  readonly roles = computed(() => this.state().roles);

  readonly activeUsersCount = computed(() => this.users().filter(u => u.status === 'Active').length);
  readonly pendingInvitesCount = computed(() => this.users().filter(u => u.status === 'Invited').length);
  readonly twoFactorPct = computed(() => {
    const u = this.users();
    return u.length ? Math.round((u.filter(x => x.twoFactorEnabled).length / u.length) * 100) : 0;
  });

  readonly roleBreakdown = computed(() => {
    const count = (r: UserRoleName) => this.users().filter(u => u.role === r).length;
    return buildConicDonut([
      { label: 'Admin', value: count('Administrator'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Sales', value: count('Sales Manager'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Finance', value: count('Finance Controller'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Warehouse', value: count('Warehouse Lead'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-amber', title: `${this.pendingInvitesCount()} pending invite(s)`, detail: 'Resend activation link to Warehouse Lead.', meta: 'Onboarding · Access' },
    { symbol: '♙', tone: 'alert-blue', title: `${this.twoFactorPct()}% 2FA adoption`, detail: 'Enforce 2FA for all inventory & finance roles.', meta: 'Security · Policy' },
    { symbol: '✓', tone: 'alert-violet', title: `${this.roles().length} RBAC roles active`, detail: 'Least-privilege module policies applied.', meta: 'Audit · Ready' }
  ]);

  inviteUser(input: { name: string; email: string; role: UserRoleName }): void {
    const cur = this.state();
    const user: ErpUser = {
      id: `usr-${Date.now()}`,
      ...input,
      twoFactorEnabled: false,
      lastActive: new Date().toISOString().slice(0, 10),
      status: 'Invited'
    };
    this.commit({ ...cur, users: [user, ...cur.users] });
  }

  toggleUserStatus(id: string): void {
    const cycle: ErpUser['status'][] = ['Active', 'Invited', 'Suspended'];
    const cur = this.state();
    this.commit({
      ...cur,
      users: cur.users.map(u => (u.id === id ? { ...u, status: cycle[(cycle.indexOf(u.status) + 1) % cycle.length] } : u))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): UsersStateSnapshot {
    return { users: [...INITIAL_ERP_USERS], roles: [...INITIAL_ERP_ROLES] };
  }

  private commit(next: UsersStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
