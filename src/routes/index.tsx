import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { MainLayout } from '@/components/layout';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useAuth } from '@/contexts/authContext';
// Lazy load route components
// Helper function to handle both default and named exports
const lazyImport = (factory: any, name: string) =>
  lazy(async () => {
    const module = await factory();
    return { default: module[name] };
  });

const DashboardPage = lazyImport(() => import('@/features/dashboard/DashboardPage'), 'DashboardPage');
const LoginPage = lazyImport(() => import('@/features/auth/LoginPage'), 'LoginPage');
const SignUpPage = lazyImport(() => import('@/features/auth/SignUpPage'), 'SignUpPage');
const ForgotPasswordPage = lazyImport(() => import('@/features/auth/ForgotPasswordPage'), 'ForgotPasswordPage');
const ResetPasswordPage = lazyImport(() => import('@/features/auth/ResetPasswordPage'), 'ResetPasswordPage');
const VehiclesPage = lazyImport(() => import('@/features/vehicles/VehiclesPage'), 'VehiclesPage');
const VehicleDetailsPage = lazyImport(() => import('@/features/vehicles/VehicleDetailsPage'), 'VehicleDetailsPage');
const TripsPage = lazyImport(() => import('@/features/trips/TripsPage'), 'TripsPage');
const CreateTripPage = lazyImport(() => import('@/features/trips/CreateTripPage'), 'CreateTripPage');
const TripDetailsPage = lazyImport(() => import('@/features/trips/TripDetailsPage'), 'TripDetailsPage');
const ProfilePage = lazyImport(() => import('@/features/profile/ProfilePage'), 'ProfilePage');
const SettingsPage = lazyImport(() => import('@/features/settings/SettingsPage'), 'SettingsPage');
const ReportsPage = lazyImport(() => import('@/features/reports/ReportsPage'), 'ReportsPage');
const NotFoundPage = lazyImport(() => import('@/components/error/NotFoundPage'), 'NotFoundPage');

// Protected route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public route component
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Router configuration
export const router = createBrowserRouter([{
  path: '/',
  element: <MainLayout />,
  errorElement: <NotFoundPage />,
  children: [
    {
      path: '/',
      element: <Navigate to="/dashboard" replace />,
    },
    {
      path: '/dashboard',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <DashboardPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/vehicles',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <VehiclesPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/vehicles/:id',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <VehicleDetailsPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/trips',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <TripsPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/trips/new',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <CreateTripPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/trips/:id',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <TripDetailsPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/profile',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <ProfilePage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/settings',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <SettingsPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
    {
      path: '/reports',
      element: (
        <ProtectedRoute>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <ReportsPage />
          </Suspense>
        </ProtectedRoute>
      ),
    },
  ],
}, {
  path: '/login',
  element: (
    <PublicRoute>
      <Suspense fallback={<LoadingSpinner size="lg" />}>
        <LoginPage />
      </Suspense>
    </PublicRoute>
  ),
}, {
  path: '/signup',
  element: (
    <PublicRoute>
      <Suspense fallback={<LoadingSpinner size="lg" />}>
        <SignUpPage />
      </Suspense>
    </PublicRoute>
  ),
}, {
  path: '/forgot-password',
  element: (
    <PublicRoute>
      <Suspense fallback={<LoadingSpinner size="lg" />}>
        <ForgotPasswordPage />
      </Suspense>
    </PublicRoute>
  ),
}, {
  path: '/reset-password',
  element: (
    <PublicRoute>
      <Suspense fallback={<LoadingSpinner size="lg" />}>
        <ResetPasswordPage />
      </Suspense>
    </PublicRoute>
  ),
}]);

// AppRoutes component to be used in App.tsx
export function AppRoutes() {
  return <RouterProvider router={router} />;
}
