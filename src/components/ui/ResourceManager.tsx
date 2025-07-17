import React, { React, { useEffect } } from 'react';
;
import { useLocation } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import useLinkPrefetching from '@/hooks/useLinkPrefetching';
/**
 * Componente para gerenciar recursos de otimização
 * - Pré-carrega rotas importantes
 * - Gerencia pré-conexões
 * - Otimiza carregamento de recursos
 */
export const ResourceManager = () => {
  const location = useLocation();
  
  // Ativa o pré-carregamento de links
  useLinkPrefetching();

  useEffect(() => {
    // Pré-conectar a origens externas
    const preconnectUrls = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
      'https://your-api-domain.com',
    ];

    preconnectUrls.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = url;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });

    // Pré-carregar fontes críticas
    const preloadFonts = [
      'path/to/your/font-regular.woff2',
      'path/to/your/font-bold.woff2',
    ];

    preloadFonts.forEach(font => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = font;
      link.as = 'font';
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });

    // Limpar ao desmontar
    return () => {
      // Limpar pré-conexões
      document.querySelectorAll('link[rel="preconnect"]').forEach(link => {
        document.head.removeChild(link);
      });
      
      // Limpar pré-carregamentos
      document.querySelectorAll('link[rel="preload"]').forEach(link => {
        document.head.removeChild(link);
      });
    };
  }, []);

  // Pré-carregar rotas baseado na navegação atual
  useEffect(() => {
    const prefetchRoutes = async () => {
      // Mapeia a rota atual para as rotas que devem ser pré-carregadas
      const routeDependencies = {
        [ROUTES.DASHBOARD]: [
          () => import('@/pages/DashboardPage'),
          () => import('@/components/dashboard/StatsCard'),
        ],
        [ROUTES.OPERATIONS]: [
          () => import('@/pages/Operations'),
        ],
        // Adicione mais rotas conforme necessário
      };

      const routesToPrefetch = routeDependencies[location.pathname] || [];
      
      // Pré-carrega os módulos em segundo plano
      routesToPrefetch.forEach(async (importFn) => {
        try {
          await importFn();
        } catch (error) {
          console.warn('Failed to prefetch route:', error);
        }
      });
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      // Usa requestIdleCallback para pré-carregar quando o navegador estiver ocioso
      const id = requestIdleCallback(prefetchRoutes, { timeout: 2000 });
      return () => cancelIdleCallback(id);
    } else {
      // Fallback para navegadores sem suporte a requestIdleCallback
      const timeoutId = setTimeout(prefetchRoutes, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [location.pathname]);

  return null;
};



export default ResourceManager;
