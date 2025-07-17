import { React, Suspense, useMemo, useEffect  } from 'react';
import { Routes, Route, Navigate, useRoutes, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import ProtectedRoute from './ProtectedRoute';
import OptimizedRoute from './OptimizedRoute';
import LoadingBoundary from '../common/LoadingBoundary';
import { 
  Dashboard, 
  BusinessIntelligence, 
  Cars, 
  Operations, 
  ContractsPage, 
  Reports, 
  CreateTrip, 
  LoginPage, 
  SignUpPage,
  getRoutes,
  ROUTES
} from '@/config/routes';
import ErrorBoundary from '@/components/common/ErrorBoundary';
// Memoized routes component to prevent unnecessary re-renders
const MemoizedRoutes = React.memo(({ user }) => {
  const location = useLocation();
  const routes = useMemo(() => getRoutes(user), [user]);
  const element = useRoutes(routes);
  
  // Preload routes when the component mounts
  useEffect(() => {
    // Preload routes that aren't the current one
    const preloadRoutes = async () => {
      const routesToPreload = [
        Dashboard,
        BusinessIntelligence,
        Cars,
        Operations,
        ContractsPage,
        Reports,
        CreateTrip
      ];
      
      // Preload all route components
      await Promise.all(
        routesToPreload.map(component => 
          component?.preload?.()
        )
      );
    };
    
    preloadRoutes();
  }, []);
  
  return (
    <OptimizedRoute key={location.pathname}>
      {element}
    </OptimizedRoute>
  );
});

// Main router component
export default function AppRouter() {
  const { user } = useAuth();
  
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="*" element={<MemoizedRoutes user={user} />} />
      </Routes>
    </ErrorBoundary>
  );
}

// Add display names for better debugging
AppRouter.displayName = 'AppRouter';
MemoizedRoutes.displayName = 'MemoizedRoutes';
