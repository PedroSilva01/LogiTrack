import * as React from 'react';
import { Theme } from '@radix-ui/themes';
import { useTheme } from '@/hooks/use-theme';
interface RadixThemeProviderProps {
  children: React.ReactNode;
}

export function RadixThemeProvider({ children }: RadixThemeProviderProps) {
  const { theme } = useTheme();
  
  return (
    <Theme appearance={theme === 'dark' ? 'dark' : 'light'}>
      {children}
    </Theme>
  );
}
