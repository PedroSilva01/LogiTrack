import { createClient } from '@supabase/supabase-js';
let supabaseInstance;

const getSupabaseClient = () => {
  if (!supabaseInstance) {
    supabaseInstance = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
      {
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
      }
    );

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
      } catch (error) {
        console.error('Error testing Supabase connection:', error.message);
      }
    };

    if (typeof window !== 'undefined') {
      testConnection();
    }
  }

  return supabaseInstance;
};

// Export a single instance of the Supabase client
export const supabase = getSupabaseClient();