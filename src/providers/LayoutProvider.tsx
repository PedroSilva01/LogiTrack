import React, { React, { useMemo } } from 'react';
;
import PropTypes from 'prop-types';
import { useLayout } from '@/hooks/useLayout';
import LayoutContext from '@/contexts/LayoutContext';
/**
 * Provedor de layout que fornece estado e funções relacionadas ao layout
 * @param {Object} props - Propriedades do componente
 * @param {React.ReactNode} props.children - Componentes filhos
 * @returns {JSX.Element} Componente de provedor de layout
 */
function LayoutProvider({ children }) {
  const layout = useLayout();

  // Memoriza o valor do contexto para evitar renderizações desnecessárias
  const contextValue = useMemo(() => ({
    ...layout,
  }), [layout]);

  return (
    <LayoutContext.Provider value={contextValue}>
      {children}
    </LayoutContext.Provider>
  );
}

LayoutProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default LayoutProvider;

