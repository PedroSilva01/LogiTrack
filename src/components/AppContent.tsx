import { React, useState, useEffect, useRef, useCallback, useMemo, memo  } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { useTheme } from '../contexts/ThemeContext';
import { useConsent } from '../contexts/ConsentContext';
import { useNotification } from '../contexts/NotificationContext';
import { MainContent } from '@/components/accessibility/AccessibilityEnhancer';
import { useMuiTheme } from '@mui/material/styles';
import { SnackbarProvider } from 'notistack';
import { HelmetProvider } from 'react-helmet-async';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import ptBR from 'date-fns/locale/pt-BR';
import { CssBaseline, GlobalStyles } from '@mui/material';
import { Toaster } from 'sonner';
import ErrorBoundary from '@/components/common/ErrorBoundary';
// Lazy load components with proper error boundaries
const LazyConsentBanner = React.lazy(() => import('./consent/ConsentBanner'));
const LazyAccessibilitySettings = React.lazy(() => import('@/components/accessibility/AccessibilitySettings'));
const MainLayout = React.lazy(() => import('./layout/MainLayout'));
const DashboardPage = React.lazy(() => import('../pages/dashboard/DashboardPage'));
const Operations = React.lazy(() => import('../pages/Operations'));
const BIPage = React.lazy(() => import('../pages/bi/BIPage'));
const CarsPage = React.lazy(() => import('../pages/cars/CarsPage'));
const ContractsPage = React.lazy(() => import('../pages/contracts/ContractsPage'));
const ReportsPage = React.lazy(() => import('../pages/reports/ReportsPage'));
const SettingsPage = React.lazy(() => import('../pages/settings/SettingsPage'));
const CreateTripPage = React.lazy(() => import('../pages/trips/CreateTripPage'));
const TripDetailsPage = React.lazy(() => import('../pages/trips/TripDetailsPage'));
const EditTripPage = React.lazy(() => import('../pages/trips/EditTripPage'));
const LoginPage = React.lazy(() => import('../pages/auth/LoginPage'));
const SignUpPage = React.lazy(() => import('../pages/auth/SignUpPage'));
const ForgotPasswordPage = React.lazy(() => import('../pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = React.lazy(() => import('../pages/auth/ResetPasswordPage'));
const VerifyEmailPage = React.lazy(() => import('../pages/auth/VerifyEmailPage'));
const NotFoundPage = React.lazy(() => import('../pages/error/NotFoundPage'));

// Loading component with better UX
const LoadingState = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <CircularProgress />
  </div>
);

// Error component with retry option
const ErrorState = ({ error, onRetry }) => (
  <div style={{ textAlign: 'center', padding: '2rem' }}>
    <h2>Something went wrong</h2>
    <p>{error?.message || 'An unexpected error occurred'}</p>
    <button onClick={onRetry}>Retry</button>
  </div>
);

const AppContent = () => {
  // Refs
  const lastPathnameRef = useRef(null);
  const cleanupRefs = useRef([]);
  const isMounted = useRef(true);
  
  // State
  const [isLoading, setIsLoading] = useState(true);
  const [appError, setAppError] = useState(null);
  const [isConsentBannerOpen, setIsConsentBannerOpen] = useState(true);
  
  // Context hooks
  const { theme: appTheme, setTheme: setAppTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const { consentGiven, updateConsent } = useConsent();
  const { addNotification } = useNotification();
  const muiTheme = useMuiTheme();
  
  // Memoized values
  const routesToPreload = useMemo(() => {
    return ['/app/dashboard', '/app/operacoes', '/app/bi', '/app/carros', '/app/contratos', '/app/relatorios', '/app/viagens/criar']
      .filter(route => route !== location.pathname);
  }, [location.pathname]);
  
  // Callbacks
  const handleRetry = useCallback(() => {
    setAppError(null);
    window.location.reload();
  }, []);
  
  const preloadRoute = useCallback((route) => {
    // Preload route logic here
    console.log('Preloading route:', route);
  }, []);
  
  const pathname = location.pathname;
  const currentTheme = appTheme || 'light';

  // Update lastPathnameRef in an effect to avoid side effects during render
  useEffect(() => {
    lastPathnameRef.current = pathname;
  }, [pathname]);

  // Track page views for analytics
  useEffect(() => {
    if (lastPathnameRef.current !== location.pathname) {
      // Track page view
      console.log('Page view:', location.pathname);
      lastPathnameRef.current = location.pathname;
    }
  }, [location.pathname]);

  // Handle app loading state with a timeout
  useEffect(() => {
    let isMounted = true;
    
    const timer = setTimeout(() => {
      if (isMounted) {
        setIsLoading(false);
      }
    }, 1000);
    
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);
  
  // Handle global errors
  useEffect(() => {
    const handleError = (error) => {
      console.error('Global error caught:', error);
      setAppError(error);
      return false;
    };
    
    const handleUnhandledRejection = (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      setAppError(event.reason);
      event.preventDefault();
    };
    
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);
  
  // Theme initialization
  useEffect(() => {
    // Set initial theme based on system preference if no theme is set
    if (!appTheme && typeof window !== 'undefined') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setAppTheme(prefersDark ? 'dark' : 'light');
    }
  }, [appTheme, setAppTheme]);
  
  // Apply theme to document and handle system preference
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const root = document.documentElement;
    let effectiveTheme = currentTheme;
    let mediaQuery = null;
    
    // If no theme is set, use system preference
    if (!appTheme) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      effectiveTheme = prefersDark ? 'dark' : 'light';
    }
    
    // Apply theme to document
    root.setAttribute('data-theme', effectiveTheme);
    
    // Listen for system theme changes
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e) => {
      if (!appTheme) {
        setAppTheme(e.matches ? 'dark' : 'light');
      }
    };
    
    mediaQuery.addEventListener('change', handleSystemThemeChange);
    
    return () => {
      if (mediaQuery) {
        mediaQuery.removeEventListener('change', handleSystemThemeChange);
      }
    };
  }, [appTheme, currentTheme, setAppTheme]);
  
  // Render loading state if loading
  if (isLoading) {
    return <LoadingState />;
  }
  
  // Render error state if there's an error
  if (appError) {
    return <ErrorState error={appError} onRetry={handleRetry} />;
  }
  
  // Main content render
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
      <SnackbarProvider 
        maxSnack={3}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        autoHideDuration={6000}
      >
        <HelmetProvider>
          <CssBaseline />
          <GlobalStyles
            styles={(theme) => ({
              'html, body, #root': {
                height: '100%',
                margin: 0,
                padding: 0,
                fontFamily: 'Inter, sans-serif',
              },
              '*, *::before, *::after': {
                boxSizing: 'border-box',
              },
              body: {
                backgroundColor: theme.palette?.background?.default || '#f5f5f5',
                color: theme.palette?.text?.primary || 'rgba(0, 0, 0, 0.87)',
                lineHeight: 1.5,
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
              },
            })}
          />
          <MainContent>
            <ErrorBoundary>
              <React.Suspense fallback={<LoadingState />}>
                <Routes>
                  <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignUpPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />
                  
                  {/* Protected routes */}
                  <Route path="/app" element={
                    <MainLayout>
                      <Outlet />
                    </MainLayout>
                  }>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="operacoes" element={<Operations />} />
                    <Route path="bi" element={<BIPage />} />
                    <Route path="carros" element={<CarsPage />} />
                    <Route path="contratos" element={<ContractsPage />} />
                    <Route path="relatorios" element={<ReportsPage />} />
                    <Route path="configuracoes" element={<SettingsPage />} />
                    
                    {/* Nested routes */}
                    <Route path="viagens">
                      <Route index element={<Navigate to="criar" replace />} />
                      <Route path="criar" element={<CreateTripPage />} />
                      <Route path=":id" element={<TripDetailsPage />} />
                      <Route path="editar/:id" element={<EditTripPage />} />
                    </Route>
                    
                    <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
                  </Route>
                  
                  {/* 404 route */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
                
                {/* Preload critical routes */}
                <div style={{ display: 'none' }}>
                  {routesToPreload.map(route => (
                    <Link 
                      key={route} 
                      to={route} 
                      onMouseEnter={() => preloadRoute(route)}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                
                {/* Global components */}
                <Toaster />
                
                {/* Lazy load these components */}
                <React.Suspense fallback={null}>
                  <LazyConsentBanner />
                </React.Suspense>
                
                <React.Suspense fallback={null}>
                  <LazyAccessibilitySettings />
                </React.Suspense>
              </React.Suspense>
            </ErrorBoundary>
          </MainContent>
        </HelmetProvider>
      </SnackbarProvider>
    </LocalizationProvider>
  );
};

export default memo(AppContent);
