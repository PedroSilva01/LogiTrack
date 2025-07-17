import { useMemo  } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import LoadingBoundary from './LoadingBoundary';
import { ROUTES } from '@/config/routes';
interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: string[];
}

/**
 * Componente de rota protegida que verifica autenticação e permissões
 * antes de renderizar o conteúdo protegido.
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRoles = [] }) => {
  const { user, session } = useAuth();
  const loading = false; // Assuming loading state is not used for now
  const location = useLocation();

  // Memoize the user's roles to prevent unnecessary recalculations
  const userRoles = useMemo(() => {
    if (!user) return [];
    // Extract roles from user metadata or token
    return user.role ? [user.role] : [];
  }, [user]);

  // Check if user has required roles
  const hasRequiredRole = useMemo(() => {
    if (requiredRoles.length === 0) return true;
    return userRoles.some(role => requiredRoles.includes(role));
  }, [userRoles, requiredRoles]);

  // Handle loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingBoundary>
          <div className="h-12 w-12" />
        </LoadingBoundary>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    // Store the intended URL to redirect back after login
    const redirectTo = new URLSearchParams(location.search).get('redirectTo') || location.pathname;
    const loginPath = redirectTo === ROUTES.LOGIN 
      ? ROUTES.LOGIN 
      : `${ROUTES.LOGIN}?redirectTo=${encodeURIComponent(redirectTo)}`;
    
    return <Navigate to={loginPath} replace state={{ from: location }} />;
  }

  // Check if user has the required role
  if (requiredRoles.length > 0 && !hasRequiredRole) {
    // Redirect to dashboard or show access denied
    return <Navigate to={ROUTES.DASHBOARD} replace state={{ from: location, error: 'unauthorized' }} />;
  }

  // If we have a session but no user, try to refresh the session
  if (session && !user) {
    // This will trigger the auth state change and redirect if needed
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingBoundary>
          <div className="h-12 w-12" />
        </LoadingBoundary>
      </div>
    );
  }

  // If we get here, the user is authenticated and authorized
  return (
    <LoadingBoundary>
      {children}
    </LoadingBoundary>
  );
};

export default React.memo(ProtectedRoute);
