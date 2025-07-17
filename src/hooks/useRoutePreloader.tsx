import React, { React, { useCallback, useEffect, useRef } } from 'react';
;
import { useLocation } from 'react-router-dom';
import { PRELOAD_ROUTES } from '@/config/routes';
/**
 * Hook para pré-carregar rotas com base em interações do usuário
 * e posição do mouse para melhorar a experiência de navegação
 */
export function useRoutePreloader() {
  const location = useLocation();
  const preloadTimeoutRef = useRef();
  const mountedRef = useRef(true);
  const preloadedRef = useRef(new Set());

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (preloadTimeoutRef.current) {
        clearTimeout(preloadTimeoutRef.current);
      }
    };
  }, []);

  // Preload a specific route
  const preloadRoute = useCallback((route) => {
    if (!mountedRef.current || preloadedRef.current.has(route)) return;

    // Add to preloaded set to avoid duplicate preloads
    preloadedRef.current.add(route);

    // Find the component to preload based on the route
    const routeToComponent = {
      '/app/dashboard': () => import('@/pages/Dashboard'),
      '/app/bi': () => import('@/pages/BusinessIntelligence'),
      '/app/veiculos': () => import('@/pages/Cars'),
      '/app/operacoes': () => import('@/pages/Operations'),
      '/app/contratos': () => import('@/pages/contracts/ContractsPage'),
      '/app/relatorios': () => import('@/pages/Reports'),
      '/app/viagens/criar': () => import('@/pages/trips/CreateTrip'),
    };

    const preloadFn = routeToComponent[route];
    if (preloadFn) {
      // Use requestIdleCallback to preload during idle periods
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(
          () => {
            if (mountedRef.current) {
              preloadFn().catch(console.error);
            }
          },
          { timeout: 2000 }
        );
      } else {
        // Fallback for browsers that don't support requestIdleCallback
        preloadFn().catch(console.error);
      }
    }
  }, []);

  // Preload routes on mouse move (for likely next routes)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleMouseMove = (e) => {
      if (!mountedRef.current) return;

      // Clear any pending timeouts
      if (preloadTimeoutRef.current) {
        clearTimeout(preloadTimeoutRef.current);
      }

      // Only preload if the mouse is near the edge of the screen
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      const edgeThreshold = 100;

      // Check if mouse is near the right edge
      if (clientX > innerWidth - edgeThreshold) {
        preloadRoute('/app/operacoes');
      }
      // Check if mouse is near the top edge
      else if (clientY < edgeThreshold) {
        preloadRoute('/app/dashboard');
      }
      // Check if mouse is near the bottom edge
      else if (clientY > innerHeight - edgeThreshold) {
        preloadRoute('/app/relatorios');
      }
    };

    // Use passive event listener for better performance
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [preloadRoute]);

  // Preload likely next routes when the route changes
  useEffect(() => {
    if (!mountedRef.current) return;

    // Preload other main routes when the app loads
    const preloadMainRoutes = async () => {
      const routesToPreload = PRELOAD_ROUTES.filter(
        route => route !== location.pathname
      );

      // Preload routes with a small delay between each to avoid blocking the main thread
      for (const route of routesToPreload) {
        if (!preloadedRef.current.has(route)) {
          await new Promise(resolve => setTimeout(resolve, 50));
          preloadRoute(route);
        }
      }
    };

    preloadMainRoutes();
  }, [location.pathname, preloadRoute]);

  return { preloadRoute };
}
