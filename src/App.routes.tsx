import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { ROUTES } from './config/routes';
import { ProtectedRoute, PublicRoute } from '@/components/ui';
import LoadingBoundary from '@/components/ui/LoadingBoundary';
import ErrorBoundary from '@/components/ui/ErrorBoundary';

// Layouts
const ProtectedLayout = lazy(() => import('@/components/layout/ProtectedLayout'));

// Pages - Lazy loaded
const LandingPage = lazy(() => import('@/pages/LandingPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const SignUpPage = lazy(() => import('@/pages/SignUpPage'));
const DashboardPage = lazy(() => import('@/pages/Dashboard'));
const OperationsPage = lazy(() => import('@/pages/Operations'));
const BusinessIntelligencePage = lazy(() => import('@/pages/BusinessIntelligence'));
const CarsPage = lazy(() => import('@/pages/Cars'));
const ContractsPage = lazy(() => import('@/pages/contracts/ContractsPage'));
const ReportsPage = lazy(() => import('@/pages/Reports'));
const CreateTripPage = lazy(() => import('@/pages/trips/CreateTrip'));
const SettingsPage = lazy(() => import('@/pages/Settings'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const AppRoutes = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingBoundary>
          <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground transition-colors duration-200">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
              <p className="text-lg font-medium text-muted-foreground">Carregando...</p>
            </div>
          </div>
        </LoadingBoundary>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={
        <LoadingBoundary>
          <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground transition-colors duration-200">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
              <p className="text-lg font-medium text-muted-foreground">Carregando...</p>
            </div>
          </div>
        </LoadingBoundary>
      }>
        <Routes>
          {/* Public Routes */}
          <Route path={ROUTES.HOME} element={
            <div>
              <PublicRoute>
                <LandingPage />
              </PublicRoute>
            </div>
          } />

          {/* Auth Routes */}
          <Route path={ROUTES.LOGIN} element={
            <div>
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            </div>
          } />

          <Route path={ROUTES.SIGNUP} element={
            <div>
              <PublicRoute>
                <SignUpPage />
              </PublicRoute>
            </div>
          } />

          {/* Protected Routes */}
          <Route path={ROUTES.APP} element={
            <div>
              <ProtectedRoute>
                <ProtectedLayout>
                  <Outlet />
                </ProtectedLayout>
              </ProtectedRoute>
            </div>
          }>
            <Route index element={
              <div>
                <ProtectedRoute>
                  <Navigate to={ROUTES.DASHBOARD} replace />
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.DASHBOARD} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <DashboardPage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.OPERATIONS} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <OperationsPage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.BUSINESS_INTELLIGENCE} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <BusinessIntelligencePage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.CARS} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <CarsPage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.CONTRACTS} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <ContractsPage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.REPORTS} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <ReportsPage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.CREATE_TRIP} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <CreateTripPage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
            <Route path={ROUTES.SETTINGS} element={
              <div>
                <ProtectedRoute>
                  <LoadingBoundary>
                    <div>
                      <SettingsPage />
                    </div>
                  </LoadingBoundary>
                </ProtectedRoute>
              </div>
            } />
          </Route>

          {/* 404 - Not Found */}
          <Route path="*" element={
            <div>
              <PublicRoute>
                <NotFoundPage />
              </PublicRoute>
            </div>
          } />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
};

export default AppRoutes;
