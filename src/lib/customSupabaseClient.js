import { createClient } from '@supabase/supabase-js';

// Environment variables should be used in production
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://rorzzshpkqflhnoifqve.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvcnp6c2hwa3FmbGhub2lmcXZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDIzODAsImV4cCI6MjA2Njk3ODM4MH0.OANPsYIDPxYIIQ4-4AW_la1mxuu1GkmYdl4zW59oZ-U';

// Validate required environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase URL or Anon Key. Please check your environment variables.');
}

// Create Supabase client with custom options
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'X-Client-Info': 'fontenele-logistics-app/1.0.0'
    }
  }
});

// Global error handling is done through the error object returned by Supabase methods
// Example: const { data, error } = await supabase.from('table').select('*')
// if (error) { /* handle error */ }

// Test the connection on initialization
const testConnection = async () => {
  try {
    const { data, error } = await supabase
      .from('contracts')
      .select('*')
      .limit(1);
      
    if (error) {
      console.error('Supabase connection test failed:', error);
    } else {

    }
  } catch (err) {
    console.error('Error testing Supabase connection:', err);
  }
};

// Run the connection test
if (typeof window !== 'undefined') {
  testConnection();
}

export default supabase;