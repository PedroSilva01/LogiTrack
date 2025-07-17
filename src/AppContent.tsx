import { React, useEffect, useMemo  } from 'react';
import { useRoutes, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useTheme } from 'next-themes';
import { CssBaseline, Box, CircularProgress } from '@mui/material';
// Hooks
import { useAuth } from '@/contexts/useAuth';
import { useConsent } from '@/contexts/ConsentContext';
import { useRoutePreloader } from '@/hooks/useRoutePreloader';
// Components
import LoadingBoundary from '@/components/common/LoadingBoundary';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import ProtectedLayout from '@/components/layout/ProtectedLayout';
import SEO from '@/components/seo/SEO';
// Lazy load components
const LazyAccessibilitySettings = React.lazy(() => 
  import('@/components/accessibility/AccessibilitySettings')
);

const LazyConsentBanner = React.lazy(() => 
  import('@/components/privacy/ConsentBanner')
);

// Route components
const LoginPage = React.lazy(() => import('@/pages/LoginPage'));
const SignUpPage = React.lazy(() => import('@/pages/SignUpPage'));
const Dashboard = React.lazy(() => import('@/pages/Dashboard'));
const BusinessIntelligence = React.lazy(() => import('@/pages/BusinessIntelligence'));
const Cars = React.lazy(() => import('@/pages/Cars'));
const Operations = React.lazy(() => import('@/pages/Operations'));
const ContractsPage = React.lazy(() => import('@/pages/contracts/ContractsPage'));
const Reports = React.lazy(() => import('@/pages/Reports'));
const CreateTrip = React.lazy(() => import('@/pages/trips/CreateTrip'));

/**
 * Main content component that handles routing and layout
 */
const AppContent = () => {
  const { resolvedTheme } = useTheme();
  const { loading } = useAuth();
  const { consentGiven } = useConsent();
  
  // Initialize route preloading
  useRoutePreloader();

  // Set theme color meta tag
  useEffect(() => {
    const themeColor = resolvedTheme === 'dark' ? '#121212' : '#ffffff';
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', themeColor);
    }
  }, [resolvedTheme]);

  // Routes configuration
  const routes = useMemo(() => [
    // Public routes
    {
      path: '/auth',
      element: <Outlet />,
      children: [
        { path: 'login', element: <LoginPage /> },
        { path: 'signup', element: <SignUpPage /> },
        { path: '*', element: <Navigate to="/auth/login" replace /> },
      ],
    },
    
    // Protected routes
    {
      path: '/',
      element: <ProtectedLayout />,
      children: [
        { index: true, element: <Navigate to="/app/dashboard" replace /> },
        { 
          path: 'app',
          children: [
            { index: true, element: <Navigate to="/app/dashboard" replace /> },
            { path: 'dashboard', element: <Dashboard /> },
            { path: 'bi', element: <BusinessIntelligence /> },
            { path: 'veiculos', element: <Cars /> },
            { path: 'operacoes', element: <Operations /> },
            { 
              path: 'contratos',
              children: [
                { index: true, element: <ContractsPage /> },
                { path: 'novo', element: <div>Novo Contrato</div> },
                { path: ':id', element: <div>Detalhes do Contrato</div> },
                { path: 'editar/:id', element: <div>Editar Contrato</div> }
              ]
            },
            { path: 'relatorios', element: <Reports /> },
            { path: 'viagens/criar', element: <CreateTrip /> },
            { path: 'configuracoes', element: <div>Configurações</div> },
            { path: '*', element: <Navigate to="/app/dashboard" replace /> },
          ]
        },
      ],
    },
    
    // Catch all other routes
    {
      path: '*',
      element: <Navigate to="/auth/login" replace />,
    },
  ], []);

  // Get the current route element
  const routing = useRoutes(routes);

  // Show loading state while auth is being checked
  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        bgcolor="background.default"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <CssBaseline />
      <SEO />
      
      {/* Global Toaster for notifications */}
      <Toaster 
        position="top-right" 
        theme={resolvedTheme}
        toastOptions={{
          style: {
            background: resolvedTheme === 'dark' ? '#1e1e1e' : '#ffffff',
            color: resolvedTheme === 'dark' ? '#ffffff' : '#121212',
            border: `1px solid ${resolvedTheme === 'dark' ? '#333' : '#e0e0e0'}`,
          },
        }}
      />

      {/* Main Content */}
      <ErrorBoundary>
        <LoadingBoundary>
          {routing}
        </LoadingBoundary>
      </ErrorBoundary>

      {/* Lazy loaded components */}
      {consentGiven && (
        <React.Suspense fallback={null}>
          <LazyAccessibilitySettings />
          <LazyConsentBanner />
        </React.Suspense>
      )}
    </>
  );
};

export default AppContent;
