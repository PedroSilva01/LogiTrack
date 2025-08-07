import { useState, useEffect } from 'react';

export const useLocalStorage = <T,>(key: string, initialValue: T) => {
  // Estado para armazenar o valor
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      // Tenta obter o item do localStorage pelo key
      const item = window.localStorage.getItem(key);
      // Retorna o item parseado ou o valor inicial
      return item ? JSON.parse(item) as T : initialValue;
    } catch (error) {
      // Em caso de erro, retorna o valor inicial
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Retorna um empacotador sobre setStoredValue que ...
  // ... persiste o novo valor no localStorage.
  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      // Permite que o valor seja uma função, para ter a mesma API que useState
      const valueToStore = typeof value === 'function' ? (value as (prev: T) => T)(storedValue) : value;
      
      // Salva no estado
      setStoredValue(valueToStore);

      // Salva no localStorage
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Atualiza o valor quando o localStorage for alterado em outra aba
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null && event.newValue !== JSON.stringify(storedValue)) {
        try {
          setStoredValue(JSON.parse(event.newValue) as T);
        } catch (error) {
          console.error(`Error parsing localStorage value for key "${key}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
};
