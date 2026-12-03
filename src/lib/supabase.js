// src/features/restaurant-system/lib/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 👇 Fallback to the global WebSocket if running in the browser
const ws = typeof window !== 'undefined' ? window.WebSocket : WebSocket;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    transport: ws, // Force the use of the native WebSocket
  },
});
