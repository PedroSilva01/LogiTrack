import * as React from 'react';

type Theme = 'light' | 'dark';

type UseThemeReturn = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  themes: Theme[];
  resolvedTheme: Theme;
  isDark: boolean;
  isSystem: boolean;
  toggleTheme: () => void;
};

const THEME_KEY = 'theme';

export function useTheme(): UseThemeReturn {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    // Get theme from localStorage or fallback to system preference
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem(THEME_KEY) as Theme | null;
      if (savedTheme) return savedTheme;
      
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    }
    return 'light';
  });

  const resolvedTheme = theme;
  const isDark = resolvedTheme === 'dark';
  const isSystem = false; // Not using system theme for now
  const themes: Theme[] = ['light', 'dark'];

  // Update localStorage and document class when theme changes
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_KEY, theme);
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  const setTheme = React.useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return {
    theme,
    setTheme,
    themes,
    resolvedTheme,
    isDark,
    isSystem,
    toggleTheme,
  };
}
