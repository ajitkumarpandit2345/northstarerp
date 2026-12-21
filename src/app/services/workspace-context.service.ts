import { Injectable, computed, signal } from '@angular/core';
import { loadStoredState, saveStoredState } from './erp-storage.utils';

export interface WorkspaceBrand {
  id: string;
  name: string;
  initials: string;
  location: string;
}

interface WorkspaceState {
  brands: WorkspaceBrand[];
  activeBrandId: string;
}

const STORAGE_KEY = 'northstar-erp-workspace-v1';

const DEFAULT_BRANDS: WorkspaceBrand[] = [
  { id: 'br-1', name: 'Northstar Pvt. Ltd.', initials: 'NP', location: 'India · Head Office' },
  { id: 'br-2', name: 'Northstar Exports LLP', initials: 'NE', location: 'SEZ · Mumbai' },
  { id: 'br-3', name: 'Northstar Manufacturing', initials: 'NM', location: 'Pune Plant' }
];

@Injectable({ providedIn: 'root' })
export class WorkspaceContextService {
  private readonly state = signal<WorkspaceState>(
    loadStoredState(STORAGE_KEY, () => ({ brands: [...DEFAULT_BRANDS], activeBrandId: 'br-1' }))
  );

  readonly reportingDate = signal<Date>(new Date());
  private readonly nowTick = signal<Date>(new Date());

  constructor() {
    setInterval(() => this.nowTick.set(new Date()), 60_000);
  }

  readonly greeting = computed(() => {
    const hour = this.nowTick().getHours();
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour === 12) return 'Good noon';
    if (hour >= 13 && hour < 17) return 'Good afternoon';
    if (hour >= 17 && hour < 21) return 'Good evening';
    return 'Good night';
  });
  readonly brands = computed(() => this.state().brands);
  readonly activeBrand = computed(
    () => this.brands().find(b => b.id === this.state().activeBrandId) ?? this.brands()[0]
  );

  readonly eyebrowDate = computed(() => {
    const d = this.reportingDate();
    return d
      .toLocaleDateString('en-IN', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
      .toUpperCase();
  });

  readonly reportingIso = computed(() => {
    const d = this.reportingDate();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });

  readonly currentYear = computed(() => this.reportingDate().getFullYear());

  setReportingDate(isoDate: string): void {
    if (!isoDate) return;
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      this.reportingDate.set(parsed);
    }
  }

  resetReportingDate(): void {
    this.reportingDate.set(new Date());
  }

  selectBrand(brandId: string): void {
    const next = { ...this.state(), activeBrandId: brandId };
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }

  addBrand(name: string, location: string): void {
    const cleanName = name.trim();
    if (!cleanName) return;
    const words = cleanName.split(/\s+/).filter(Boolean);
    const initials = (words.length >= 2 ? words[0][0] + words[1][0] : cleanName.slice(0, 2)).toUpperCase();
    const brand: WorkspaceBrand = {
      id: `br-${Date.now()}`,
      name: cleanName,
      initials,
      location: location.trim() || 'India'
    };
    const next: WorkspaceState = {
      brands: [...this.state().brands, brand],
      activeBrandId: brand.id
    };
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
