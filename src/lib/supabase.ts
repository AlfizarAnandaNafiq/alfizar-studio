import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '@/config/env';

const FALLBACK_URL = 'https://placeholder.supabase.co';
const FALLBACK_KEY = 'placeholder-anon-key';

// SECURITY: Frontend ONLY ever uses the public anon key.
// Never expose SUPABASE_SERVICE_ROLE_KEY in client-side code.
export const supabase = createClient(
  isSupabaseConfigured ? env.VITE_SUPABASE_URL! : FALLBACK_URL,
  isSupabaseConfigured ? env.VITE_SUPABASE_ANON_KEY! : FALLBACK_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export function assertSupabaseConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Konfigurasi Supabase belum diisi. Lengkapi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada file .env.'
    );
  }
}
