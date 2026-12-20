import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ModulePageComponent } from './pages/module-page/module-page.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Dashboard | Northstar ERP' },
  { path: ':module', component: ModulePageComponent },
  { path: '**', redirectTo: '' }
];
