import { React, Suspense, useState, useEffect  } from 'react';
www;
import PropTypes from 'prop-types';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';
/**
 * Componente para carregar componentes de forma preguiçosa quando estiverem visíveis na viewport
 * 
 * @param {Object} props - Propriedades do componente
 * @param {React.ComponentType} props.component - O componente a ser carregado de forma preguiçosa
 * @param {React.ReactNode} props.fallback - Elemento de fallback a ser exibido durante o carregamento
 * @param {Object} props.observerOptions - Opções adicionais para o IntersectionObserver
 * @param {React.ComponentProps} props.componentProps - Props a serem passadas para o componente carregado
 * @returns {JSX.Element} - O componente carregado de forma preguiçosa
 */
const LazyLoad = ({
  component: Component,
  fallback = null,
  observerOptions = {},
  ...componentProps
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [ref, isIntersecting] = useIntersectionObserver({
    threshold: 0.1,
    triggerOnce: true,
    ...observerOptions,
  });

  // Usa um efeito para atrasar um pouco o carregamento após a interseção
  // para melhorar a experiência do usuário
  useEffect(() => {
    if (isIntersecting) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [isIntersecting]);

  // Se o componente já estiver visível, renderiza-o
  if (isVisible) {
    return (
      <Suspense fallback={fallback}>
        <Component {...componentProps} />
      </Suspense>
    );
  }

  // Renderiza um placeholder para ser observado
  return (
    <div ref={ref} style={{ minHeight: '1px', minWidth: '1px' }}>
      {fallback}
    </div>
  );
};

LazyLoad.propTypes = {
  component: PropTypes.elementType.isRequired,
  fallback: PropTypes.node,
  observerOptions: PropTypes.object,
  componentProps: PropTypes.object,
};

export default LazyLoad;
