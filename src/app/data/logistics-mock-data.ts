import { FleetRoute, Shipment } from '../models/logistics.models';

export const INITIAL_SHIPMENTS: Shipment[] = [
  { id: 'sh-1', trackingNumber: 'AWB-90412', orderRef: 'SO-2026-0842', customer: 'Aarav Distributors', route: 'Pune → Mumbai', carrier: 'BlueDart Surface', freightCost: 8400, eta: '2026-12-21', status: 'In Transit' },
  { id: 'sh-2', trackingNumber: 'AWB-90415', orderRef: 'SO-2026-0839', customer: 'Metro Retail Group', route: 'Mumbai → Bengaluru', carrier: 'Delhivery B2B', freightCost: 14200, eta: '2026-12-23', status: 'Ready' },
  { id: 'sh-3', trackingNumber: 'AWB-90398', orderRef: 'SO-2026-0831', customer: 'Kavya Enterprises', route: 'Mumbai → Ahmedabad', carrier: 'TCI Express', freightCost: 6800, eta: '2026-12-16', status: 'Delivered' },
  { id: 'sh-4', trackingNumber: 'AWB-90402', orderRef: 'SO-2026-0837', customer: 'Omni Trade House', route: 'Pune → Nashik', carrier: 'Rivigo', freightCost: 5900, eta: '2026-12-20', status: 'Delayed' }
];

export const INITIAL_FLEET_ROUTES: FleetRoute[] = [
  { id: 'rt-1', corridor: 'Pune → Mumbai', carrier: 'BlueDart Surface', avgTransitDays: 1, onTimePct: 98 },
  { id: 'rt-2', corridor: 'Mumbai → Bengaluru', carrier: 'Delhivery B2B', avgTransitDays: 3, onTimePct: 94 },
  { id: 'rt-3', corridor: 'Mumbai → Ahmedabad', carrier: 'TCI Express', avgTransitDays: 2, onTimePct: 96 }
];
