// Moon phase from pure math — no API needed. Uses the mean synodic month
// anchored to a known new moon (2000-01-06 18:14 UTC). Accurate to within a
// few hours, which is plenty for an almanac accent.

const SYNODIC_MONTH_DAYS = 29.53058867;
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0);

export interface MoonPhase {
  /** 0 = new moon, 0.5 = full moon, wraps at 1. */
  cycle: number;
  name: string;
  /** Fraction of the disc illuminated, 0–1. */
  illumination: number;
  /** A calm one-line garden note tied to the phase. */
  gardenNote: string;
}

const PHASES: { limit: number; name: string; gardenNote: string }[] = [
  { limit: 0.033, name: 'New Moon', gardenNote: 'A quiet sky — good for planning and rest.' },
  { limit: 0.216, name: 'Waxing Crescent', gardenNote: 'Energy gathers — a good window for sowing leafy greens.' },
  { limit: 0.283, name: 'First Quarter', gardenNote: 'Half-light balance — tend supports and steady growth.' },
  { limit: 0.466, name: 'Waxing Gibbous', gardenNote: 'The light swells — fruiting plants drink deeply now.' },
  { limit: 0.533, name: 'Full Moon', gardenNote: 'Full light — walk the garden tonight and simply notice.' },
  { limit: 0.716, name: 'Waning Gibbous', gardenNote: 'The exhale begins — harvest and give thanks.' },
  { limit: 0.783, name: 'Last Quarter', gardenNote: 'Letting go — prune, weed, and clear what is finished.' },
  { limit: 0.966, name: 'Waning Crescent', gardenNote: 'Stillness returns — feed the soil, not the leaves.' },
  { limit: 1.001, name: 'New Moon', gardenNote: 'A quiet sky — good for planning and rest.' },
];

export function moonPhase(date: Date = new Date()): MoonPhase {
  const daysSince = (date.getTime() - KNOWN_NEW_MOON_UTC) / 86400000;
  const cycle = ((daysSince / SYNODIC_MONTH_DAYS) % 1 + 1) % 1;
  const illumination = (1 - Math.cos(cycle * 2 * Math.PI)) / 2;
  const phase = PHASES.find((p) => cycle < p.limit) ?? PHASES[0];
  return { cycle, name: phase.name, illumination, gardenNote: phase.gardenNote };
}
