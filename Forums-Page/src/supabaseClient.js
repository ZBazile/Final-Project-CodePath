
import { createClient } from '@supabase/supabase-js';

//  loaded from .env file 

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Basic check to ensure environment variables are loaded
if (!supabaseUrl || !supabaseKey) {
  console.error("Supabase URL or Key is missing. Please check your .env file in the project root.");
  
}

// Initialize the Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey);

console.log("Supabase client initialized successfully.");