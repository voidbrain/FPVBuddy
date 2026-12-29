import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/batteries',
    pathMatch: 'full',
  },
  {
    path: 'batteries',
    loadComponent: () => import('./pages/batteries/batteries').then((m) => m.Batteries),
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
  {
    path: 'preflight',
    loadComponent: () => import('./pages/preflight/preflight').then((m) => m.Preflight),
  },
];
