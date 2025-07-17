// React import not needed with React 17+ JSX transform
import { BrowserRouter as Router } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
// Context Providers
import SupabaseAuthProvider from '@/contexts/SupabaseAuthContext';
import { ThemeProvider as MuiThemeProvider } from '@/contexts/ThemeContext';
import DataProvider from '@/contexts/DataContext';
import { UserProvider } from '@/contexts/UserContext';
import { ConsentProvider } from '@/contexts/ConsentContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import ptBR from 'date-fns/locale/pt-BR';
import { SnackbarProvider } from 'notistack';
import { AccessibilityProvider } from '@/components/accessibility/AccessibilityEnhancer';
// Components
import AppContent from './AppContent';
// Styles
import 'focus-visible';
import '@/styles/accessibility.css';
import '@/styles/typography.css';
/**
 * Main Router Component
 * Handles routing and wraps the app with all necessary providers
 */
const AppRouter = () => {
  return (
    <HelmetProvider>
      <SupabaseAuthProvider>
        <MuiThemeProvider>
          <DataProvider>
            <UserProvider>
              <NotificationProvider>
                <ConsentProvider>
                  <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
                    <SnackbarProvider 
                      maxSnack={3}
                      autoHideDuration={5000}
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                    >
                      <AccessibilityProvider>
                        <Router>
                          <AppContent />
                        </Router>
                      </AccessibilityProvider>
                    </SnackbarProvider>
                  </LocalizationProvider>
                </ConsentProvider>
              </NotificationProvider>
            </UserProvider>
          </DataProvider>
        </MuiThemeProvider>
      </SupabaseAuthProvider>
    </HelmetProvider>
  );
};

export default AppRouter;
