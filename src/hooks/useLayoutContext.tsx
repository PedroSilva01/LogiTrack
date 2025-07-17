import React, { React, { useContext } } from 'react';
;
import LayoutContext from '@/contexts/LayoutContext';
/**
 * Hook personalizado para acessar o contexto de layout
 * @returns {Object} Contexto de layout
 * @throws {Error} Se usado fora de um LayoutProvider
 */
export function useLayoutContext() {
  const context = useContext(LayoutContext);
  
  if (!context) {
    throw new Error('useLayoutContext deve ser usado dentro de um LayoutProvider');
  }
  
  return context;
}

export default useLayoutContext;
