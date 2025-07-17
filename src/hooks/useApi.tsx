import React, { React, { useState, useCallback } } from 'react';
;
import { handleApiError } from '@/utils/errorHandler';
/**
 * Custom hook for handling API calls with loading and error states
 * @param {Function} apiCall - The API function to call
 * @param {Object} options - Options for the hook
 * @param {boolean} options.initialLoading - Initial loading state (default: false)
 * @param {Function} options.onSuccess - Callback function to be called on success
 * @param {Function} options.onError - Callback function to be called on error
 * @returns {Object} - An object containing the execute function, loading state, error state, and data
 */
const useApi = (apiCall, options = {}) => {
  const {
    initialLoading = false,
    onSuccess,
    onError,
  } = options;

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(initialLoading);

  /**
   * Execute the API call with the provided arguments
   * @param  {...any} args - Arguments to pass to the API function
   * @returns {Promise<*>} - The result of the API call
   */
  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiCall(...args);
      setData(result);
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (err) {
      const apiError = handleApiError(err, 'API call failed');
      setError(apiError);
      
      if (onError) {
        onError(apiError);
      }
      
      throw apiError;
    } finally {
      setLoading(false);
    }
  }, [apiCall, onSuccess, onError]);

  return {
    execute,
    data,
    error,
    loading,
    // Helper methods for conditional rendering
    isIdle: !loading && !error && !data,
    isSuccess: !loading && !error && data,
    isError: !!error,
    // Reset state
    reset: () => {
      setData(null);
      setError(null);
      setLoading(initialLoading);
    },
  };
};

export default useApi;
