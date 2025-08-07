import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createContext, useContext, useMemo, useEffect } from 'react';
import { useLocation, useNavigate, useRoutes } from 'react-router-dom';
import type { Location as RouterLocation, NavigateFunction } from 'react-router-dom';
import { Toaster as SonnerToaster } from 'sonner';
import { Toaster as CustomToaster } from '@/components/ui/toaster-new';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ErrorBoundary } from '@/components/error';
import { Suspense } from 'react';
import { useAccessibility } from '@/components/accessibility/AccessibilityEnhancer';
import { AuthProvider } from '@/contexts/authContext';
import { getRoutes } from './config/routes';

// Define user type based on your auth implementation
interface User {
  id: string;
  email?: string;
  name?: string;
}

// Data Context for application-wide state
type DataContextType = {
  user: User | null;
  theme: 'high-contrast' | 'default';
  navigate: NavigateFunction;
  location: RouterLocation;
};

export const DataContext = createContext<DataContextType | undefined>(undefined);

export const useDataContext = (): DataContextType => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useDataContext must be used within a DataProvider');
  }
  return context;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { contrast, reduceMotion } = useAccessibility();
  const routes = useRoutes(getRoutes(null)); // Pass null or actual user object if available

  const dataContextValue = useMemo(
    () => ({
      user: null, // This will be provided by AuthProvider
      theme: (contrast === 'high' ? 'high-contrast' : 'default') as 'high-contrast' | 'default',
      navigate,
      location,
    }),
    [contrast, navigate, location]
  );

  // Apply accessibility classes to the root element
  useEffect(() => {
    const root = document.documentElement;
    if (contrast === 'high') {
      root.dataset.contrast = 'high';
    } else {
      delete root.dataset.contrast;
    }

    if (reduceMotion) {
      root.dataset.reducedMotion = 'reduce';
    } else {
      delete root.dataset.reducedMotion;
    }
  }, [contrast, reduceMotion]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <ErrorBoundary>
            <DataContext.Provider value={dataContextValue}>
              <Suspense fallback={<div>Loading...</div>}>
                {routes}
              </Suspense>
              <SonnerToaster position="top-right" theme={contrast === 'high' ? 'light' : 'system'} closeButton richColors />
              <CustomToaster />
              <ReactQueryDevtools initialIsOpen={false} />
            </DataContext.Provider>
          </ErrorBoundary>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
