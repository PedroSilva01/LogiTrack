// authUtils.js - Shared utility functions for authentication

// Debug function for development
export const debug = (...args) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('[Auth]', ...args);
  }
};

// Helper function to validate session
export const validateSession = async (supabase, session) => {
  if (!session) return false;

  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return !!user;
  } catch (e) {
    debug('Session validation error:', e);
    return false;
  }
};

// Helper function to update auth state
export const createAuthStateUpdater = (setAuthState) =>
  (updates) => {
    setAuthState(prevState => ({
      ...prevState,
      ...updates,
      loading: updates.loading !== undefined ? updates.loading : prevState.loading,
      initialized: updates.initialized !== undefined ? updates.initialized : prevState.initialized
    }));
  };
