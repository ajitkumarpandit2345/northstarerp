import { Injectable, computed, signal } from '@angular/core';
import { INITIAL_FLEET_ROUTES, INITIAL_SHIPMENTS } from '../data/logistics-mock-data';
import { LogisticsStateSnapshot, Shipment, ShipmentStatus } from '../models/logistics.models';
import { buildConicDonut, loadStoredState, saveStoredState } from './erp-storage.utils';

const STORAGE_KEY = 'northstar-erp-logistics-v1';

@Injectable({ providedIn: 'root' })
export class LogisticsDataService {
  private readonly state = signal<LogisticsStateSnapshot>(loadStoredState(STORAGE_KEY, () => this.defaults()));

  readonly shipments = computed(() => this.state().shipments);
  readonly routes = computed(() => this.state().routes);

  readonly delayedCount = computed(() => this.shipments().filter(s => s.status === 'Delayed').length);
  readonly inTransitCount = computed(() => this.shipments().filter(s => s.status === 'In Transit').length);
  readonly totalFreight = computed(() => this.shipments().reduce((s, sh) => s + sh.freightCost, 0));

  readonly shipmentBreakdown = computed(() => {
    const count = (st: ShipmentStatus) => this.shipments().filter(s => s.status === st).length;
    return buildConicDonut([
      { label: 'In Transit', value: count('In Transit'), color: '#3979e8', dotClass: 'dot-one' },
      { label: 'Delivered', value: count('Delivered'), color: '#20aa83', dotClass: 'dot-two' },
      { label: 'Ready', value: count('Ready'), color: '#f0b75e', dotClass: 'dot-three' },
      { label: 'Delayed', value: count('Delayed'), color: '#a999e8', dotClass: 'dot-four' }
    ]);
  });

  readonly actionItems = computed(() => [
    { symbol: '!', tone: 'alert-red', title: `${this.delayedCount()} delayed shipment(s)`, detail: 'Follow up with carrier for revised ETA.', meta: 'Exceptions · Urgent' },
    { symbol: '⇢', tone: 'alert-blue', title: `${this.shipments().filter(s => s.status === 'Ready').length} dispatch(es) ready`, detail: 'Hand over manifests to carrier.', meta: 'Dispatch · Gate' },
    { symbol: '✓', tone: 'alert-violet', title: `${this.routes().length} active corridors`, detail: '96.0% average on-time SLA.', meta: 'Routes · Fleet' }
  ]);

  addShipment(input: { orderRef: string; customer: string; route: string; carrier: string; freightCost: number; eta: string }): void {
    const cur = this.state();
    const sh: Shipment = {
      id: `sh-${Date.now()}`,
      trackingNumber: `AWB-${90416 + cur.shipments.length}`,
      ...input,
      status: 'Ready'
    };
    this.commit({ ...cur, shipments: [sh, ...cur.shipments] });
  }

  advanceStatus(id: string): void {
    const cycle: ShipmentStatus[] = ['Ready', 'In Transit', 'Delivered', 'Delayed'];
    const cur = this.state();
    this.commit({
      ...cur,
      shipments: cur.shipments.map(s => (s.id === id ? { ...s, status: cycle[(cycle.indexOf(s.status) + 1) % cycle.length] } : s))
    });
  }

  resetDemoData(): void {
    this.commit(this.defaults());
  }

  private defaults(): LogisticsStateSnapshot {
    return { shipments: [...INITIAL_SHIPMENTS], routes: [...INITIAL_FLEET_ROUTES] };
  }

  private commit(next: LogisticsStateSnapshot): void {
    this.state.set(next);
    saveStoredState(STORAGE_KEY, next);
  }
}
