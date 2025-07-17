import React, { React, { useEffect } } from 'react';
;

/**
 * Hook para pré-carregar recursos quando o mouse estiver sobre um link
 */
const useLinkPrefetching = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleMouseEnter = (event) => {
      const link = event.target.closest('a[href^="/"]');
      if (link && !link.hasAttribute('data-prefetched')) {
        const href = link.getAttribute('href');
        if (href) {
          // Marca como pré-carregado para evitar duplicação
          link.setAttribute('data-prefetched', 'true');
          
          // Pré-conecta ao domínio de destino
          const url = new URL(href, window.location.origin);
          const preconnectLink = document.createElement('link');
          preconnectLink.rel = 'preconnect';
          preconnectLink.href = url.origin;
          document.head.appendChild(preconnectLink);
          
          // Pré-carrega a rota
          const prefetchLink = document.createElement('link');
          prefetchLink.rel = 'prefetch';
          prefetchLink.href = href;
          prefetchLink.as = 'document';
          document.head.appendChild(prefetchLink);
          
          // Limpa após um tempo
          setTimeout(() => {
            if (preconnectLink.parentNode) {
              document.head.removeChild(preconnectLink);
            }
            if (prefetchLink.parentNode) {
              document.head.removeChild(prefetchLink);
            }
          }, 5000);
        }
      }
    };

    // Adiciona listeners para todos os links
    document.body.addEventListener('mouseenter', handleMouseEnter, { capture: true });
    
    return () => {
      document.body.removeEventListener('mouseenter', handleMouseEnter, { capture: true });
    };
  }, []);
};

export default useLinkPrefetching;
