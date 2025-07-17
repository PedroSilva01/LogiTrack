import { useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '../lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { AuthContext } from './authContext'; // Updated import
import { debug } from './authUtils';
const SupabaseAuthProvider = ({ children }) => {
  const { toast } = useToast();
  const [authState, setAuthState] = useState({
    user: null,
    session: null,
    loading: true,
    initialized: false,
    error: null
  });

  // Initialize auth state immediately
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          setAuthState({
            loading: false,
            initialized: true,
            error: error
          });
          return;
        }

        setAuthState({
          user: session?.user ?? null,
          session,
          lading: false,
          initialized: true
        });

        // Set up auth state change listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setAuthState({
            user: session?.user ?? null,
            session,
            loading: false,
            initialized: true
          });
        });

        return () => subscription.unsubscribe();
      } catch (error) {
        console.error('Error initializing auth:', error);
        setAuthState({
          loading: false,
          initialized: true,
          error: error
        });
      }
    };

    initializeAuth();
  }, []);

  const { user, session, loading, initialized, error } = authState;

  // Debug state changes in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      debug('Auth state updated:', {
        user: user ? { id: user.id, email: user.email } : null,
        session: session ? { access_token: '***', expires_at: session.expires_at } : null,
        loading,
        initialized,
        error: error?.message
      });
    }
  }, [user, session, loading, initialized, error]);

  const updateAuthState = useCallback((updates) => {
    setAuthState(prev => {
      // Evita atualizações desnecessárias
      const hasChanges = Object.keys(updates).some(
        key => JSON.stringify(prev[key]) !== JSON.stringify(updates[key])
      );

      if (!hasChanges) return prev;

      const newState = {
        ...prev,
        ...updates,
        loading: updates.loading !== undefined ? updates.loading : prev.loading
      };

      debug('Auth state updated:', newState);
      return newState;
    });
  }, []);

  // Initialize auth state and handle subscription
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Get current session
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          setAuthState({
            loading: false,
            initialized: true,
            error: error
          });
          return;
        }

        // Set initial auth state
        setAuthState({
          user: session?.user ?? null,
          session,
          loading: false,
          initialized: true
        });

        // Set up auth state change listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setAuthState({
            user: session?.user ?? null,
            session,
            loading: false,
            initialized: true
          });
        });

        // Cleanup subscription on unmount
        return () => {
          if (subscription) {
            subscription.unsubscribe();
          }
        };
      } catch (error) {
        console.error('Error initializing auth:', error);
        setAuthState({
          loading: false,
          initialized: true,
          error: error
        });
      }
    };

    initializeAuth();
  }, []);

  // Efeito para inicialização única
  useEffect(() => {
    if (initialized) return;

    debug('SupabaseAuthProvider: Initializing...');
    let isMounted = true;
    let subscription;

    const initializeAuth = async () => {
      try {
        // 1. Primeiro, verifica a sessão atual
        const { data: { session: currentSession }, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) {
          debug('Auth error:', sessionError);
          throw sessionError;
        }

        // 2. Configura o listener de mudanças de autenticação apenas uma vez
        if (!subscription) {
          const { data } = supabase.auth.onAuthStateChange(
            async (event, session) => {
              if (!isMounted) return;

              debug('Auth state changed - Event:', event, 'Session:', session);

              // Atualiza o estado apenas se houver uma mudança real
              updateAuthState(prev => {
                if (JSON.stringify(prev.user) === JSON.stringify(session?.user ?? null) &&
                  JSON.stringify(prev.session) === JSON.stringify(session)) {
                  return prev;
                }
                return {
                  user: session?.user ?? null,
                  session: session,
                  loading: false,
                  initialized: true
                };
              });
            }
          );
          subscription = data.subscription;
        }

        // Atualiza o estado inicial com a sessão atual
        updateAuthState({
          user: currentSession?.user ?? null,
          session: currentSession,
          loading: false,
          initialized: true
        });

        // Se não houver sessão, redireciona para login
        // Removed the redirect effect that causes infinite redirects
        // if (!currentSession) {
        //   window.location.href = '/login';
        // }
      } catch (error) {
        debug('Auth initialization error:', error);
        updateAuthState({
          loading: false,
          initialized: true,
          error: error
        });
      } finally {
        // Garante que o estado seja atualizado mesmo com erros
        if (isMounted) {
          updateAuthState({ loading: false, initialized: true });
        }
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [initialized, updateAuthState]); // Adicionado updateAuthState como dependência

  const signUp = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign up Failed",
        description: error.message || "Something went wrong",
      });
    }

    return { error };
  }, [toast]);

  const signIn = useCallback(async (email, password) => {
    // Prevent multiple simultaneous login attempts
    if (loading) {
      debug('Login attempt ignored - operation already in progress');
      return {
        error: new Error('Já existe uma tentativa de login em andamento')
      };
    }

    debug('Attempting to sign in with:', { email });

    try {
      updateAuthState(prev => ({
        ...prev,
        loading: true,
        error: null
      }));

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        debug('Login error:', error);
        const errorMessage = getErrorMessage(error);

        updateAuthState(prev => ({
          ...prev,
          error: new Error(errorMessage)
        }));

        toast({
          variant: "destructive",
          title: "Falha no login",
          description: errorMessage,
        });

        return { error: new Error(errorMessage) };
      }

      debug('Login successful:', {
        user: data.user ? { id: data.user.id, email: data.user.email } : null,
        session: data.session ? { expires_at: data.session.expires_at } : null
      });

      // Small delay to ensure state is properly updated
      await new Promise(resolve => setTimeout(resolve, 100));

      return { error: null, data };

    } catch (err) {
      console.error('Unexpected error during login:', err);
      const errorMessage = 'Ocorreu um erro inesperado ao tentar fazer login.';

      updateAuthState(prev => ({
        ...prev,
        error: new Error(errorMessage),
        loading: false
      }));

      toast({
        variant: "destructive",
        title: "Erro inesperado",
        description: errorMessage,
      });

      return { error: new Error(errorMessage) };
    }
  }, [loading, toast, updateAuthState]);

  // Helper function to get user-friendly error messages
  const getErrorMessage = (error) => {
    if (!error) return 'Ocorreu um erro desconhecido.';

    // Handle common Supabase auth errors
    if (error.message.includes('Invalid login credentials')) {
      return 'E-mail ou senha inválidos. Por favor, verifique suas credenciais.';
    }

    if (error.message.includes('Email not confirmed')) {
      return 'Seu e-mail ainda não foi confirmado. Por favor, verifique sua caixa de entrada.';
    }

    if (error.message.includes('Too many requests')) {
      return 'Muitas tentativas de login. Por favor, tente novamente mais tarde.';
    }

    return error.message || 'Ocorreu um erro ao tentar fazer login. Por favor, tente novamente.';
  };

  const signOut = useCallback(async () => {
    try {
      updateAuthState(prev => ({ ...prev, loading: true, error: null }));
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      return { error: null };
    } catch (error) {
      console.error('Sign out error:', error);

      updateAuthState(prev => ({
        ...prev,
        error: error,
        loading: false
      }));

      toast({
        variant: "destructive",
        title: "Erro ao sair",
        description: error.message || "Ocorreu um erro ao tentar sair.",
      });

      return { error };
    } finally {
      updateAuthState(prev => ({ ...prev, loading: false }));
    }
  }, [toast, updateAuthState]);

  // The context value that will be supplied to any descendants of this component
  const contextValue = useMemo(() => ({
    user,
    session,
    loading,
    error: authState.error,
    initialized,
    signIn,
    signOut,
    signUp,
    resetPassword: () => { },
    updatePassword: () => { },
    isAuthenticated: !!user,
    updateAuthState
  }), [user, session, loading, initialized, authState.error, signIn, signOut, signUp, updateAuthState]);

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

// Exportar apenas o provedor
export { SupabaseAuthProvider };
export default SupabaseAuthProvider;
