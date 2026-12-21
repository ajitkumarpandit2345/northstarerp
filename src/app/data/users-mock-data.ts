import { ErpRole, ErpUser } from '../models/users.models';

export const INITIAL_ERP_USERS: ErpUser[] = [
  { id: 'usr-1', name: 'Ajit Pandit', email: 'ajit@northstarerp.in', role: 'Administrator', twoFactorEnabled: true, lastActive: '2026-12-20', status: 'Active' },
  { id: 'usr-2', name: 'Neha Verma', email: 'neha.verma@northstarerp.in', role: 'Sales Manager', twoFactorEnabled: true, lastActive: '2026-12-20', status: 'Active' },
  { id: 'usr-3', name: 'Rakesh Nair', email: 'rakesh.nair@northstarerp.in', role: 'Finance Controller', twoFactorEnabled: true, lastActive: '2026-12-19', status: 'Active' },
  { id: 'usr-4', name: 'Arjun Malhotra', email: 'arjun.m@northstarerp.in', role: 'Warehouse Lead', twoFactorEnabled: false, lastActive: '2026-12-18', status: 'Invited' }
];

export const INITIAL_ERP_ROLES: ErpRole[] = [
  { id: 'rol-1', name: 'Administrator', modulesAccess: 'All 15 modules (Full access)', membersCount: 1 },
  { id: 'rol-2', name: 'Sales Manager', modulesAccess: 'CRM, Sales, Analytics', membersCount: 1 },
  { id: 'rol-3', name: 'Finance Controller', modulesAccess: 'Finance & GST, Purchase, Sales', membersCount: 1 },
  { id: 'rol-4', name: 'Warehouse Lead', modulesAccess: 'Warehouse, Inventory, Logistics', membersCount: 1 }
];
