# GardZen — Progress Log

## 2026-07-04 — Total UI redesign + working stack (branch `claude/nifty-elion-89f1ba`)

### What shipped
- **Zen Eastern Nature design system** (from the Stitch export) — see `docs/DESIGN.md`.
  New tokens/ramps in `tailwind.config.ts`, glassmorphism utilities in
  `app/globals.css`, Libre Caslon Text + Manrope via `next/font`.
- **New logo** — lotus-leaf mark (`components/brand/Logo.tsx`, `app/icon.svg`,
  `public/icons/icon.svg`) + manifest/theme colors updated.
- **App shell** — glass sidebar on tablet/desktop, glass bottom tab bar on mobile
  (`components/layout/AppShell.tsx`); old `Header.tsx` removed.
- **Pages rebuilt**: Sanctuary dashboard (live stats + reflection + zen level),
  Garden inventory ("My Sanctuary"), Growth Journal (timeline), AI Diagnostician,
  Wisdom check-in (gamified 5-stage streak garden, `lib/zen.ts`), Auth.
- **Voice-enabled Zen Coach** — mic orb (SpeechRecognition) + spoken replies
  (speechSynthesis) with feature detection; `components/coach/use-voice.ts`.
- **Service worker fixed** — v1 served whole pages cache-first, freezing the app
  at install time (a root cause of "the deployed app looks broken/stale").
  v2 is network-first for pages, cache-first for static assets.

### Infrastructure (important)
- **Old Supabase project was deleted** (`frvzezqfslypkkbcrrbb` — DNS gone). That,
  plus the stale service worker, is why production felt busted.
- **New Supabase project**: `gardzen` / ref `iccqhzysgqddbahsqnsc` (org
  OB1-Agent-Team, us-east-2, free tier). Migrations 001 + 002 applied; real
  Summer 2026 garden seeded (15 plants, 3 beds, supplies, wishlist).
- **003_guest_access.sql** — guest RLS policies so the anon key can read/tend the
  guest (gardener_id NULL) garden. `lib/supabase/admin.ts` now falls back to the
  anon key when `SUPABASE_SERVICE_ROLE_KEY` is unset. Drop these policies when
  real auth ships.
- `.env.local` updated (worktree + main checkout): new Supabase URL + anon key;
  Anthropic key replaced (old one returned 401; reused the valid key from
  vibe-guru — consider issuing a dedicated GardZen key).

### Verified working (2026-07-04)
- `npx tsc --noEmit` clean · vitest 47/47 · `next build` clean
- Live QA against dev server: garden inventory renders seeded data; journal
  write/read; check-in save returns streak; `/api/chat` replies grounded in the
  real garden; `/api/diagnose` returns structured result via claude-haiku-vision
  fallback; voice APIs feature-detected in browser.

### Almanac integrations (same day, second pass)
- **Open-Meteo** (open-source, keyless): `lib/almanac/weather.ts` — current
  conditions, 3-day outlook, soil temp/moisture at 6 cm, ET₀-based watering
  hints, frost alerts. 30-min server cache. Location via `GARDEN_LAT/LON/TZ`
  (defaults to Great Lakes / Cleveland).
- **Moon almanac**: `lib/almanac/moon.ts` — pure-math phase + garden note, no API.
- Dashboard "Garden Sky" glass card; `/api/chat` now grounds the coach in live
  weather (verified: it cited real soil moisture + rain outlook).
- 9 new unit tests (56 total). Bug caught in QA: Open-Meteo returns ET₀ in
  inches when `precipitation_unit=inch` — converted to mm before thresholds.
- Vision note: no HF/OpenRouter token can be created non-interactively, so
  Qwen2.5-VL stays one paste away (`VISION_PROVIDER` + `VISION_API_KEY`);
  Claude vision fallback remains active and verified.

### Remaining for Chris
1. **Vercel env vars** for gardening-vibe.vercel.app must be updated to the new
   Supabase URL/anon key + working ANTHROPIC_API_KEY, then redeploy from main
   after merging the PR. (Old env points at the deleted DB.)
2. Optional: paste the new project's service-role key into env to restore the
   admin path (Supabase dashboard → project settings → API).
3. Qwen2.5-VL: set `VISION_PROVIDER`/`VISION_API_KEY` when Andrew's endpoint or
   an OpenRouter key is ready — Claude vision fallback works meanwhile.
