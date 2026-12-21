import { Injectable, computed, signal } from '@angular/core';
import {
  INITIAL_COMPANY_PROFILE,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_NUMBER_SERIES
} from '../data/settings-mock-data';
import { CompanyProfile, SettingsStateSnapshot } from '../models/settings.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-settings-v1';

@Injectable({ providedIn: 'root' })
export class SettingsDataService {
  private readonly state = signal<SettingsStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly profile = computed(() => this.state().profile);
  readonly series = computed(() => this.state().series);
  readonly notifications = computed(() => this.state().notifications);

  readonly enabledAlertsCount = computed(() => this.notifications().filter(n => n.enabled).length);

  readonly configBreakdown = computed(() =>
    buildConicDonut([
      { label: 'Company', value: 35, color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Tax & GST', value: 30, color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Series', value: 20, color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Alerts', value: 15, color: '#a999e8', dotClass: 'dot-four' }
    ])
  );

  saveProfile(profile: CompanyProfile): void {
    this.commit({ ...this.state(), profile: { ...profile } });
  }

  toggleNotification(id: string): void {
    const cur = this.state();
    this.commit({
      ...cur,
      notifications: cur.notifications.map(n => (n.id === id ? { ...n, enabled: !n.enabled } : n))
    });
  }

  resetDefaults(): void {
    this.commit(this.defaults());
  }

  private defaults(): SettingsStateSnapshot {
    return {
      profile: { ...INITIAL_COMPANY_PROFILE },
      series: [...INITIAL_NUMBER_SERIES],
      notifications: [...INITIAL_NOTIFICATION_PREFS]
    };
  }

  private commit(next: SettingsStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
