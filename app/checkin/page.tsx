'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Flame, Leaf, Zap, Flower2, Sparkles, Check } from 'lucide-react';
import { DailyPrompt } from '@/lib/ai/prompts';
import { ZEN_LEVELS, zenLevel, zenProgress } from '@/lib/zen';
import { cn } from '@/lib/utils';

const TRADITION_ICON: Record<string, typeof Zap> = {
  stoic: Zap,
  buddhist: Flower2,
  spiritual: Sparkles,
};

const TRADITION_LABEL: Record<string, string> = {
  stoic: 'Stoic practice',
  buddhist: 'Buddhist wisdom',
  spiritual: 'Spiritual reflection',
};

function StreakGarden({ streak }: { streak: number }) {
  const current = zenLevel(streak);
  const progress = zenProgress(streak);

  return (
    <section
      aria-label={`Zen progression: ${current.title}, ${streak} day streak`}
      className="glass rounded-2xl shadow-ambient p-6 space-y-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-serif text-xl text-forest">{current.title}</p>
          <p className="text-xs text-ink/50 mt-0.5">Zen level {current.level} of 5</p>
        </div>
        <div className="flex items-center gap-1.5 text-sm font-semibold text-soil-600 bg-peach/50 rounded-full px-3.5 py-2">
          <Flame className="h-4 w-4" aria-hidden="true" />
          {streak} day{streak !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Stage path */}
      <div className="flex items-center gap-1.5">
        {ZEN_LEVELS.map((lvl, i) => {
          const reached = streak >= lvl.threshold;
          const isCurrent = lvl.level === current.level;
          return (
            <div key={lvl.level} className="flex items-center gap-1.5 flex-1 last:flex-none">
              <span
                title={`${lvl.title} · day ${lvl.threshold}+`}
                className={cn(
                  'flex items-center justify-center h-8 w-8 rounded-full border-2 transition-colors duration-200 shrink-0',
                  reached
                    ? 'bg-forest border-forest text-white'
                    : 'bg-white/60 border-mist text-ink/30',
                  isCurrent && 'ring-2 ring-wasabi ring-offset-2 ring-offset-transparent'
                )}
              >
                {reached ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
              {i < ZEN_LEVELS.length - 1 && (
                <div className="h-1 flex-1 rounded-full bg-mist/70 overflow-hidden">
                  <div
                    className="h-full bg-wasabi rounded-full transition-all duration-500"
                    style={{
                      width:
                        streak >= ZEN_LEVELS[i + 1].threshold
                          ? '100%'
                          : isCurrent
                            ? `${Math.round(progress * 100)}%`
                            : '0%',
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-ink/45 leading-relaxed">
        Each daily reflection waters your practice. Growth is gentle here — a missed
        day simply means beginning again, never starting over in spirit.
      </p>
    </section>
  );
}

export default function CheckinPage() {
  const [prompt, setPrompt] = useState<DailyPrompt | null>(null);
  const [response, setResponse] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/checkin')
      .then((r) => r.json())
      .then((d) => {
        setPrompt(d.prompt);
        setStreak(d.streak ?? 0);
        setCheckedInToday(d.checkedInToday ?? false);
      })
      .catch(() => setError('Could not load today’s prompt.'));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!response.trim() || !prompt) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.prompt,
          tradition: prompt.tradition,
          response,
          gardener_id: null, // guest mode; wire to auth later
        }),
      });
      const data = await res.json();
      // Only celebrate a real save — don't report success the server didn't give.
      if (!res.ok) throw new Error(data.error ?? 'Could not save your reflection.');
      setStreak(data.streak ?? 1);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your reflection.');
    } finally {
      setLoading(false);
    }
  }

  const TraditionIcon = prompt ? (TRADITION_ICON[prompt.tradition] ?? Sparkles) : Sparkles;

  return (
    <div className="max-w-xl mx-auto w-full px-4 py-10 md:py-14 space-y-6">
      <div className="text-center space-y-2 animate-fade-in">
        <h1 className="font-serif text-3xl md:text-4xl text-forest-deep">Wisdom</h1>
        <p className="text-ink/55">A moment to tend your inner garden</p>
      </div>

      <StreakGarden streak={streak} />

      {!prompt ? (
        error ? (
          <p role="alert" className="text-center text-soil-700 py-12">{error}</p>
        ) : (
          <div
            role="status"
            aria-label="Loading today's prompt"
            className="glass rounded-2xl shadow-ambient p-8 space-y-3 animate-pulse"
          >
            <div className="h-3 w-32 bg-zen-100 rounded-full" />
            <div className="h-5 w-full bg-zen-100 rounded-full" />
            <div className="h-5 w-2/3 bg-zen-100 rounded-full" />
          </div>
        )
      ) : submitted ? (
        <div className="space-y-4 animate-fade-in">
          <div className="glass-tint rounded-2xl shadow-ambient text-center p-8 space-y-4">
            <span className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-zen-100 text-zen-700 animate-breathe">
              <Flower2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="font-serif text-xl text-forest">Beautifully reflected.</p>
            <p className="text-ink/60 text-sm">
              Your answer has been saved to your garden journal.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <Flame className="h-5 w-5 text-soil-500" aria-hidden="true" />
              <span className="font-semibold text-soil-600">
                {streak} day{streak !== 1 ? 's' : ''} in a row · {zenLevel(streak).title}
              </span>
            </div>
          </div>
          <p className="text-center text-xs text-ink/45 italic font-serif">
            &ldquo;The gardener learns not from the harvest, but from each day of
            tending.&rdquo;
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in">
          {checkedInToday && (
            <p role="status" className="text-center text-xs text-zen-700 bg-zen-50/80 rounded-full px-4 py-2">
              You&apos;ve already reflected today — another entry deepens the practice.
            </p>
          )}
          <div className="glass-tint rounded-2xl shadow-ambient p-7 space-y-3">
            <div className="flex items-center gap-2 text-xs text-zen-700 font-semibold uppercase tracking-[0.08em]">
              <TraditionIcon className="h-4 w-4" aria-hidden="true" />
              {TRADITION_LABEL[prompt.tradition] ?? 'Daily practice'}
            </div>
            <p className="font-serif text-xl md:text-2xl text-ink leading-relaxed">
              &ldquo;{prompt.prompt}&rdquo;
            </p>
            <p className="text-xs text-ink/50 flex items-center gap-1.5 pt-1">
              <Leaf className="h-3.5 w-3.5 text-wasabi" aria-hidden="true" />
              {prompt.gardenTie}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="reflection" className="text-sm font-semibold text-ink/75">
              Your reflection
            </label>
            <textarea
              id="reflection"
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              rows={5}
              placeholder="Write whatever comes to mind — no right answer, just honest reflection…"
              className="w-full rounded-2xl glass px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-zen-500 focus:border-zen-300 resize-none placeholder:text-ink/35"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700 text-center">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={!response.trim() || loading}>
            {loading ? 'Saving…' : 'Save reflection'}
          </Button>

          <p className="text-center text-xs text-ink/45">
            Your reflections are private and saved to your garden journal.
          </p>
        </form>
      )}
    </div>
  );
}
