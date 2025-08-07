import React, { type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
interface MainContentProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * MainContent component that wraps the main content of the page
 * for better accessibility and keyboard navigation
 */
export const MainContent: React.FC<MainContentProps> = ({
  id = 'main-content',
  className = '',
  children,
  ...props
}) => {
  return (
    <main id={id} className={className} tabIndex={-1} {...props}>
      {children}
    </main>
  );
};

interface DocumentTitleProps {
  title: string;
  children?: ReactNode;
}

/**
 * DocumentTitle component that updates the page title for better accessibility
 */
export const DocumentTitle: React.FC<DocumentTitleProps> = ({ title, children }) => {
  return (
    <>
      <Helmet>
        <title>{title}</title>
      </Helmet>
      {children}
    </>
  );
};

// Export the accessibility hook for the AccessibilityPanel
interface AccessibilityState {
  fontSize: number;
  contrast: 'normal' | 'high';
  reduceMotion: boolean;
  setFontSize: (size: number) => void;
  setContrast: (contrast: 'normal' | 'high') => void;
  setReduceMotion: (reduce: boolean) => void;
}

const defaultAccessibility: AccessibilityState = {
  fontSize: 16,
  contrast: 'normal',
  reduceMotion: false,
  setFontSize: () => { },
  setContrast: () => { },
  setReduceMotion: () => { },
};

export const AccessibilityContext = React.createContext<AccessibilityState>(defaultAccessibility);

export const useAccessibility = (): AccessibilityState => {
  const context = React.useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

interface AccessibilityProviderProps {
  children: ReactNode;
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ children }) => {
  const [fontSize, setFontSize] = React.useState(16);
  const [contrast, setContrast] = React.useState<'normal' | 'high'>('normal');
  const [reduceMotion, setReduceMotion] = React.useState(false);

  // Apply accessibility preferences to the document
  React.useEffect(() => {
    document.documentElement.style.setProperty('--font-size', `${fontSize}px`);
    document.documentElement.setAttribute('data-contrast', contrast);
    document.documentElement.setAttribute('data-reduce-motion', reduceMotion.toString());
  }, [fontSize, contrast, reduceMotion]);

  const value = {
    fontSize,
    contrast,
    reduceMotion,
    setFontSize,
    setContrast,
    setReduceMotion,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export default {
  MainContent,
  DocumentTitle,
  useAccessibility,
  AccessibilityProvider,
  AccessibilityContext,
};
