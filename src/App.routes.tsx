import React, { React, { Suspense, lazy } } from 'react';
;
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { ROUTES } from './config/routes';
import { ProtectedRoute, PublicRoute } from '@/components/routing';
import LoadingBoundary from '@/components/common/LoadingBoundary';
import ErrorBoundary from '@/components/common/ErrorBoundary';
// Layouts
const ProtectedLayout = lazy(() => import('@/components/layout/ProtectedLayout'));

// Pages - Lazy loaded
const LandingPage = lazy(() => import('@/pages/LandingPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const SignUpPage = lazy(() => import('@/pages/SignUpPage'));
const DashboardPage = lazy(() => import('@/pages/Dashboard'));
const Operations = lazy(() => import('@/pages/Operations'));
const BusinessIntelligencePage = lazy(() => import('@/pages/BusinessIntelligence'));
const CarsPage = lazy(() => import('@/pages/Cars'));
const ContractsPage = lazy(() => import('@/pages/contracts/ContractsPage'));
const ReportsPage = lazy(() => import('@/pages/Reports'));
const CreateTripPage = lazy(() => import('@/pages/trips/CreateTrip'));
const SettingsPage = lazy(() => import('@/pages/Settings'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

const AppRoutes = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingBoundary />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingBoundary />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={
            <PublicRoute>
              <LandingPage />
            </PublicRoute>
          } />

          {/* Auth Routes */}
          <Route path="/login" element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          } />
          
          <Route path="/signup" element={
            <PublicRoute>
              <SignUpPage />
            </PublicRoute>
          } />

          {/* Protected Routes */}
          <Route element={
            <ProtectedRoute>
              <ProtectedLayout>
                <Outlet />
              </ProtectedLayout>
            </ProtectedRoute>
          }>
            <Route path="/app" element={
              <Navigate to={ROUTES.DASHBOARD} replace />
            } />
            
            <Route path={ROUTES.DASHBOARD} element={
              <Suspense fallback={<LoadingBoundary />}>
                <DashboardPage />
              </Suspense>
            } />
            
            <Route path={ROUTES.OPERATIONS} element={
              <Suspense fallback={<LoadingBoundary />}>
                <Operations />
              </Suspense>
            } />
            
            <Route path={ROUTES.BUSINESS_INTELLIGENCE} element={
              <Suspense fallback={<LoadingBoundary />}>
                <BusinessIntelligencePage />
              </Suspense>
            } />
            
            <Route path={ROUTES.CARS} element={
              <Suspense fallback={<LoadingBoundary />}>
                <CarsPage />
              </Suspense>
            } />
            
            <Route path={ROUTES.CONTRACTS} element={
              <Suspense fallback={<LoadingBoundary />}>
                <ContractsPage />
              </Suspense>
            } />
            
            <Route path={ROUTES.REPORTS} element={
              <Suspense fallback={<LoadingBoundary />}>
                <ReportsPage />
              </Suspense>
            } />
            
            <Route path={ROUTES.CREATE_TRIP} element={
              <Suspense fallback={<LoadingBoundary />}>
                <CreateTripPage />
              </Suspense>
            } />
            
            <Route path={ROUTES.SETTINGS} element={
              <Suspense fallback={<LoadingBoundary />}>
                <SettingsPage />
              </Suspense>
            } />
          </Route>

          {/* 404 - Not Found */}
          <Route path="*" element={
            <Suspense fallback={<LoadingBoundary />}>
              <NotFoundPage />
            </Suspense>
          } />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
};

export default AppRoutes;
