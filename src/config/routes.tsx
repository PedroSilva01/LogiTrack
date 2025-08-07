import { lazy } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import ProtectedRoute from '@/components/ui/ProtectedRoute';
// Define user type for type safety
interface User {
  id: string;
  // Add other user properties as needed
}

// Lazy load pages with preloading support
export const Dashboard = lazy(() => import('@/pages/Dashboard'));
export const BusinessIntelligence = lazy(() => import('@/pages/BusinessIntelligence'));
export const Cars = lazy(() => import('@/pages/Cars'));
export const Operations = lazy(() => import('@/pages/Operations'));
export const ContractsPage = lazy(() => import('@/pages/contracts/ContractsPage'));
export const Reports = lazy(() => import('@/pages/Reports'));
export const CreateTrip = lazy(() => import('@/pages/trips/CreateTrip'));
// Update the import to use named import syntax
import { LoginPage } from '@/features/auth/LoginPage';
export const SignUpPage = lazy(() => import('@/pages/SignUpPage'));

// Route configuration
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  APP: '/app',
  DASHBOARD: '/app/dashboard',
  OPERATIONS: '/app/operacoes',
  BUSINESS_INTELLIGENCE: '/app/bi',
  CARS: '/app/veiculos',
  CONTRACTS: '/app/contratos',
  NEW_CONTRACT: '/app/contratos/novo',
  CONTRACT_DETAILS: '/app/contratos/:id',
  EDIT_CONTRACT: '/app/contratos/editar/:id',
  REPORTS: '/app/relatorios',
  CREATE_TRIP: '/app/viagens/criar',
  SETTINGS: '/app/configuracoes',
  PROFILE: '/app/perfil'
};

// Navigation items for the sidebar
export const NAV_ITEMS = [
  { href: ROUTES.DASHBOARD, icon: 'Home', label: 'Dashboard' },
  { href: ROUTES.OPERATIONS, icon: 'Route', label: 'Operações' },
  { href: ROUTES.BUSINESS_INTELLIGENCE, icon: 'BarChart2', label: 'Business Intelligence' },
  { href: ROUTES.CARS, icon: 'Truck', label: 'Frota de Veículos' },
  { href: ROUTES.REPORTS, icon: 'FileOutput', label: 'Relatórios' },
  { href: ROUTES.CONTRACTS, icon: 'FileSignature', label: 'Contratos' },
  { href: ROUTES.CREATE_TRIP, icon: 'MapPin', label: 'Criar Viagem' },
];

// Settings navigation items
export const SETTINGS_NAV = [
  { href: ROUTES.SETTINGS, icon: 'Settings', label: 'Configurações' }
];

// Export route configuration for use with react-router
export const getRoutes = (_user: User | null) => [
  {
    path: ROUTES.HOME,
    element: <Navigate to={ROUTES.DASHBOARD} replace />
  },
  {
    path: ROUTES.LOGIN,
    element: <LoginPage />
  },
  {
    path: ROUTES.SIGNUP,
    element: <SignUpPage />
  },
  {
    path: `${ROUTES.APP}/*`,
    element: <ProtectedRoute><Outlet /></ProtectedRoute>,
    children: [
      { index: true, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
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
      { path: '*', element: <Navigate to={ROUTES.DASHBOARD} replace /> }
    ]
  },
  { path: '*', element: <Navigate to={ROUTES.HOME} replace /> }
];

// Routes that should be preloaded
// These are the main routes that users are likely to visit
export const PRELOAD_ROUTES = [
  ROUTES.DASHBOARD,
  ROUTES.OPERATIONS,
  ROUTES.BUSINESS_INTELLIGENCE,
  ROUTES.CARS,
  ROUTES.CONTRACTS,
  ROUTES.REPORTS,
  ROUTES.CREATE_TRIP
];
