import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Sprout,
  BookOpen,
  MessageCircle,
  ScanEye,
  Flame,
  Leaf,
  ArrowRight,
} from 'lucide-react';
import { getTodaysPrompt } from '@/lib/ai/prompts';
import { createGuestDataClient } from '@/lib/supabase/data';
import { LogoMark } from '@/components/brand/Logo';
import { zenLevel } from '@/lib/zen';
import { GardenSky } from '@/components/almanac/GardenSky';

export const revalidate = 0;

const TRADITION_LABEL: Record<string, string> = {
  stoic: 'Stoic practice',
  buddhist: 'Buddhist practice',
  spiritual: 'Spiritual reflection',
};

interface SanctuaryStats {
  plants: number;
  beds: number;
  streak: number;
}

async function getStats(): Promise<SanctuaryStats> {
  const supabase = createGuestDataClient();
  const [plantsRes, bedsRes, checkinRes] = await Promise.all([
    supabase
      .from('plants')
      .select('id', { count: 'exact', head: true })
      .neq('status', 'wishlist'),
    supabase.from('beds').select('id', { count: 'exact', head: true }),
    supabase
      .from('checkins')
      .select('streak_day, created_at')
      .is('gardener_id', null)
      .order('created_at', { ascending: false })
      .limit(1),
  ]);

  const last = checkinRes.data?.[0];
  let streak = 0;
  if (last) {
    const lastDay = new Date(last.created_at).toDateString();
    const today = new Date();
    const yesterday = new Date(today.getTime() - 86400000);
    if (lastDay === today.toDateString() || lastDay === yesterday.toDateString()) {
      streak = last.streak_day ?? 1;
    }
  }

  return {
    plants: plantsRes.count ?? 0,
    beds: bedsRes.count ?? 0,
    streak,
  };
}

const FEATURES = [
  {
    icon: Sprout,
    title: 'Garden Inventory',
    desc: 'Your plants, beds, and supplies — at a glance.',
    href: '/garden',
  },
  {
    icon: BookOpen,
    title: 'Growth Journal',
    desc: 'Log observations, photos, and harvests over time.',
    href: '/journal',
  },
  {
    icon: MessageCircle,
    title: 'Zen Coach',
    desc: 'Your AI garden coach — voice-enabled, grounded in your real garden.',
    href: '/coach',
  },
  {
    icon: ScanEye,
    title: 'Diagnose a Plant',
    desc: 'Snap a photo for health + pest + disease insights.',
    href: '/diagnose',
  },
];

export default async function Home() {
  const todaysPrompt = getTodaysPrompt();
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  let stats: SanctuaryStats = { plants: 0, beds: 0, streak: 0 };
  let connected = true;
  try {
    stats = await getStats();
  } catch {
    connected = false;
  }

  const { title: levelTitle } = zenLevel(stats.streak);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-10 py-10 md:py-14 space-y-10">
      {/* Hero */}
      <section className="text-center space-y-4 animate-fade-in">
        <LogoMark className="h-10 w-10 text-forest mx-auto" />
        <h1 className="font-serif text-4xl md:text-5xl text-forest-deep text-balance">
          {greeting}, Chris.
        </h1>
        <p className="text-ink/60 text-lg max-w-xl mx-auto text-balance">
          Your Summer 2026 garden is growing. Take a moment to tend it with care.
        </p>
        <p className="font-serif italic text-sm text-ink/40">
          In memory of Beatrice McCarthy — the family green thumb.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button asChild size="lg">
            <Link href="/garden">View My Garden</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/coach">Ask the Coach</Link>
          </Button>
        </div>
      </section>

      {/* Today's reflection */}
      <section className="animate-fade-in">
        <Link
          href="/checkin"
          className="block glass rounded-2xl shadow-ambient p-6 md:p-8 hover:bg-white/85 transition-colors duration-200 cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-forest">
              <Leaf className="h-4 w-4 text-wasabi" aria-hidden="true" />
              Today&apos;s reflection
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-soil-600 bg-peach/50 rounded-full px-3 py-1.5">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {stats.streak > 0
                ? `${stats.streak}-day streak · ${levelTitle}`
                : 'Begin your streak'}
            </div>
          </div>
          <p className="font-serif italic text-xl md:text-2xl text-zen-700 mt-4 leading-relaxed text-balance">
            &ldquo;{todaysPrompt.prompt}&rdquo;
          </p>
          <p className="text-xs font-semibold tracking-wide text-zen-600 mt-4 flex items-center gap-1">
            {TRADITION_LABEL[todaysPrompt.tradition] ?? 'Daily practice'} · Tap to
            reflect
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </p>
        </Link>
      </section>

      {/* Garden sky — live weather, soil, and moon */}
      <div className="animate-fade-in">
        <GardenSky />
      </div>

      {/* Garden pulse — live stats */}
      <section aria-label="Garden overview" className="animate-fade-in">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { value: stats.plants, label: 'Plants growing' },
            { value: stats.beds, label: 'Beds & zones' },
            { value: stats.streak, label: 'Day streak' },
            { value: levelTitle, label: 'Zen level', serif: true },
          ].map(({ value, label, serif }) => (
            <div
              key={label}
              className="glass rounded-2xl shadow-ambient px-5 py-6 text-center"
            >
              <p
                className={
                  serif
                    ? 'font-serif text-xl text-forest leading-tight'
                    : 'font-serif text-3xl text-forest'
                }
              >
                {connected ? value : '—'}
              </p>
              <p className="text-xs font-semibold tracking-wide text-ink/50 mt-1.5">
                {label}
              </p>
            </div>
          ))}
        </div>
        {!connected && (
          <p className="text-xs text-soil-600 text-center mt-3">
            Garden data is resting — check the Supabase connection to wake it.
          </p>
        )}
      </section>

      {/* Paths into the garden */}
      <section
        aria-label="Explore GardZen"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in"
      >
        {FEATURES.map(({ icon: Icon, title, desc, href }) => (
          <Link
            key={href}
            href={href}
            className="glass rounded-2xl shadow-ambient p-6 flex flex-col gap-3 hover:bg-white/85 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <span className="w-11 h-11 rounded-full bg-zen-100 text-forest flex items-center justify-center">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="font-serif text-lg text-ink leading-snug">{title}</p>
            <p className="text-sm text-ink/55 leading-relaxed">{desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
