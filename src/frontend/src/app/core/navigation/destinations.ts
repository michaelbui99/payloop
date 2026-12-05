export interface Destination {
  path: string;
  label: string;
  icon: string;
}

/** BR-1: primary destinations, in order. */
export const DESTINATIONS: readonly Destination[] = [
  { path: '/dashboard', label: 'Dashboard', icon: 'space_dashboard' },
  { path: '/subscriptions', label: 'Subscriptions', icon: 'autorenew' },
  { path: '/history', label: 'History', icon: 'timeline' },
  { path: '/imports', label: 'Imports', icon: 'upload_file' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
];
