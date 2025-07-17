import { React, useEffect, useState, createContext, useContext  } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { ACCESSIBILITY_SETTINGS } from './accessibilityConstants';
// Skip to main content link component
const SkipToMain = () => (
  <a
    href="#main-content"
    className="skip-to-main"
    aria-label="Pular para o conteúdo principal"
  >
    Pular para o conteúdo principal
  </a>
);

// Document title manager
const DocumentTitle = ({ pathname: propPathname }) => {
  const location = useLocation();

  // Use provided pathname or fall back to location.pathname if available
  const pathname = propPathname || (location?.pathname || '');
  const pageTitle = ACCESSIBILITY_SETTINGS.pageTitles[pathname] || 'Página sem título';
  const fullTitle = `${pageTitle} | Frota Fontenele`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <html lang="pt-BR" data-theme="light" />
      <meta name="description" content="Sistema de gestão de frotas da Transportadora Fontenele" />
      <meta name="theme-color" content="#1e40af" />
    </Helmet>
  );
};

// Main content wrapper with proper landmark role
const MainContent = ({ children, className = '' }) => (
  <main
    id="main-content"
    tabIndex="-1"
    className={`min-h-screen focus:outline-none ${className}`}
  >
    {children}
  </main>
);

// Keyboard focus manager
const useKeyboardNavigation = () => {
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
const useHighContrastMode = () => {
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
const useReducedMotion = () => {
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

// Create the context
const AccessibilityContext = createContext();

// Accessibility provider component
const AccessibilityProvider = ({ children }) => {
  useKeyboardNavigation();
  const isHighContrast = useHighContrastMode();
  const reducedMotion = useReducedMotion();
  const [enableFocusOutline, setEnableFocusOutline] = useState(true);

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

  const contextValue = {
    enableFocusOutline,
    setEnableFocusOutline,
    isHighContrast,
    reducedMotion
  };

  return (
    <AccessibilityContext.Provider value={contextValue}>
      <SkipToMain />
      <DocumentTitle />
      {children}
    </AccessibilityContext.Provider>
  );
};

// Accessibility hook for components to access accessibility context
const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

// Export all components and hooks as named exports
export {
  SkipToMain,
  DocumentTitle,
  MainContent,
  useAccessibility,
  useKeyboardNavigation,
  useHighContrastMode,
  useReducedMotion,
  AccessibilityProvider,
  AccessibilityContext
};
