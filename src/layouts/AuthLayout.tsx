import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Box, Container, useTheme } from '@mui/material';
import { useAuth } from '@/contexts/useAuth';
import { ROUTES } from '@/config/routes';
import LoadingBoundary from '@/components/ui/LoadingBoundary';
/**
 * Authentication Layout
 * 
 * Provides a clean, centered layout for authentication pages like login and signup.
 * Redirects authenticated users to the dashboard.
 */
export const AuthLayout = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoading } = useAuth();

  // Redirect to dashboard if user is already authenticated
  useEffect(() => {
    if (!isLoading && user) {
      const from = location.state?.from?.pathname || ROUTES.DASHBOARD;
      navigate(from, { replace: true });
    }
  }, [user, isLoading, navigate, location]);

  // Show loading state while checking auth
  if (isLoading || user) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        bgcolor="background.default"
      >
        <LoadingBoundary>
          <div />
        </LoadingBoundary>
      </Box>
    );
  }

  return (
    <Box
      component="main"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'background.default',
        backgroundImage: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
        padding: theme.spacing(3),
        [theme.breakpoints.down('sm')]: {
          padding: theme.spacing(2),
        },
      }}
    >
      <Container
        component="section"
        maxWidth="md"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          py: 6,
        }}
      >
        {/* Left side - Branding/Illustration */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            pr: 6,
            textAlign: 'center',
          }}
        >
          <Box
            component="img"
            src="/images/auth-illustration.svg"
            alt="Authentication"
            sx={{
              maxWidth: '100%',
              height: 'auto',
              maxHeight: 400,
              mb: 4,
            }}
          />
          <Box sx={{ maxWidth: 400, mx: 'auto' }}>
            <Box
              component="h1"
              sx={{
                fontSize: '2.5rem',
                fontWeight: 700,
                color: 'primary.main',
                mb: 2,
                lineHeight: 1.2,
              }}
            >
              Bem-vindo ao Fontenele Log
            </Box>
            <Box
              component="p"
              sx={{
                fontSize: '1.1rem',
                color: 'text.secondary',
                lineHeight: 1.6,
              }}
            >
              Gerencie sua frota de caminhões de forma eficiente e mantenha o controle total sobre suas operações logísticas.
            </Box>
          </Box>
        </Box>

        {/* Right side - Auth Form */}
        <Box
          sx={{
            width: { xs: '100%', md: '400px' },
            backgroundColor: 'background.paper',
            borderRadius: 2,
            boxShadow: theme.shadows[3],
            p: { xs: 3, sm: 4 },
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Outlet />
        </Box>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 3,
          textAlign: 'center',
          color: 'text.secondary',
          fontSize: '0.875rem',
        }}
      >
        © {new Date().getFullYear()} Fontenele Log. Todos os direitos reservados.
      </Box>
    </Box>
  );
};


