import type { Drink, Phase, PhaseRange } from '../../shared/types';

// Progress -> barista phase, per drink.
export const PHASES: Record<Drink, PhaseRange[]> = {
  espresso: [
    ['preinfusion', 0, 15],
    ['extraction', 15, 75],
    ['blonding', 75, 95],
    ['ready', 95, 100],
  ],
  // Same frames as espresso, cut before blonding.
  ristretto: [
    ['preinfusion', 0, 15],
    ['extraction', 15, 95],
    ['ready', 95, 100],
  ],
  'latte-macchiato': [
    ['milk', 0, 35],
    ['rest', 35, 50],
    ['extraction', 50, 90],
    ['ready', 90, 100],
  ],
  cappuccino: [
    ['extraction', 0, 25],
    ['milk', 25, 60],
    ['art', 60, 100],
  ],
  'cafe-creme': [
    ['extraction', 0, 25],
    ['milk', 25, 60],
    ['art', 60, 100],
  ],
};

/**
 * Range looped in indeterminate mode. Clips loop it at their real speed; `seconds` is the
 * loop length of the vector fallback (a real shot: 25-30 s).
 */
export const LOOP: Record<Drink, { from: number; to: number; seconds: number }> = {
  espresso: { from: 15, to: 75, seconds: 27 },
  ristretto: { from: 15, to: 60, seconds: 18 },
  'latte-macchiato': { from: 0, to: 90, seconds: 30 },
  cappuccino: { from: 0, to: 90, seconds: 30 },
  'cafe-creme': { from: 0, to: 90, seconds: 30 },
};

/** Share of the clip a drink uses. Ristretto stops at ~60 % of the espresso clip. */
export const FRAME_CAP: Partial<Record<Drink, number>> = { ristretto: 0.6 };

/** Pressure shown on the gauge for each phase, in bar. */
export const PRESSURE: Record<Phase, number> = {
  idle: 0,
  preinfusion: 3,
  extraction: 9,
  blonding: 8,
  milk: 0,
  rest: 0,
  art: 0,
  ready: 0,
  error: 11,
};

export function clamp(value: number, min = 0, max = 100): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function phaseFor(drink: Drink, progress: number): Phase {
  const p = clamp(progress);
  const ranges = PHASES[drink];
  for (const [phase, from, to] of ranges) {
    if (p >= from && p < to) return phase;
  }
  return p >= 100 ? 'ready' : ranges[ranges.length - 1][0];
}

/** Frame index for a progress value, given the number of frames in the sheet. */
export function frameFor(drink: Drink, progress: number, frames: number): number {
  const cap = FRAME_CAP[drink] ?? 1;
  const last = Math.max(0, Math.round((frames - 1) * cap));
  return Math.round((clamp(progress) / 100) * last);
}

/** Clip time (s) shown for a progress value, given the clip length. */
export function timeFor(drink: Drink, progress: number, duration: number): number {
  const cap = FRAME_CAP[drink] ?? 1;
  return (clamp(progress) / 100) * duration * cap;
}

/** Inverse of timeFor: the progress a clip time stands for. */
export function progressAt(drink: Drink, time: number, duration: number): number {
  const cap = FRAME_CAP[drink] ?? 1;
  const end = duration * cap;
  return end > 0 ? clamp((time / end) * 100) : 0;
}
