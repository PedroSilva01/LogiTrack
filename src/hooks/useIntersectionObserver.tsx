import React, { React, { useEffect, useRef, useState } } from 'react';
;

/**
 * Hook personalizado para observar a interseção de elementos com a viewport
 * Útil para carregamento preguiçoso de imagens, componentes e outros recursos
 * 
 * @param {Object} options - Opções do IntersectionObserver
 * @param {HTMLElement} options.root - Elemento raiz para observação
 * @param {string} options.rootMargin - Margem ao redor do root
 * @param {number|number[]} options.threshold - Limiar de visibilidade (0-1)
 * @param {boolean} options.triggerOnce - Se deve parar de observar após a primeira interseção
 * @returns {[React.RefObject, boolean]} - Tupla com a ref e o estado de visibilidade
 */
const useIntersectionObserver = ({
  root = null,
  rootMargin = '0px',
  threshold = 0.1,
  triggerOnce = true,
} = {}) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const elementRef = useRef(null);
  const observerRef = useRef(null);

  useEffect(() => {
    // Verifica se o IntersectionObserver está disponível
    if (typeof IntersectionObserver === 'undefined') {
      // Fallback para navegadores sem suporte
      setIsIntersecting(true);
      return () => {};
    }

    // Cria o observador
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Atualiza o estado quando a interseção mudar
        setIsIntersecting(entry.isIntersecting);

        // Para de observar se necessário
        if (entry.isIntersecting && triggerOnce) {
          if (elementRef.current && observerRef.current) {
            observerRef.current.unobserve(elementRef.current);
          }
        }
      },
      {
        root,
        rootMargin,
        threshold: Array.isArray(threshold) ? threshold : [threshold],
      }
    );

    observerRef.current = observer;
    const currentElement = elementRef.current;

    // Inicia a observação
    if (currentElement) {
      observer.observe(currentElement);
    }

    // Limpeza ao desmontar
    return () => {
      if (currentElement && observerRef.current) {
        observerRef.current.unobserve(currentElement);
      }
    };
  }, [root, rootMargin, threshold, triggerOnce]);

  return [elementRef, isIntersecting];
};

export default useIntersectionObserver;
