import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url().optional().or(z.literal('')),
  VITE_SUPABASE_ANON_KEY: z.string().min(1).optional().or(z.literal('')),
  VITE_APP_NAME: z.string().default('Alfizar Studio'),
  VITE_APP_URL: z.string().default('http://localhost:5173'),
  VITE_WHATSAPP_NUMBER: z.string().default('62895616074556'),
  VITE_STUDIO_EMAIL: z.string().email().default('hello@alfizarstudio.com'),
});

const parsed = envSchema.safeParse({
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || 'Alfizar Studio',
  VITE_APP_URL: import.meta.env.VITE_APP_URL || window.location.origin,
  VITE_WHATSAPP_NUMBER: import.meta.env.VITE_WHATSAPP_NUMBER || '62895616074556',
  VITE_STUDIO_EMAIL: import.meta.env.VITE_STUDIO_EMAIL || 'hello@alfizarstudio.com',
});

export const env = parsed.success
  ? parsed.data
  : {
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
      VITE_APP_NAME: 'Alfizar Studio',
      VITE_APP_URL: 'http://localhost:5173',
      VITE_WHATSAPP_NUMBER: '62895616074556',
      VITE_STUDIO_EMAIL: 'hello@alfizarstudio.com',
    };

export const isSupabaseConfigured = Boolean(
  env.VITE_SUPABASE_URL &&
    env.VITE_SUPABASE_ANON_KEY &&
    !env.VITE_SUPABASE_URL.includes('your-project-id')
);
