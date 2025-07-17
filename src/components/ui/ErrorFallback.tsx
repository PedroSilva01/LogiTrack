import { type ReactNode } from 'react';
import PropTypes from 'prop-types';
/**
 * ErrorFallback component to display when an error occurs in the application
 * @param {Object} props - Component props
 * @param {Error} props.error - The error that was caught
 * @param {Function} props.resetErrorBoundary - Function to reset the error boundary
 * @returns {JSX.Element} The error fallback UI
 */
const ErrorFallback = ({ error, resetErrorBoundary }) => {
  // Check if the error is related to Tailwind CSS
  const isTailwindError = error && error.message && 
    (error.message.includes('Tailwind') || 
     error.message.includes('tailwind') ||
     error.message.includes('className') ||
     error.message.includes('undefined is not a function'));

  // Define error messages based on the error type
  const errorMessages = {
    title: 'Ocorreu um erro inesperado',
    description: 'Não foi possível carregar a aplicação corretamente.',
    action: 'Recarregar a página',
  };

  if (isTailwindError) {
    errorMessages.title = 'Erro ao carregar os estilos';
    errorMessages.description = 'Parece que houve um problema ao carregar os estilos do site. Isso pode ser causado por um problema de rede ou de cache.';
    errorMessages.action = 'Tentar novamente';
  }

  const handleReload = () => {
    if (typeof resetErrorBoundary === 'function') {
      resetErrorBoundary();
    } else {
      window.location.reload();
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900"
      role="alert"
    >
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="p-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/30">
              <svg 
                className="h-8 w-8 text-red-600 dark:text-red-400" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
                aria-hidden="true"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                />
              </svg>
            </div>
            
            <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
              {errorMessages.title}
            </h2>
            
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              {errorMessages.description}
            </p>
            
            <div className="mt-6">
              <button
                onClick={handleReload}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                {errorMessages.action}
              </button>
            </div>
          </div>
          
          {process.env.NODE_ENV === 'development' && error && (
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300">
                  <span>Detalhes do erro (Apenas desenvolvimento)</span>
                  <svg 
                    className="ml-2 h-5 w-5 text-gray-400 group-open:rotate-180 transition-transform" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M19 9l-7 7-7-7" 
                    />
                  </svg>
                </summary>
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-md overflow-auto">
                  <pre className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">
                    {error.stack || error.message || JSON.stringify(error, null, 2)}
                  </pre>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

ErrorFallback.propTypes = {
  error: PropTypes.instanceOf(Error),
  errorInfo: PropTypes.shape({
    componentStack: PropTypes.string
  }),
  resetErrorBoundary: PropTypes.func,
};

export default ErrorFallback;
