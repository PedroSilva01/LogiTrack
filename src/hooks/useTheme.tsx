import { useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export const useTheme = () => {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark' | 'system'>('theme', 'system');
  const [highContrast, setHighContrast] = useLocalStorage<boolean>('highContrast', false);
  const isDark = theme === 'dark' || (theme === 'system' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches);

  // Aplica o tema ao documento
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(darkMode ? 'dark' : 'light');
    } else {
      root.classList.add(theme);
    }
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    root.setAttribute('data-theme', theme);
  }, [theme, highContrast]);

  // Alterna entre temas
  const toggleTheme = useCallback(() => {
    setTheme((prevTheme: 'light' | 'dark' | 'system') => {
      if (prevTheme === 'light') return 'dark';
      if (prevTheme === 'dark') return 'system';
      return 'light';
    });
  }, [setTheme]);

  // Alterna o modo de alto contraste
  const toggleHighContrast = useCallback(() => {
    setHighContrast((prev: boolean) => !prev);
  }, [setHighContrast]);

  return {
    theme,
    isDark,
    highContrast,
    toggleTheme,
    toggleHighContrast
  };
};
