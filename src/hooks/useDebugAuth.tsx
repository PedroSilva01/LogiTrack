import React, { React, { useContext, useEffect } } from 'react';
;
import { AuthContext } from '../contexts/authContext.jsx';
/**
 * Hook para debug do contexto de autenticação (apenas desenvolvimento)
 * @returns {Object} Contexto de autenticação
 */
const useDebugAuth = () => {
  const context = useContext(AuthContext);
  
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Auth Debug:', context);
    } else if (process.env.NODE_ENV === 'production') {
      console.warn('useDebugAuth should only be used in development');
    }
  }, [context]);
  
  return context;
};

export default useDebugAuth;
