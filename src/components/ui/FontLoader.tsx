import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

/**
 * Componente para carregar fontes de forma otimizada
 * - Carrega fontes do Google Fonts com display=swap
 * - Usa font-display: swap para melhorar FOUT
 * - Fornece fallbacks adequados
 */
export const FontLoader = () => {
  useEffect(() => {
    // Adiciona classe de carregamento para melhorar a experiência
    document.documentElement.classList.add('font-loading');

    // Remove a classe quando as fontes estiverem carregadas
    const handleLoad = () => {
      document.documentElement.classList.remove('font-loading');
      document.documentElement.classList.add('fonts-loaded');
    };

    // Verifica se as fontes já estão carregadas (pode acontecer em navegadores com cache)
    if (document.fonts) {
      document.fonts.ready.then(handleLoad);
    } else {
      // Fallback para navegadores mais antigos
      setTimeout(handleLoad, 1000);
    }

    return () => {
      document.documentElement.classList.remove('font-loading', 'fonts-loaded');
    };
  }, []);

  // Define handleLoad in the component scope
  const handleLoad = () => {
    document.documentElement.classList.remove('font-loading');
    document.documentElement.classList.add('fonts-loaded');
  };

  return (
    <Helmet>
      {/* Preconnect to Google Fonts early */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      
      {/* Preload critical font weights */}
      <link
        rel="preload"
        as="style"
        href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Flex:opsz,wght@8..144,400;8..144,500;8..144,700&display=swap"
      />
      
      {/* Load fonts with font-display: swap */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Flex:opsz,wght@8..144,400;8..144,500;8..144,700&display=swap"
        media="print"
        onLoad={(e) => {
          const target = e.target as HTMLLinkElement;
          target.media = 'all';
          handleLoad();
        }}
      />
      
      {/* Fallback for browsers without JavaScript */}
      <noscript>
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Flex:opsz,wght@8..144,400;8..144,500;8..144,700&display=swap"
          rel="stylesheet"
        />
      </noscript>

      {/* Critical font CSS for better performance */}
      <style type="text/css">
        {`
          /* System font stack as fallback */
          :root {
            --font-sans: 'Roboto', system-ui, -apple-system, sans-serif;
            --font-display: 'Roboto Flex', system-ui, -apple-system, sans-serif;
          }
          
          body {
            font-family: var(--font-sans);
          }
          
          /* Font loading states */
          .font-loading {
            visibility: hidden;
          }
          
          .fonts-loaded {
            visibility: visible;
            transition: opacity 0.3s ease;
          }
          
          /* Optimize font rendering */
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
        `}
      </style>
    </Helmet>
  );
};

export default FontLoader;
