import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ModulePageComponent } from './pages/module-page/module-page.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Dashboard | Northstar ERP' },
  {
    path: 'crm',
    loadComponent: () => import('./pages/crm/crm-page.component').then(m => m.CrmPageComponent),
    title: 'CRM | Northstar ERP'
  },
  {
    path: 'sales',
    loadComponent: () => import('./pages/sales/sales-page.component').then(m => m.SalesPageComponent),
    title: 'Sales | Northstar ERP'
  },
  {
    path: 'purchase',
    loadComponent: () => import('./pages/purchase/purchase-page.component').then(m => m.PurchasePageComponent),
    title: 'Purchase | Northstar ERP'
  },
  {
    path: 'inventory',
    loadComponent: () => import('./pages/inventory/inventory-page.component').then(m => m.InventoryPageComponent),
    title: 'Inventory | Northstar ERP'
  },
  {
    path: 'warehouse',
    loadComponent: () => import('./pages/warehouse/warehouse-page.component').then(m => m.WarehousePageComponent),
    title: 'Warehouse | Northstar ERP'
  },
  {
    path: 'finance-gst',
    loadComponent: () => import('./pages/finance-gst/finance-gst-page.component').then(m => m.FinanceGstPageComponent),
    title: 'Finance & GST | Northstar ERP'
  },
  {
    path: 'hr-payroll',
    loadComponent: () => import('./pages/hr-payroll/hr-payroll-page.component').then(m => m.HrPayrollPageComponent),
    title: 'HR & Payroll | Northstar ERP'
  },
  {
    path: 'manufacturing',
    loadComponent: () => import('./pages/manufacturing/manufacturing-page.component').then(m => m.ManufacturingPageComponent),
    title: 'Manufacturing | Northstar ERP'
  },
  {
    path: 'logistics',
    loadComponent: () => import('./pages/logistics/logistics-page.component').then(m => m.LogisticsPageComponent),
    title: 'Logistics | Northstar ERP'
  },
  {
    path: 'projects',
    loadComponent: () => import('./pages/projects/projects-page.component').then(m => m.ProjectsPageComponent),
    title: 'Projects | Northstar ERP'
  },
  {
    path: 'analytics',
    loadComponent: () => import('./pages/analytics/analytics-page.component').then(m => m.AnalyticsPageComponent),
    title: 'Analytics | Northstar ERP'
  },
  {
    path: 'ai-automation',
    loadComponent: () => import('./pages/ai-automation/ai-automation-page.component').then(m => m.AiAutomationPageComponent),
    title: 'AI Automation | Northstar ERP'
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/users/users-page.component').then(m => m.UsersPageComponent),
    title: 'Users & Roles | Northstar ERP'
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings-page.component').then(m => m.SettingsPageComponent),
    title: 'Settings | Northstar ERP'
  },
  { path: ':module', component: ModulePageComponent },
  { path: '**', redirectTo: '' }
];
