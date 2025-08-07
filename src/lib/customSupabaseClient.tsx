import { createClient } from '@supabase/supabase-js';

let supabaseInstance: ReturnType<typeof createClient>;

const getSupabaseClient = () => {
  if (!supabaseInstance) {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase environment variables');
    }

    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        }
      },
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });

    // Test the connection on initialization
    const testConnection = async () => {
      try {
        const { data: { session }, error } = await supabaseInstance.auth.getSession();

        if (error) {
          console.error('Supabase connection test failed:', error.message);
        } else {
          console.log('Supabase connection successful');
          if (session) {
            console.log('Active session found for user:', session.user.email);
          } else {
            console.log('No active session found');
          }
        }
      } catch (error: any) {
        console.error('Error testing Supabase connection:', error.message);
      }
    };

    if (typeof window !== 'undefined') {
      testConnection();
    }
  }

  return supabaseInstance;
};

// Get the singleton instance
const supabase = getSupabaseClient();

// Helper function to handle errors
function handleSupabaseError(error: any) {
  console.error('Supabase error:', error);
  throw new Error(error.message || 'An error occurred with the database');
}

// Auth helper functions
async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) handleSupabaseError(error);
  return data;
}

async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) handleSupabaseError(error);
  return data;
}

async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) handleSupabaseError(error);
}

async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) handleSupabaseError(error);
}

// Storage helper functions
async function uploadFile(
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

function getPublicUrl(bucket: string, path: string) {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

// Database helper functions
async function fetchAll<T>(table: string, select = '*') {
  const { data, error } = await supabase.from(table).select(select);
  if (error) handleSupabaseError(error);
  return data as T[];
}

async function fetchById<T>(table: string, id: string, select = '*') {
  const { data, error } = await supabase
    .from(table)
    .select(select)
    .eq('id', id)
    .single();
  if (error) handleSupabaseError(error);
  return data as T;
}

async function insertData<T>(table: string, values: Partial<T>) {
  const { data, error } = await supabase.from(table).insert(values).select();
  if (error) handleSupabaseError(error);
  return data as T[];
}

async function updateData<T>(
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

async function deleteData(table: string, id: string) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) handleSupabaseError(error);
}

// Realtime subscriptions
function subscribeToChanges(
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

// Export everything
export {
  supabase,
  getSupabaseClient,
  handleSupabaseError,
  signInWithEmail,
  signUpWithEmail,
  signOut,
  resetPassword,
  uploadFile,
  getPublicUrl,
  fetchAll,
  fetchById,
  insertData,
  updateData,
  deleteData,
  subscribeToChanges,
};

export default supabase;