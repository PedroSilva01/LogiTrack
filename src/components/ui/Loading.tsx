import { type ReactNode } from 'react';
import PropTypes from 'prop-types';
import { cn } from '@/lib/utils';
/**
 * Componente de loading animado
 * Pode ser usado como fallback para Suspense ou para indicar carregamento
 */
const Loading = ({ 
  size = 'md', 
  className = '',
  fullScreen = false,
  text = 'Carregando...',
  showText = true
}) => {
  const sizeClasses = {
    xs: 'h-4 w-4',
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  };

  const spinner = (
    <div 
      className={cn(
        'animate-spin rounded-full border-2 border-current border-t-transparent',
        sizeClasses[size] || sizeClasses.md,
        className
      )}
      role="status"
      aria-label="Carregando"
    >
      <span className="sr-only">{text}</span>
    </div>
  );

  if (!showText) {
    return spinner;
  }

  return (
    <div className={cn(
      'flex flex-col items-center justify-center space-y-4',
      fullScreen && 'fixed inset-0 bg-background/80 backdrop-blur-sm z-50',
      className
    )}>
      {spinner}
      {showText && (
        <span className="text-sm font-medium text-muted-foreground">
          {text}
        </span>
      )}
    </div>
  );
};

Loading.propTypes = {
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  className: PropTypes.string,
  fullScreen: PropTypes.bool,
  text: PropTypes.string,
  showText: PropTypes.bool,
};

export default React.memo(Loading);
