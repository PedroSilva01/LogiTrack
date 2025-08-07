import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as React from 'react';
import { createContext, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

// Type definitions
type User = {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    avatar_url?: string;
    [key: string]: any;
  };
  app_metadata: {
    provider?: string;
    [key: string]: any;
  };
  created_at: string;
  updated_at: string;
  aud?: string;
  confirmed_at?: string;
  last_sign_in_at?: string;
  role?: string;
  phone?: string;
  email_confirmed_at?: string;
  phone_confirmed_at?: string;
};

type SignUpData = {
  fullName?: string;
  [key: string]: any;
};

export type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string, userData?: SignUpData) => Promise<any>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateProfile: (updates: Partial<User['user_metadata']>) => Promise<any>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<void>;
};

// Create the auth context with a default value
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create a default auth context value for initialization
const defaultAuthContext: AuthContextType = {
  user: null,
  isLoading: true,
  isAuthenticated: false,
  signIn: async () => ({} as any),
  signUp: async () => ({} as any),
  signOut: async () => {},
  resetPassword: async () => {},
  updatePassword: async () => {},
  updateProfile: async () => ({} as any),
  signInWithOAuth: async () => {}
};

// Initialize the auth context with the default value
export const AuthContextProvider = AuthContext.Provider;

/**
 * Custom hook for handling authentication logic
 * @returns AuthContextType - The authentication context with user data and methods
 */
export function useAuth(): AuthContextType {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: user, isLoading } = useQuery<User | null, Error>({
    queryKey: ['user'],
    queryFn: async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        return session?.user as User ?? null;
      } catch (error) {
        console.error('Error fetching user session:', error);
        return null;
      }
    },
    staleTime: 1000 * 60 * 5,
  });

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }, []);

  const signUp = useCallback(async (email: string, password: string, userData?: SignUpData) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: userData?.fullName,
          ...userData,
        },
      },
    });
    if (error) throw error;
    return data;
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    queryClient.clear();
  }, [queryClient]);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User['user_metadata']>) => {
    const { data, error } = await supabase.auth.updateUser({
      data: updates,
    });
    if (error) throw error;
    return data;
  }, []);

  const signInWithOAuth = useCallback(async (provider: 'google' | 'github'): Promise<void> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, _session) => {
        if (event === 'SIGNED_IN') {
          await queryClient.invalidateQueries({ queryKey: ['user'] });
          toast({
            title: 'Successfully signed in!',
            description: 'Welcome back!',
          });
        } else if (event === 'SIGNED_OUT') {
          queryClient.setQueryData(['user'], null);
        }
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [navigate, queryClient, toast]);

  return {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    signInWithOAuth,
  };
}

/**
 * Provider component that wraps your app and makes auth available to any child component
 */
// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuth();
  return React.createElement(AuthContextProvider, { value: auth }, children);
};

/**
 * Hook to access the authentication context
 * @returns The authentication context
 * @throws {Error} If used outside of an AuthProvider
 */
// Custom hook to use the auth context
export const useAuthContext = (): AuthContextType => {
  const context = React.useContext(AuthContext);
  
  if (context === undefined) {
    return defaultAuthContext;
  }
  
  return context;
};

export default useAuthContext;
