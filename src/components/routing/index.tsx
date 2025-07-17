import { type ReactNode } from 'react';
// Export all routing components from a single entry point
export { default as ProtectedRoute } from './ProtectedRoute';
export { default as PublicRoute } from './PublicRoute';
export { default as RouteWithLayout } from './RouteWithLayout';
export { default as ConditionalRoute } from './ConditionalRoute';
export { default as OptimizedRoute } from './OptimizedRoute';

// Export types for TypeScript users
// export type { ProtectedRouteProps } from './ProtectedRoute';
// export type { PublicRouteProps } from './PublicRoute';
// export type { RouteWithLayoutProps } from './RouteWithLayout';
// export type { ConditionalRouteProps } from './ConditionalRoute';
