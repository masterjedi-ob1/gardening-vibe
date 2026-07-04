/** Calm gamification — streaks grow through five stages, never punitive. */

export interface ZenLevel {
  level: number;
  title: string;
  /** Streak days required to reach this stage. */
  threshold: number;
}

export const ZEN_LEVELS: ZenLevel[] = [
  { level: 1, title: 'Seedling', threshold: 0 },
  { level: 2, title: 'Taking Root', threshold: 3 },
  { level: 3, title: 'Steady Bloom', threshold: 7 },
  { level: 4, title: 'Deep Roots', threshold: 14 },
  { level: 5, title: 'Master Gardener', threshold: 30 },
];

export function zenLevel(streak: number): ZenLevel {
  let current = ZEN_LEVELS[0];
  for (const lvl of ZEN_LEVELS) {
    if (streak >= lvl.threshold) current = lvl;
  }
  return current;
}

/** Progress (0–1) toward the next stage, 1 when at the final stage. */
export function zenProgress(streak: number): number {
  const current = zenLevel(streak);
  const next = ZEN_LEVELS.find((l) => l.level === current.level + 1);
  if (!next) return 1;
  const span = next.threshold - current.threshold;
  return Math.min(1, (streak - current.threshold) / span);
}
