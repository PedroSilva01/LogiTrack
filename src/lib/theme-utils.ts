import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark' | 'system';

export function applyTheme(theme: Theme) {
  const root = window.document.documentElement;
  
  if (theme === 'system') {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
    root.classList.remove('light', 'dark');
    root.classList.add(systemTheme);
    return systemTheme;
  }
  
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  return theme;
}

export function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  
  const savedTheme = localStorage.getItem('theme') as Theme | null;
  if (savedTheme) return savedTheme;
  
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export const themeVariants = {
  light: 'bg-white text-gray-900',
  dark: 'bg-gray-900 text-white',
} as const;

export type ThemeVariant = keyof typeof themeVariants;

export function getThemeVariant(theme: Theme): ThemeVariant {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return theme;
}

export function getThemeClass(theme: Theme, variant: ThemeVariant) {
  return cn(
    themeVariants[getThemeVariant(theme)],
    variant === 'light' ? 'from-white to-gray-50' : 'from-gray-900 to-gray-800',
    'transition-colors duration-200'
  );
}

export function getGradientClass(theme: Theme, direction: 't' | 'r' | 'b' | 'l' | 'tr' | 'tl' | 'br' | 'bl' = 'r') {
  const dir = {
    t: 'bg-gradient-to-t',
    r: 'bg-gradient-to-r',
    b: 'bg-gradient-to-b',
    l: 'bg-gradient-to-l',
    tr: 'bg-gradient-to-tr',
    tl: 'bg-gradient-to-tl',
    br: 'bg-gradient-to-br',
    bl: 'bg-gradient-to-bl',
  }[direction];
  
  const themeVariant = getThemeVariant(theme);
  const from = themeVariant === 'dark' ? 'from-gray-900' : 'from-white';
  const to = themeVariant === 'dark' ? 'to-gray-800' : 'to-gray-50';
  
  return cn(dir, from, to, 'transition-all duration-300');
}
