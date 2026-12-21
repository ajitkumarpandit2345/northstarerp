export type ShipmentStatus = 'Ready' | 'In Transit' | 'Delivered' | 'Delayed';

export interface Shipment {
  id: string;
  trackingNumber: string;
  orderRef: string;
  customer: string;
  route: string;
  carrier: string;
  freightCost: number;
  eta: string;
  status: ShipmentStatus;
}

export interface FleetRoute {
  id: string;
  corridor: string;
  carrier: string;
  avgTransitDays: number;
  onTimePct: number;
}

export interface LogisticsStateSnapshot {
  shipments: Shipment[];
  routes: FleetRoute[];
}
