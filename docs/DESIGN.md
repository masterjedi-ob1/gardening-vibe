# GardZen Design System — Zen Eastern Nature

> The single source of truth for GardZen's visual language. Derived from the
> Stitch "Zen Eastern Nature" exploration (July 2026) and anchored in **Ma**
> (negative space) — the interface as a quiet companion, not a distraction.

## Brand

- **Wordmark:** *GardZen* in Libre Caslon Text italic, Deep Forest.
- **Tagline:** "Cultivating Stillness."
- **Mark:** three leaves rising from a still line (`components/brand/Logo.tsx`,
  `public/icons/icon.svg`). Renders in Deep Forest on light surfaces, Wasabi +
  Parchment on dark.
- **Dedication:** "In memory of Beatrice McCarthy — the family green thumb"
  appears in the sidebar and the Sanctuary hero. Never remove it.

## Color

| Token | Hex | Use |
|---|---|---|
| Parchment | `#FDFCF8` | Page background (never pure white) |
| Ink | `#151C27` | Body text |
| Deep Forest (`forest-deep`) | `#012D1D` | Highest-emphasis CTAs, display text |
| Forest (`forest`, `garden-700`) | `#1B4332` | Primary buttons, active nav, brand |
| Matcha (`zen-600`) | `#4F772D` | Mindfulness accents, focus text |
| Wasabi | `#90BE6D` | Progress, live accents, glows |
| Bamboo | `#A3B18A` | Voice orb, calm fills |
| Sunrise Peach | `#FFD7BA` | Streak/warmth highlights |
| Mist Gray | `#E5E7EB` | Borders, inactive states |

Full ramps live in `tailwind.config.ts` (`garden`, `zen`, `soil`). Use semantic
tones (`text-ink/55`, `text-forest`) rather than raw hex.

## Typography

- **Serif — Libre Caslon Text** (`font-serif`, via `next/font`): page titles,
  plant names, reflective quotes, editorial moments. Display sizes get slight
  negative tracking; italics for the wordmark and quotes.
- **Sans — Manrope** (`font-sans`): body, labels, data-dense UI. Small labels
  take wide tracking (`tracking-wide` / `tracking-[0.08em]`).
- Generous line heights everywhere — text must breathe.

## Surfaces & depth (glassmorphism)

Depth comes from translucency and tonal layering, never hard shadows:

1. **Base:** Parchment with three fixed soft radial gradients (wasabi, bamboo,
   peach at ≤18% alpha) — see `app/globals.css`.
2. **Mid (cards):** `.glass` — `bg-white/70 backdrop-blur-xl border-white/60`,
   with `shadow-ambient` (forest-tinted, low opacity, high spread).
3. **Top (modals, sticky bars):** `.glass-strong` — `bg-white/85` + heavier blur.
4. `.glass-tint` (zen-tinted) for mindfulness surfaces.

Dividers fade toward the edges (`.divider-fade`). Lists separate by whitespace.

## Shape

- Cards: `rounded-2xl` (16px). Buttons & chips: pill (`rounded-full`).
- Nothing sharp — the language is pebbles and leaves.

## Motion

- Micro-interactions 150–300ms, `transition-colors`/`transform` only.
- Signature animations: `animate-breathe` (4s scale, voice orb / camera),
  `animate-pulse-ring` (listening state), `animate-fade-in` (content entry).
- All motion collapses under `prefers-reduced-motion`.

## Layout

- Desktop/tablet (`md+`): fixed glass sidebar (240–256px) with pill-active nav;
  content centered, `max-w-5xl`, generous section spacing (40–56px).
- Mobile: glass top bar + five-item glass bottom tab bar
  (`pb-[env(safe-area-inset-bottom)]`); touch targets ≥44px.
- Breakpoints verified: 375, 768 (iPad portrait), 1024 (iPad landscape), 1440.

## Voice & tone

Warm, grounded, Zen — "wise gardener friend," never clinical or guilt-trippy.
Gamification is gentle: streaks grow through five zen levels (Seedling → Taking
Root → Steady Bloom → Deep Roots → Master Gardener, `lib/zen.ts`); a missed day
reads as "beginning again," never punishment. No red badges, no nagging.

## Icons

Lucide only, consistent 24px viewBox. No emoji as UI icons — the one exception
is plant-type glyphs on inventory cards, framed inside a zen-tinted circular
avatar as content, not chrome.
