import { type ReactNode } from 'react';
import LoadingSpinner from './ui/LoadingSpinner';
const LoadingPage = ({ message = 'Carregando...', fullHeight = true }) => {
  return (
    <div 
      className={`flex flex-col items-center justify-center ${
        fullHeight ? 'min-h-screen' : 'py-16'
      } bg-background`}
    >
      <LoadingSpinner size="lg" label={message} />
      <p className="mt-4 text-muted-foreground">
        {message}
      </p>
    </div>
  );
};

export default LoadingPage;
