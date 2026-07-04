import { createClient as createSupabaseClient } from "@supabase/supabase-js";

let warnedAnonFallback = false;

// Server-only client for trusted server-side reads/writes (inventory CRUD,
// guest-mode data). Prefers the service-role key (bypasses RLS); without it,
// the anon key still works because 003_guest_access.sql grants scoped RLS
// access to the guest (gardener_id NULL) garden — reads, inserts, and updates
// only, never deletes. NEVER import this into client components.
export function createAdminClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey && !warnedAnonFallback) {
    warnedAnonFallback = true;
    console.warn(
      "Supabase: SUPABASE_SERVICE_ROLE_KEY not set — falling back to the anon key. " +
        "Guest RLS policies (003_guest_access.sql) must be applied for writes to succeed."
    );
  }
  const key = serviceKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
