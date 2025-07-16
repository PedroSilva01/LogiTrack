import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary';

// Loading component for suspense fallback
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
    <span className="sr-only">Carregando...</span>
  </div>
);

// Error boundary wrapper for lazy-loaded components
const withErrorBoundary = (Component) => (props) => (
  <ErrorBoundary>
    <Suspense fallback={<LoadingFallback />}>
      <Component {...props} />
    </Suspense>
  </ErrorBoundary>
);

// Lazy load the components with error boundaries and loading states
const ContractsPage = withErrorBoundary(lazy(() => import('./ContractsPage')));
const ContractForm = withErrorBoundary(lazy(() => import('./ContractForm')));
const ContractDetail = withErrorBoundary(lazy(() => import('./ContractDetail')));
const PenaltiesPage = withErrorBoundary(lazy(() => import('./PenaltiesPage')));

// Export the routes for the Contracts module
export const contractRoutes = [
  {
    path: 'contracts',
    element: <ContractsPage />,
    errorElement: <ErrorBoundary />
  },
  {
    path: 'contracts/new',
    element: <ContractForm />,
    errorElement: <ErrorBoundary />
  },
  {
    path: 'contracts/:id',
    element: <ContractDetail />,
    errorElement: <ErrorBoundary />
  },
  {
    path: 'contracts/:id/edit',
    element: <ContractForm />,
    errorElement: <ErrorBoundary />
  },
  {
    path: 'contracts/penalties',
    element: <PenaltiesPage />,
    errorElement: <ErrorBoundary />
  },
];

// Export components with proper error boundaries
export {
  ContractsPage,
  ContractForm,
  ContractDetail,
  PenaltiesPage,
};
