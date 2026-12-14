import { Routes } from '@angular/router';
import { Batteries } from './pages/batteries/batteries';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/batteries',
    pathMatch: 'full',
  },
  {
    path: 'batteries',
    component: Batteries,
  },
  {
    path: 'batteries/:id',
    loadComponent: () =>
      import('./pages/battery-detail/battery-detail').then((m) => m.BatteryDetail),
  },
];
