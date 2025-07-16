import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

// Skip to main content link component
export const SkipToMain = () => (
  <a
    href="#main-content"
    className="skip-to-main"
    aria-label="Pular para o conteúdo principal"
  >
    Pular para o conteúdo principal
  </a>
);

// Document title manager
export const DocumentTitle = ({ title: propTitle, pathname }) => {
  let title = propTitle || 'Sistema de Gestão de Frotas';
  
  // If pathname is provided as prop, use it
  if (pathname) {
    const pageTitles = {
      '/app/dashboard': 'Painel de Controle',
      '/app/drivers': 'Motoristas',
      '/app/vehicles': 'Veículos',
      '/app/operacoes': 'Operações',
      '/app/manutencao': 'Manutenção',
      '/app/compliance': 'Conformidade',
      '/app/bi': 'Business Intelligence',
      '/app/carros': 'Veículos',
      '/app/documents': 'Documentos',
      '/app/reports': 'Relatórios',
      '/app/motoristas': 'Motoristas',
      '/app/settings': 'Configurações',
    };
    title = pageTitles[pathname] || title;
  } else if (typeof window !== 'undefined' && typeof useLocation === 'function') {
    // Fallback to useLocation if we're in a browser environment and have access to it
    try {
      const location = useLocation();
      if (location) {
        const pageTitles = {
          '/app/dashboard': 'Painel de Controle',
          '/app/drivers': 'Motoristas',
          '/app/vehicles': 'Veículos',
          '/app/operacoes': 'Operações',
          '/app/manutencao': 'Manutenção',
          '/app/compliance': 'Conformidade',
          '/app/bi': 'Business Intelligence',
          '/app/carros': 'Veículos',
          '/app/documents': 'Documentos',
          '/app/reports': 'Relatórios',
          '/app/motoristas': 'Motoristas',
          '/app/settings': 'Configurações',
        };
        title = pageTitles[location.pathname] || title;
      }
    } catch (error) {
      console.warn('Could not access route information for title', error);
    }
  }
  
  return (
    <Helmet>
      <title>{`${title} | Frota Fontenele`}</title>
      <html lang="pt-BR" data-theme="light" />
      <meta name="description" content="Sistema de gestão de frotas da Transportadora Fontenele" />
      <meta name="theme-color" content="#1e40af" />
    </Helmet>
  );
};

// Main content wrapper with proper landmark role
export const MainContent = ({ children, className = '' }) => (
  <main 
    id="main-content" 
    tabIndex="-1" 
    className={`min-h-screen focus:outline-none ${className}`}
  >
    {children}
  </main>
);

// Keyboard focus manager
export const useKeyboardNavigation = () => {
  useEffect(() => {
    const handleFirstTab = (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('user-is-tabbing');
        window.removeEventListener('keydown', handleFirstTab);
      }
    };

    window.addEventListener('keydown', handleFirstTab);
    return () => {
      window.removeEventListener('keydown', handleFirstTab);
    };
  }, []);
};

// High contrast mode toggle
export const useHighContrastMode = () => {
  const [isHighContrast, setIsHighContrast] = React.useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: more)');
    const handleChange = (e) => setIsHighContrast(e.matches);
    
    // Set initial value
    setIsHighContrast(mediaQuery.matches);
    
    // Listen for changes
    mediaQuery.addEventListener('change', handleChange);
    
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return isHighContrast;
};

// Reduced motion hook
export const useReducedMotion = () => {
  const [reducedMotion, setReducedMotion] = React.useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setReducedMotion(e.matches);
    
    // Set initial value
    setReducedMotion(mediaQuery.matches);
    
    // Listen for changes
    mediaQuery.addEventListener('change', handleChange);
    
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return reducedMotion;
};

// Accessibility provider component
export const AccessibilityProvider = ({ children }) => {
  useKeyboardNavigation();
  const isHighContrast = useHighContrastMode();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // Apply high contrast mode class if needed
    if (isHighContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }

    // Apply reduced motion class if needed
    if (reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [isHighContrast, reducedMotion]);

  return (
    <>
      <SkipToMain />
      <DocumentTitle />
      {children}
    </>
  );
};

export default {
  SkipToMain,
  DocumentTitle,
  MainContent,
  useKeyboardNavigation,
  useHighContrastMode,
  useReducedMotion,
  AccessibilityProvider,
};
