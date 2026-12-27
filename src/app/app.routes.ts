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
  {
    path: 'drones',
    loadComponent: () => import('./pages/drones/drones').then((m) => m.Drones),
  },
  {
    path: 'drones/:id',
    loadComponent: () => import('./pages/drone-view/drone-view').then((m) => m.DroneView),
  },
  {
    path: 'warehouse',
    loadComponent: () => import('./pages/warehouse/warehouse').then((m) => m.Warehouse),
  },
];
