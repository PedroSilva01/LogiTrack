import { type ReactNode } from 'react';
// Layout Components
export { default as Layout } from './layout/Layout';
export { default as Header } from './layout/Header';
export { default as Footer } from './layout/Footer';
export { default as Sidebar } from './layout/Sidebar';
export { default as MainContent } from './layout/MainContent';
export { MainLayout } from './layout/MainLayout';

// UI Components
export * from './ui';

// Form Components
export { default as Form, useForm } from './forms/Form';
export { default as FormField } from './forms/FormField';
export * from './forms';

// Common Components
export { default as Card } from './common/Card';
export { default as LoadingSpinner } from './common/LoadingSpinner';
export { default as ErrorBoundary } from './common/ErrorBoundary';
export { default as LoadingBoundary } from './common/LoadingBoundary';

// Dashboard Components
export { default as StatsCard } from './dashboard/StatsCard';
export { default as ActivityFeed } from './dashboard/ActivityFeed';
export { default as RecentActivities } from './dashboard/RecentActivities';

// Notification Components
export { default as Notification } from './notifications/Notification';
export { default as NotificationList } from './notifications/NotificationList';

// Routing Components
export { default as ProtectedRoute } from './routing/ProtectedRoute';
export { default as PublicRoute } from './routing/PublicRoute';
export { default as RouteWithLayout } from './routing/RouteWithLayout';

// Utility Components
export { default as EmptyState } from './utility/EmptyState';
export { default as ErrorState } from './utility/ErrorState';
export { default as LoadingState } from './utility/LoadingState';

// Export types if using TypeScript
// export type { ButtonProps } from './common/Button';
// export type { CardProps } from './common/Card';
// export type { TableProps, Column } from './common/Table';
