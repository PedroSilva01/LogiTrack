import { StrictMode } from 'react';
// Core React imports
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
// Environment debugging
import logEnvironmentVariables from './utils/envDebug';
// Import Tailwind CSS first
import './index.css';
// Import App component after styles
import App from './App';
import { SupabaseAuthProvider } from './contexts/SupabaseAuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { AccessibilityProvider } from '@/components/accessibility/AccessibilityEnhancer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

console.log('[main] Iniciando aplicação React');

// Create query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Execute environment debug
logEnvironmentVariables();

// Create router
const router = createBrowserRouter([
  {
    path: '/*',
    element: <App />,
  },
], {
  future: {
    v7_relativeSplatPath: true,
  } as const,
});

// Function to handle errors that occur outside of React components
const handleGlobalError = (event: ErrorEvent) => {
  console.error('Global error caught:', event.error);
  // You can add error reporting here (e.g., Sentry, LogRocket)
};

// Add global error handlers
window.addEventListener('error', handleGlobalError);
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  // You can add error reporting here
});

// Import Supabase
import { supabase } from './lib/customSupabaseClient';
// Add listener to check session when window gains focus
window.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    console.log('Window gained focus. Checking session...');
    // Verificar sessão do Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Session on focus:', session);
    });
  }
});

// Create root element
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

// Initialize the app
const root = createRoot(rootElement);

// Create app with all providers
const AppWithProviders = () => (
  <QueryClientProvider client={queryClient}>
    <SupabaseAuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <AccessibilityProvider>
            <RouterProvider router={router} />
          </AccessibilityProvider>
        </NotificationProvider>
      </ThemeProvider>
    </SupabaseAuthProvider>
  </QueryClientProvider>
);

// Render the app
root.render(
  <StrictMode>
    <HelmetProvider>
      <AppWithProviders />
    </HelmetProvider>
  </StrictMode>
);

console.log('Aplicativo React inicializado!');

// Log successful initialization
console.log('Application initialized successfully');
