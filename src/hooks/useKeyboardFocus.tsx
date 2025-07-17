import React, { React, { useEffect } } from 'react';
;

/**
 * Hook para gerenciar o foco do teclado e melhorar a acessibilidade
 * @param {boolean} isActive - Se o hook deve estar ativo
 * @param {string} focusClass - Classe CSS a ser adicionada quando o usuário estiver navegando com o teclado
 */
export const useKeyboardFocus = (isActive = true, focusClass = 'keyboard-focus-visible') => {
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event) => {
      // Teclas que indicam navegação por teclado
      const isKeyboardEvent = [
        'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Space', ' '
      ].includes(event.key);

      if (isKeyboardEvent) {
        document.body.classList.add(focusClass);
      }
    };

    const handleMouseDown = () => {
      document.body.classList.remove(focusClass);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
      document.body.classList.remove(focusClass);
    };
  }, [isActive, focusClass]);

  return null;
};

export default useKeyboardFocus;
