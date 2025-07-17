import React from 'react';
import type { ReactNode } from 'react';

interface LoadingBoundaryProps {
  children: ReactNode;
}

const LoadingBoundary = ({ children }: LoadingBoundaryProps) => {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground transition-colors duration-200">
          <div className="flex flex-col items-center space-y-4">
            <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
            <p className="text-lg font-medium text-muted-foreground">Carregando...</p>
          </div>
        </div>
      }
    >
      {children}
    </React.Suspense>
  );
};

export default LoadingBoundary;
