import { describe, expect, it } from 'vitest';
import { frostRisk, wateringHint, wmoLabel } from './weather';
import { moonPhase } from './moon';

describe('wateringHint', () => {
  it('defers to rain when a soaking is likely', () => {
    expect(wateringHint(70, 0.1, 6)).toMatch(/rain/i);
    expect(wateringHint(20, 0.5, 6)).toMatch(/rain/i);
  });

  it('advises a deep drink on high-evaporation days without rain', () => {
    expect(wateringHint(10, 0, 5.5)).toMatch(/deep, |deep drink/i);
  });

  it('suggests a soil check at moderate thirst', () => {
    expect(wateringHint(10, 0, 3.5)).toMatch(/two inches/i);
  });

  it('stays hands-off on cool, damp days', () => {
    expect(wateringHint(10, 0, 1)).toMatch(/only what feels dry/i);
  });
});

describe('frostRisk', () => {
  it('flags lows at or below 36°F', () => {
    expect(frostRisk(32)).toBe(true);
    expect(frostRisk(36)).toBe(true);
    expect(frostRisk(45)).toBe(false);
  });
});

describe('wmoLabel', () => {
  it('maps common WMO codes to calm labels', () => {
    expect(wmoLabel(0)).toBe('Clear sky');
    expect(wmoLabel(3)).toBe('Overcast');
    expect(wmoLabel(63)).toBe('Rain');
    expect(wmoLabel(95)).toBe('Thunderstorm');
  });
});

describe('moonPhase', () => {
  it('finds the known full moon of 2026-07-29 within tolerance', () => {
    // Full moon: July 29 2026 (UTC). Cycle should be near 0.5.
    const { cycle, illumination } = moonPhase(new Date(Date.UTC(2026, 6, 29, 12)));
    expect(Math.abs(cycle - 0.5)).toBeLessThan(0.05);
    expect(illumination).toBeGreaterThan(0.95);
  });

  it('finds the known new moon of 2026-07-14 within tolerance', () => {
    // New moon: July 14 2026 (UTC). Cycle wraps near 0 or 1.
    const { cycle, illumination } = moonPhase(new Date(Date.UTC(2026, 6, 14, 12)));
    const distFromNew = Math.min(cycle, 1 - cycle);
    expect(distFromNew).toBeLessThan(0.05);
    expect(illumination).toBeLessThan(0.05);
  });

  it('always returns a named phase with a garden note', () => {
    for (let d = 0; d < 30; d++) {
      const p = moonPhase(new Date(Date.UTC(2026, 6, 1 + d)));
      expect(p.name).toBeTruthy();
      expect(p.gardenNote).toBeTruthy();
    }
  });
});
