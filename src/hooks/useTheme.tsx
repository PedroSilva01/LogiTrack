import React, { React, { useCallback, useEffect, useMemo } } from 'react';
;
import { useLocalStorage } from './useLocalStorage';
export const useTheme = () => {
  const [theme, setTheme] = useLocalStorage('theme', 'system');
  const [highContrast, setHighContrast] = useLocalStorage('highContrast', false);
  const isDark = theme === 'dark' || (theme === 'system' && 
    window.matchMedia('(prefers-color-scheme: dark)').matches);

  // Aplica o tema ao documento
  useEffect(() => {
    const root = window.document.documentElement;
    
    // Remove classes de tema existentes
    root.classList.remove('light', 'dark');
    
    // Adiciona a classe do tema atual
    if (theme === 'system') {
      const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(darkMode ? 'dark' : 'light');
    } else {
      root.classList.add(theme);
    }
    
    // Aplica o modo de alto contraste se ativado
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contract');
    }
    
    // Atualiza o atributo data-theme para referência em CSS
    root.setAttribute('data-theme', theme);
    
  }, [theme, highContrast]);

  // Alterna entre temas
  const toggleTheme = useCallback(() => {
    setTheme(prevTheme => {
      if (prevTheme === 'light') return 'dark';
      if (prevTheme === 'dark') return 'system';
      return 'light';
    });
  }, [setTheme]);

  // Alterna o modo de alto contraste
  const toggleHighContrast = useCallback(() => {
    setHighContrast(prev => !prev);
  }, [setHighContrast]);

  // Retorna o valor do tema e as funções para manipulá-lo
  return useMemo(() => ({
    theme,
    isDark,
    highContrast,
    toggleTheme,
    toggleHighContrast,
    setTheme,
  }), [theme, isDark, highContrast, toggleTheme, toggleHighContrast, setTheme]);
};
