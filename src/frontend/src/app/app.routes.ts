import { Routes } from '@angular/router';

/** AC-5: `/` redirects to the Dashboard; unknown URLs render the not-found page. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: 'subscriptions',
    title: 'Subscriptions',
    loadComponent: () =>
      import('./features/subscriptions/subscriptions').then((m) => m.SubscriptionsPage),
  },
  {
    path: 'history',
    title: 'History',
    loadComponent: () => import('./features/history/history').then((m) => m.HistoryPage),
  },
  {
    path: 'imports',
    title: 'Imports',
    loadComponent: () => import('./features/imports/imports').then((m) => m.ImportsPage),
  },
  {
    path: 'settings',
    title: 'Settings',
    loadComponent: () => import('./features/settings/settings').then((m) => m.SettingsPage),
  },
  {
    path: '**',
    title: 'Not found',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
