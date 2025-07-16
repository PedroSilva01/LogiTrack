import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/SupabaseAuthContext';
import DataProvider from './contexts/DataContext';
import NotificationProvider from './contexts/NotificationContext';
import { UserProvider } from './contexts/UserContext';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'sonner';
import 'focus-visible';
import './styles/accessibility.css';
import './styles/typography.css';
import ConsentBanner from './components/privacy/ConsentBanner';

// Load Inter font from Google Fonts
const loadFonts = () => {
  const link = document.createElement('link');
  link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';
  link.rel = 'stylesheet';
  document.head.appendChild(link);
};

// Load fonts when the app starts
if (typeof window !== 'undefined') {
  loadFonts();
}

// Import layouts and pages
import ProtectedLayout from './components/layout/ProtectedLayout';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import Drivers from './pages/Drivers';
import DriverDetail from './pages/DriverDetail';
import Settings from './pages/Settings';
import Operations from './pages/Operations';
import Maintenance from './pages/Maintenance';
import CreateTrip from './pages/CreateTrip';
import VehicleDetails from './pages/VehicleDetails';
import Users from './pages/Users';
import Billing from './pages/Billing';
import AuditLog from './pages/AuditLog';
import Profile from './pages/Profile';
import Compliance from './pages/Compliance';
import Reports from './pages/Reports';
import SlaSettings from './pages/SlaSettings';
import BusinessIntelligence from './pages/BusinessIntelligence';
import Cars from './pages/Cars';
import Tracking from './pages/Tracking';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import TypographyDemo from './pages/TypographyDemo';
import { Loader2 } from 'lucide-react';
import LinkVehicle from './pages/LinkVehicle';
import AddVehicle from './pages/AddVehicle';
import EditVehicle from './pages/EditVehicle';
// Lazy load contract components
const ContractsPage = React.lazy(() => import('./pages/contracts/ContractsPage'));
const ContractForm = React.lazy(() => import('./pages/contracts/ContractForm'));
const ContractDetail = React.lazy(() => import('./pages/contracts/ContractDetail'));
const PenaltiesPage = React.lazy(() => import('./pages/contracts/ContractsPage'));
import { AccessibilityProvider, MainContent, DocumentTitle } from './components/accessibility/AccessibilityEnhancer';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

// Lazy load components for better performance
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));
const AccessibilitySettings = React.lazy(() => import('./components/accessibility/AccessibilitySettings'));

// Create a simple fallback component
const Fallback = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground transition-colors duration-200">
    <div className="flex flex-col items-center space-y-4">
      <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
      <p className="text-lg font-medium text-muted-foreground">Carregando...</p>
    </div>
  </div>
);

// Error Page Component
const ErrorPage = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
    <h1 className="text-2xl font-bold text-destructive mb-4">Ocorreu um erro</h1>
    <p className="text-muted-foreground mb-6">
      Não foi possível carregar a página solicitada.
    </p>
    <button
      onClick={() => window.location.reload()}
      className="bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90"
    >
      Recarregar Página
    </button>
  </div>
);

