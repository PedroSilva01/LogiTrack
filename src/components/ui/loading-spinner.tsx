import * as React from 'react';
import { cn } from '@/lib/utils';
interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  label?: string;
}

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-12 w-12',
};

export function LoadingSpinner({
  className,
  size = 'md',
  label = 'Carregando...',
  ...props
}: LoadingSpinnerProps) {
  return (
    <div 
      className={cn('flex items-center gap-2', className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      <div 
        className={cn(
          'animate-spin rounded-full border-2 border-current border-t-transparent',
          sizeMap[size]
        )}
        aria-hidden="true"
      >
        <span className="sr-only">{label}</span>
      </div>
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
