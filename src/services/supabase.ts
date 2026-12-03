import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// Publishable/anon key only — it's bundled into the app. Never a secret key.
const KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** Whether Supabase is configured. Without it the app stays mock-only. */
export const hasSupabase = !!URL && !!KEY;

/**
 * Shared client: email/password auth + the `profiles` table + Realtime.
 * The session is kept in memory only, so a reload logs you out — matching
 * the rest of the in-memory store.
 */
export const supabase: SupabaseClient | null = hasSupabase
  ? createClient(URL!, KEY!, {
      auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false },
    })
  : null;
