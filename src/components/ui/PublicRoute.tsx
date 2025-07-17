import { React, useEffect  } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import LoadingBoundary from '@/components/common/LoadingBoundary';
import { ROUTES } from '@/config/routes';
/**
 * Public Route Component
 * 
 * This component is used for routes that should only be accessible to unauthenticated users.
 * If a user is already authenticated, they will be redirected to the dashboard.
 */
const PublicRoute = ({ children, restricted = true }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || ROUTES.DASHBOARD;

  // Show loading state while auth is being checked
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingBoundary>
          <div className="h-12 w-12" />
        </LoadingBoundary>
      </div>
    );
  }

  // If route is restricted and user is logged in, redirect to the dashboard
  // or to the page they were trying to access before being redirected to login
  if (user && restricted) {
    return <Navigate to={from} replace state={{ from: location }} />;
  }

  // If user is not logged in or route is not restricted, render the component
  return children;
};

export default React.memo(PublicRoute);
