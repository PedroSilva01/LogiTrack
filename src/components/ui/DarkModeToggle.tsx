import { type ReactNode } from 'react';
// ... existing code ...
const toggleDarkMode = useCallback(() => {
  setDarkMode(prev => !prev);
  localStorage.setItem('darkMode', !darkMode);
}, [darkMode]); // Adicionado dependência
// ... existing code ...