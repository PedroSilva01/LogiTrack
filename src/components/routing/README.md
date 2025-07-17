# Routing Components

This directory contains reusable routing components that handle authentication, authorization, and layout composition in a declarative way.

## Available Components

### 1. `ProtectedRoute`
A route that requires authentication. Redirects unauthenticated users to the login page.

```jsx
import { ProtectedRoute } from '@/components/routing';

<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>
```

### 2. `PublicRoute`
A route that should only be accessible to unauthenticated users. Redirects authenticated users to the dashboard.

```jsx
import { PublicRoute } from '@/components/routing';

<Route
  path="/login"
  element={
    <PublicRoute>
      <LoginPage />
    </PublicRoute>
  }
/>
```

### 3. `RouteWithLayout`
Wraps routes with a specific layout component.

```jsx
import { RouteWithLayout } from '@/components/routing';

<Route
  path="/app/*"
  element={
    <RouteWithLayout layout={MainLayout} protected>
      <Route index element={<DashboardPage />} />
      <Route path="profile" element={<ProfilePage />} />
    </RouteWithLayout>
  }
/>
```

### 4. `ConditionalRoute`
A flexible route that renders based on a condition function.

```jsx
import { ConditionalRoute } from '@/components/routing';

<Route
  path="/admin"
  element={
    <ConditionalRoute
      condition={() => user?.role === 'admin'}
      redirectTo="/unauthorized"
    >
      <AdminDashboard />
    </ConditionalRoute>
  }
/>
```

### 5. `OptimizedRoute`
A performance-optimized route that handles code splitting and preloading.

```jsx
import { OptimizedRoute } from '@/components/routing';

<Route
  path="/heavy-component"
  element={
    <OptimizedRoute>
      <HeavyComponent />
    </OptimizedRoute>
  }
/>
```

## Best Practices

1. **Use ProtectedRoute for authenticated routes**: Always wrap routes that require authentication with `ProtectedRoute`.

2. **Use PublicRoute for public pages**: Wrap login, signup, and other public pages with `PublicRoute` to prevent authenticated users from accessing them.

3. **Compose with layouts**: Use `RouteWithLayout` to apply consistent layouts to groups of routes.

4. **Leverage lazy loading**: Use `React.lazy` with `Suspense` for code splitting and better performance.

5. **Handle loading states**: Always provide appropriate loading states when using asynchronous routes.

6. **Use Error Boundaries**: Wrap route components with error boundaries to handle runtime errors gracefully.

## TypeScript Support

All components are typed and include JSDoc comments for better IDE support. For TypeScript users, you can import the prop types directly:

```typescript
import type { ProtectedRouteProps } from '@/components/routing';
```

## Performance Considerations

- The `OptimizedRoute` component includes built-in performance optimizations like:
  - Code splitting
  - Route-based chunking
  - Preloading of critical assets
  - Memory management for heavy components

- For best results, use the `preload` method on route components to start loading them before navigation:

```jsx
// Preload the dashboard component on mouse over
<Link 
  to="/dashboard"
  onMouseOver={() => import('@/pages/Dashboard').then(module => module.preload())}
>
  Dashboard
</Link>
```

## Accessibility

All routing components are built with accessibility in mind:
- Proper focus management during navigation
- ARIA attributes for screen readers
- Keyboard navigation support
- Skip links for keyboard users
