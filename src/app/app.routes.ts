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
  { path: ':module', component: ModulePageComponent },
  { path: '**', redirectTo: '' }
];
