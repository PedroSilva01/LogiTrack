import { useState, useEffect } from 'react';
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    
    const listener = () => setMatches(media.matches);
    
    // Adiciona o listener para mudanças na mídia
    media.addListener(listener);
    
    // Limpa o listener quando o componente é desmontado
    return () => media.removeListener(listener);
  }, [matches, query]);

  return matches;
};
