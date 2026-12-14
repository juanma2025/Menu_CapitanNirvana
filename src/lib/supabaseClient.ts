import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const SUPABASE_API_KEY =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  '';

export const ADMIN_TOKEN_STORAGE_KEY = 'cn_admin_session_token_v3';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_API_KEY);
}

export function getStoredAdminToken(): string | null {
  try {
    const token = sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    return token && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null): void {
  try {
    if (token && token.trim()) {
      sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token.trim());
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage access errors
  }
}

const CLIENT_OPTIONS = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
} as const;

let publicClient: SupabaseClient | null = null;
let cachedAdminToken: string | null = null;
let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns the public Supabase client (anon/publishable role, zero admin privileges).
 */
export function getPublicSupabase(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }
  if (!publicClient) {
    publicClient = createClient(SUPABASE_URL, SUPABASE_API_KEY, CLIENT_OPTIONS);
  }
  return publicClient;
}

/**
 * Returns a Supabase client carrying the server-issued `x-admin-token` header
 * when an admin session is active; otherwise returns the public client.
 * Postgres RLS validates `x-admin-token` against `private.admin_sessions` on every query.
 */
export function getSupabaseClient(): SupabaseClient {
  const token = getStoredAdminToken();
  if (!token) return getPublicSupabase();

  if (cachedAdminClient && cachedAdminToken === token) {
    return cachedAdminClient;
  }

  cachedAdminToken = token;
  cachedAdminClient = createClient(SUPABASE_URL, SUPABASE_API_KEY, {
    ...CLIENT_OPTIONS,
    global: {
      headers: {
        'x-admin-token': token,
      },
    },
  });

  return cachedAdminClient;
}

export function resetAdminSupabaseClient(): void {
  cachedAdminToken = null;
  cachedAdminClient = null;
}
