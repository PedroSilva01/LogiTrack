import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Helper function to handle errors
export function handleSupabaseError(error: any) {
  console.error('Supabase error:', error);
  throw new Error(error.message || 'An error occurred with the database');
}

// Auth helper functions
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) handleSupabaseError(error);
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) handleSupabaseError(error);
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) handleSupabaseError(error);
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) handleSupabaseError(error);
}

// Storage helper functions
export async function uploadFile(
  bucket: string,
  path: string,
  file: File,
  options = {}
) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: true,
      ...options,
    });
  if (error) handleSupabaseError(error);
  return data;
}

export function getPublicUrl(bucket: string, path: string) {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

// Database helper functions
export async function fetchAll<T>(table: string, select = '*') {
  const { data, error } = await supabase.from(table).select(select);
  if (error) handleSupabaseError(error);
  return data as T[];
}

export async function fetchById<T>(table: string, id: string, select = '*') {
  const { data, error } = await supabase
    .from(table)
    .select(select)
    .eq('id', id)
    .single();
  if (error) handleSupabaseError(error);
  return data as T;
}

export async function insertData<T>(table: string, values: Partial<T>) {
  const { data, error } = await supabase.from(table).insert(values).select();
  if (error) handleSupabaseError(error);
  return data as T[];
}

export async function updateData<T>(
  table: string,
  id: string,
  values: Partial<T>
) {
  const { data, error } = await supabase
    .from(table)
    .update(values)
    .eq('id', id)
    .select();
  if (error) handleSupabaseError(error);
  return data as T[];
}

export async function deleteData(table: string, id: string) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) handleSupabaseError(error);
}

// Realtime subscriptions
export function subscribeToChanges(
  table: string,
  event: 'INSERT' | 'UPDATE' | 'DELETE' | '*',
  callback: (payload: any) => void
) {
  const subscription = supabase
    .channel('table-db-changes')
    .on(
      'postgres_changes',
      {
        event: event === '*' ? '*' : event.toLowerCase() as any,
        schema: 'public',
        table,
      },
      (payload) => {
        callback(payload);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
}
