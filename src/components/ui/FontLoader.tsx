import React, { React, { useEffect } } from 'react';
;
import { Helmet } from 'react-helmet-async';
/**
 * Componente para carregar fontes de forma otimizada
 * - Pré-carrega fontes críticas
 * - Usa font-display: swap para melhorar FOUT
 * - Carrega fontes não críticas em segundo plano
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

  return (
    <Helmet>
      {/* Preconnect to Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      
      {/* Load Roboto from Google Fonts with display=swap */}
      <link
        href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap"
        rel="stylesheet"
        crossOrigin="anonymous"
      />
      
      {/* Inline critical font-face rules */}
      <style type="text/css">
        {`
          /* Define font-display: swap for better loading */
          @font-face {
            font-family: 'Roboto';
            font-style: normal;
            font-weight: 400;
            font-display: swap;
            src: local('Roboto'), local('Roboto-Regular');
            unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF;
          }
          
          /* Estilo para quando as fontes ainda não carregaram */
          .font-loading {
            visibility: hidden;
          }
          
          /* Estilo para quando as fontes carregarem */
          .fonts-loaded {
            font-display: swap;
          }
          
          /* Aplica a fonte principal */
          body {
            font-family: 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', 
                         'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 
                         'Helvetica Neue', sans-serif;
            text-rendering: optimizeLegibility;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
        `}
      </style>
    </Helmet>
  );
};

export default FontLoader;
