import { useContext, useEffect } from 'react';
import { AuthContext } from '@/contexts/authContext';

/**
 * Hook para debug do contexto de autenticação (apenas desenvolvimento)
 * @returns {import('@/contexts/authContext').AuthContextType} Contexto de autenticação
 */
const useDebugAuth = () => {
  const context = useContext(AuthContext);

  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('Auth Debug:', context);
    } else if (import.meta.env.PROD) {
      console.warn('useDebugAuth should only be used in development');
    }
  }, [context]);

  return context;
};

export default useDebugAuth;
