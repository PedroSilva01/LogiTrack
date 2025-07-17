import { React, useState, useMemo  } from 'react';
import PropTypes from 'prop-types';
/**
 * Componente de imagem otimizada com:
 * - Lazy loading nativo
 * - Placeholder durante o carregamento
 * - Suporte a WebP com fallback
 * - Efeito de transição suave
 */
const OptimizedImage = ({
  src,
  srcSet,
  alt,
  width,
  height,
  className = '',
  loading = 'lazy',
  decoding = 'async',
  ...props
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  // Gera um placeholder em base64 para evitar layout shift
  const placeholder = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width || 1;
    canvas.height = height || 1;
    return canvas.toDataURL();
  }, [width, height]);

  // Verifica se o navegador suporta WebP
  const supportsWebP = useMemo(() => {
    if (typeof window === 'undefined') return false;
    
    const elem = document.createElement('canvas');
    if (elem.getContext && elem.getContext('2d')) {
      return elem.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }
    return false;
  }, []);

  // Gera o srcSet otimizado para WebP quando suportado
  const optimizedSrcSet = useMemo(() => {
    if (!srcSet) return undefined;
    
    if (supportsWebP) {
      return srcSet.replace(/\.(jpg|jpeg|png)/g, '.webp');
    }
    
    return srcSet;
  }, [srcSet, supportsWebP]);

  // Gera o src otimizado para WebP quando suportado
  const optimizedSrc = useMemo(() => {
    if (!src) return '';
    
    if (supportsWebP && !src.endsWith('.svg')) {
      return src.replace(/\.(jpg|jpeg|png)/g, '.webp');
    }
    
    return src;
  }, [src, supportsWebP]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
  };

  return (
    <div 
      className={`relative overflow-hidden ${className}`}
      style={width || height ? { width, height } : undefined}
    >
      {/* Imagem principal */}
      <img
        src={hasError ? src : optimizedSrc}
        srcSet={hasError ? srcSet : optimizedSrcSet}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        onLoad={handleLoad}
        onError={handleError}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundColor: isLoaded ? 'transparent' : '#f3f4f6',
        }}
        {...props}
      />
      
      {/* Placeholder durante o carregamento */}
      {!isLoaded && !hasError && (
        <div 
          className="absolute inset-0 bg-gray-100 animate-pulse"
          aria-hidden="true"
        />
      )}
      
      {/* Fallback para erro de carregamento */}
      {hasError && (
        <div 
          className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400"
          aria-hidden="true"
        >
          <svg
            className="w-12 h-12"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
      )}
      
      {/* Pré-carrega a imagem em segundo plano */}
      {!isLoaded && !hasError && (
        <link 
          rel="preload" 
          as="image" 
          href={optimizedSrc} 
          imageSrcSet={optimizedSrcSet}
        />
      )}
    </div>
  );
};

OptimizedImage.propTypes = {
  src: PropTypes.string.isRequired,
  srcSet: PropTypes.string,
  alt: PropTypes.string.isRequired,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
  loading: PropTypes.oneOf(['lazy', 'eager']),
  decoding: PropTypes.oneOf(['async', 'sync', 'auto']),
};

export default React.memo(OptimizedImage);
