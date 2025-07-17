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
console.log('[main] Iniciando aplicação React');

// Execute environment debug
logEnvironmentVariables();

// Create router with v7 future flag
const router = createBrowserRouter(
  [
    {
      path: '/*',
      element: (
        <SupabaseAuthProvider>
          <ThemeProvider>
            <NotificationProvider>
              <AccessibilityProvider>
                <App />
              </AccessibilityProvider>
            </NotificationProvider>
          </ThemeProvider>
        </SupabaseAuthProvider>
      ),
    },
  ],
  {
    future: {
      // v7_startTransition is not a valid future flag
      v7_relativeSplatPath: true,
    } as const,
  }
);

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
import { supabase } from './supabase.js';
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

// Render the app
root.render(
  <StrictMode>
    <HelmetProvider>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </HelmetProvider>
  </StrictMode>
);

console.log('Aplicativo React inicializado!');

// Log successful initialization
console.log('Application initialized successfully');
