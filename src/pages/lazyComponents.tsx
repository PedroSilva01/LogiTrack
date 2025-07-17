import { type ReactNode } from 'react';
export const LazyDashboard = React.lazy(() => import('./Dashboard'));
export const LazyProfilePage = React.lazy(() => import('./ProfilePage'));
export const LazySettingsPage = React.lazy(() => import('./SettingsPage'));
