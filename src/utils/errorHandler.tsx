import { type ReactNode } from 'react';
/**
 * Handles API errors consistently across the application
 * @param {Error} error - The error object
 * @param {string} context - The context where the error occurred (e.g., 'fetching user data')
 * @param {Function} [notify] - Optional notification function to show error to the user
 * @returns {Object} - An object containing error details
 */
export const handleApiError = (error, context = '', notify) => {
  console.error(`API Error in ${context}:`, error);
  
  // Default error message
  let errorMessage = 'Ocorreu um erro inesperado. Por favor, tente novamente.';
  let statusCode = null;
  
  // Handle different types of errors
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    statusCode = error.response.status;
    
    if (statusCode === 401) {
      errorMessage = 'Sessão expirada. Por favor, faça login novamente.';
      // Optionally redirect to login
      // navigate('/login');
    } else if (statusCode === 403) {
      errorMessage = 'Você não tem permissão para acessar este recurso.';
    } else if (statusCode === 404) {
      errorMessage = 'Recurso não encontrado.';
    } else if (statusCode >= 500) {
      errorMessage = 'Erro no servidor. Por favor, tente novamente mais tarde.';
    }
    
    // Try to get error message from response data
    if (error.response.data) {
      const { data } = error.response;
      if (typeof data === 'string') {
        errorMessage = data;
      } else if (data.message) {
        errorMessage = data.message;
      } else if (data.error) {
        errorMessage = data.error;
      }
    }
  } else if (error.request) {
    // The request was made but no response was received
    errorMessage = 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.';
  } else if (error.message) {
    // Something happened in setting up the request that triggered an Error
    errorMessage = error.message;
  }
  
  // Show notification to user if notify function is provided
  if (notify && typeof notify === 'function') {
    notify({
      variant: 'destructive',
      title: 'Erro',
      description: errorMessage,
    });
  }
  
  return {
    success: false,
    error: errorMessage,
    status: statusCode,
    originalError: error,
  };
};

/**
 * Handles UI errors (e.g., form validation)
 * @param {Error} error - The error object
 * @param {string} context - The context where the error occurred
 * @returns {string} - User-friendly error message
 */
export const handleUiError = (error, context = '') => {
  console.error(`UI Error in ${context}:`, error);
  
  if (error.message) {
    return error.message;
  }
  
  return 'Ocorreu um erro inesperado. Por favor, tente novamente.';
};

// Global error handler for uncaught exceptions
if (typeof window !== 'undefined') {
  window.onerror = function(message, source, lineno, colno, error) {
    console.error('Uncaught error:', { message, source, lineno, colno, error });
    // You can add error reporting here (e.g., Sentry, LogRocket)
    return false; // Let the default handler run as well
  };
}

// Adicionar logging
console.error(`Auth error: ${error.message}`, {
  user: user.email,
  timestamp: new Date().toISOString()
});