function AppContent() {
  // All hooks at the top level, no conditions
  const { theme } = useTheme();
  const { session, loading: authLoading } = useAuth();
  const [appError, setAppError] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);
  
  // Derive loading state
  const loading = authLoading || isLoading;





  const AppRoutes = () => (
    <Routes>
      <Route
        path="/"
        element={
          !session ? (
            <>
              <DocumentTitle title="Início" pathname="/" />
              <LandingPage />
            </>
          ) : (
            <Navigate to="/app/dashboard" replace />
          )
        }
      />
      
      <Route
        path="/login"
        element={
          !session ? (
            <>
              <DocumentTitle title="Login" pathname="/login" />
              <LoginPage />
            </>
          ) : (
            <Navigate to="/app/dashboard" replace />
          )
        }
      />
      
      <Route
        path="/signup"
        element={
          !session ? (
            <>
              <DocumentTitle title="Criar Conta" pathname="/signup" />
              <SignUpPage />
            </>
          ) : (
            <Navigate to="/app/dashboard" replace />
          )
        }
      />
      
      <Route
        path="/app"
        element={
          session ? (
            <ProtectedLayout />
          ) : (
            <Navigate to="/login" replace />
          )
        }
        errorElement={<ErrorPage />}
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="operacoes" element={<Operations />} />
        <Route path="manutencao" element={<Maintenance />} />
        <Route path="compliance" element={<Compliance />} />
        <Route path="bi" element={<BusinessIntelligence />} />
        <Route path="carros" element={<Cars />} />
        <Route path="adicionar-veiculo" element={<AddVehicle />} />
        <Route path="edit-vehicle/:id" element={<EditVehicle />} />
        <Route path="documents" element={<Documents />} />
        <Route path="reports" element={<Reports />} />
        <Route path="motoristas" element={<Drivers />} />
        <Route path="motoristas/:driverId" element={<DriverDetail />} />
        <Route path="vincular-veiculo" element={<LinkVehicle />} />
        <Route path="criar-viagem" element={<CreateTrip />} />
        <Route path="veiculos/:vehicleId" element={<VehicleDetails />} />
        <Route path="configuracoes" element={<Settings />}>
          <Route index element={<Navigate to="profile" replace />} />
          <Route path="profile" element={<Profile />} />
          <Route path="users" element={<Users />} />
          <Route path="billing" element={<Billing />} />
          <Route path="audit" element={<AuditLog />} />
          <Route path="sla" element={<SlaSettings />} />
          <Route path="tracking" element={<Tracking />} />
        </Route>
        <Route path="contracts">
          <Route index element={<ContractsPage />} />
          <Route path="new" element={<ContractForm />} />
          <Route path=":contractId" element={<ContractDetail />} />
          <Route path=":contractId/edit" element={<ContractForm />} />
          <Route path="penalties" element={<PenaltiesPage />} />
        </Route>
      </Route>
      
      <Route
        path="/typography"
        element={
          <>
            <DocumentTitle title="Typography System" pathname="/typography" />
            <TypographyDemo />
          </>
        }
      />
      
      <Route
        path="/politica-de-privacidade"
        element={
          <>
            <DocumentTitle title="Política de Privacidade" pathname="/politica-de-privacidade" />
            <PrivacyPolicy />
          </>
        }
      />
      <Route
        path="*"
        element={
          <Navigate to={session ? "/app/dashboard" : "/"} replace />
        }
      />
    </Routes>
  );

  // Apply theme class to body and handle system preference
  React.useEffect(() => {
    const root = window.document.documentElement;
    
    // Function to set theme
    const setTheme = (theme) => {
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
      root.setAttribute('data-theme', theme);
      
      // Update meta theme-color for mobile browsers
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', theme === 'dark' ? '#0f172a' : '#ffffff');
      }
    };
    
    // Set initial theme
    if (theme) {
      setTheme(theme);
    } else {
      // Fallback to system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      if (!theme) {  // Only auto-update if no theme is explicitly set
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);
  
  // Error handling effects
  React.useEffect(() => {
    const handleError = (event) => {
      console.error('Unhandled error:', event.error);
      setAppError(event.error);
    };

    const handleRejection = (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      setAppError(event.reason);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);
  
  // Show loading state
  if (loading) {
    return <Fallback />;
  }
  
  // Show error state
  if (appError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <h1 className="text-2xl font-bold text-destructive mb-4">Ocorreu um erro</h1>
        <p className="text-muted-foreground mb-6">
          {appError.message || 'Erro inesperado ao carregar a aplicação.'}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90"
        >
          Recarregar Aplicação
        </button>
      </div>
    );
  }

  return (
    <Suspense fallback={<Fallback />}>
      <DocumentTitle />
      <Toaster position="top-right" richColors closeButton />
      <AppRoutes />
      <AccessibilitySettings />
    </Suspense>
  );
}

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          <NotificationProvider>
            <DataProvider>
              <UserProvider>
                <MainContent>
                  <ConsentBanner />
                  <Toaster position="top-right" richColors />
                  <Suspense fallback={<Fallback />}>
                    <AppContent />
                  </Suspense>
                </MainContent>
              </UserProvider>
            </DataProvider>
          </NotificationProvider>
        </AccessibilityProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
