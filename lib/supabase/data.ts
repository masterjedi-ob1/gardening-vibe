import { createAdminClient } from "./admin";

// Guest-mode data access (server-only).
//
// GardZen's MVP runs without sign-in: middleware only refreshes the session and
// the seeded Summer 2026 garden has gardener_id = NULL. This helper returns the
// shared server-side client: service-role when configured, otherwise the anon
// key relying on the guest RLS policies in 003_guest_access.sql.
//
// NEVER import this into a client component — with the service key configured
// it bypasses RLS.
// TODO(auth): once sign-in creates per-user gardens, switch these call sites back
// to the request-scoped anon client (lib/supabase/server.ts) so RLS enforces
// per-user isolation, and drop this shim.
export function createGuestDataClient() {
  return createAdminClient();
}
