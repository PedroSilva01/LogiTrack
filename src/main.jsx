import 'bootstrap/dist/css/bootstrap.min.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'sonner';
import App from './App';
import './index.css';
import ErrorBoundary from './components/ErrorBoundary';

// Import providers
import { ThemeProvider } from './contexts/ThemeContext';
import { UserProvider } from './contexts/UserContext';
import DataProvider from './contexts/DataContext';
import NotificationProvider from './contexts/NotificationContext';
// import { AuthProvider } from './contexts/AuthContext';
import SupabaseAuthProvider from './contexts/SupabaseAuthContext';

// Function to handle errors that occur outside of React components
const handleGlobalError = (event) => {
  console.error('Global error caught:', event.error);
  // You can add error reporting here (e.g., Sentry, LogRocket)
};

// Add global error handlers
window.addEventListener('error', handleGlobalError);
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Create root
const root = ReactDOM.createRoot(document.getElementById('root'));

// Optimize the provider tree
const AppProviders = ({ children }) => (
  <BrowserRouter>
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider>
          <SupabaseAuthProvider>
            <UserProvider>
              <NotificationProvider>
                <DataProvider>
                  {children}
                </DataProvider>
              </NotificationProvider>
            </UserProvider>
          </SupabaseAuthProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  </BrowserRouter>
);

// Render app with providers
root.render(
  <React.StrictMode>
    <AppProviders>
      <App />
      <Toaster position="top-right" richColors closeButton />
    </AppProviders>
  </React.StrictMode>
);

// Log environment for debugging
// Environment logging removed for production
