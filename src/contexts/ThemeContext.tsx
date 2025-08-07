import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';

// Define ThemeContext type
interface ThemeContextType {
  theme: string;
  resolvedTheme: string;
  setTheme: (theme: string) => void;
  toggleTheme: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Helper function to safely access localStorage
const safeLocalStorage = {
  getItem: (key) => {
    try {
      return typeof window !== 'undefined' ? localStorage.getItem(key) : null;
    } catch (error) {
      console.warn('Failed to read from localStorage:', error);
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch (error) {
      console.warn('Failed to write to localStorage:', error);
    }
  },
  removeItem: (key) => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.warn('Failed to remove from localStorage:', error);
    }
  }
};

/**
 * ThemeProvider component that manages the application's theme state and persistence.
 * Optimized to prevent unnecessary re-renders.
 */
export type { ThemeContextType };

export function ThemeProvider({
  children,
  defaultTheme = 'light',
  storageKey = 'vite-ui-theme',
}) {
  // Use a ref to track the current theme to avoid re-renders
  const themeRef = useRef(null);
  const [theme, setThemeState] = useState(() => {
    // On the server, use the default theme
    if (typeof window === 'undefined') {
      return defaultTheme;
    }

    // Get theme from localStorage or use default
    const storedTheme = safeLocalStorage.getItem(storageKey);
    if (storedTheme && ['light', 'dark', 'system'].includes(storedTheme)) {
      return storedTheme;
    }

    return defaultTheme;
  });

  // Track if we're mounted to prevent flash of incorrect theme
  const [mounted, setMounted] = useState(false);
  const initialRender = useRef(true);

  // Determine the resolved theme (accounting for system preference)
  const resolvedTheme = useMemo(() => {
    if (theme === 'system') {
      if (typeof window === 'undefined') return 'light';
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  }, [theme]);

  // Apply theme class and store preference
  const applyTheme = useCallback((newTheme) => {
    if (typeof window === 'undefined' || themeRef.current === newTheme) return;

    themeRef.current = newTheme;
    const root = window.document.documentElement;
    const isDark = newTheme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : newTheme === 'dark';

    // Update DOM in a single operation to reduce reflows
    const themeClass = isDark ? 'dark' : 'light';

    // Batch DOM updates
    const updateDom = () => {
      root.classList.remove('light', 'dark');
      root.classList.add(themeClass);
      root.setAttribute('data-theme', themeClass);

      // Update meta theme-color for mobile browsers
      let metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (!metaThemeColor) {
        metaThemeColor = document.createElement('meta');
        metaThemeColor.name = 'theme-color';
        document.head.appendChild(metaThemeColor);
      }

      metaThemeColor.setAttribute('content', isDark ? '#0f172a' : '#ffffff');

      // Add transition for smooth theme switching
      root.style.transition = 'background-color 0.3s, color 0.3s';

      // Remove transition after it's done to prevent performance issues
      const onTransitionEnd = () => {
        root.style.transition = '';
        root.removeEventListener('transitionend', onTransitionEnd);
      };

      root.addEventListener('transitionend', onTransitionEnd, { once: true });
    };

    // Use requestAnimationFrame for better performance
    if (window.requestAnimationFrame) {
      requestAnimationFrame(updateDom);
    } else {
      updateDom();
    }
  }, []);

  // Handle system theme changes
  useEffect(() => {
    if (typeof window === 'undefined' || theme !== 'system') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    let isMounted = true;

    const handleChange = () => {
      if (isMounted) {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleChange);

    // Initial check
    handleChange();

    // Cleanup function
    return () => {
      isMounted = false;
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [theme, applyTheme]);

  // Apply theme on mount and when theme changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let isMounted = true;

    const updateTheme = () => {
      if (isMounted && themeRef.current !== theme) {
        applyTheme(theme);
        safeLocalStorage.setItem(storageKey, theme);
      }

      // Mark as mounted after first render
      if (isMounted && !mounted) {
        setMounted(true);
      }
    };

    updateTheme();

    return () => {
      isMounted = false;
    };
  }, [theme, mounted, storageKey, applyTheme]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    theme,
    resolvedTheme,
    setTheme: (newTheme) => {
      if (['light', 'dark', 'system'].includes(newTheme)) {
        setThemeState(newTheme);
      }
    },
    toggleTheme: () => {
      setThemeState(prev => {
        if (prev === 'light') return 'dark';
        if (prev === 'dark') return 'system';
        return 'light';
      });
    },
    isDark: resolvedTheme === 'dark',
  }), [theme, resolvedTheme]);

  // Don't render anything until we've determined the theme
  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Custom hook to access theme context
 * @returns {Object} Theme context with theme, resolvedTheme, setTheme, toggleTheme, and isDark
 * @throws {Error} If used outside of ThemeProvider
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Higher-order component to provide theme context
 * @param {React.ComponentType} Component - Component to wrap with theme context
 * @returns {React.ComponentType} Wrapped component with theme context
 */
export function withTheme(Component) {
  const displayName = Component.displayName || Component.name || 'Component';

  const ThemedComponent = (props) => {
    const theme = useTheme();
    return <Component theme={theme} {...props} />;
  };

  ThemedComponent.displayName = `withTheme(${displayName})`;
  return ThemedComponent;
}

export default ThemeContext;
