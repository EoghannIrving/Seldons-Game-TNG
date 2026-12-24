import { Star } from './types';

// A large empire can only shed so many stars at once, so it declines over time instead of
// collapsing in one burst. The protection wears off the longer the empire stays large.

/** Subjects an emperor needs before the limit applies. */
const DOMINANT_SUBJECTS = 12;
/** Stars a newly dominant empire may lose in each window. */
const BASE_LOSSES = 4;
const WINDOW_PHASES = 20;
/** Each this-many phases of unbroken dominance allows one more loss per window. */
const PHASES_PER_EXTRA_LOSS = 50;

/** Records since when each emperor has stayed dominant. Call once per phase. */
export function trackDominance(stars: Iterable<Star>, phase: number): void {
  for (const star of stars) {
    if (star.ruler === star.id && star.subjects.length >= DOMINANT_SUBJECTS) star.dominantSince ??= phase;
    else delete star.dominantSince;
  }
}

/** Returns false when the emperor has no losses left this window; otherwise uses one up. */
export function allowLoss(emperor: Star, phase: number): boolean {
  if (emperor.subjects.length < DOMINANT_SUBJECTS) return true;
  const window = Math.floor(phase / WINDOW_PHASES);
  if (emperor.lossWindow !== window) {
    emperor.lossWindow = window;
    emperor.lossUsed = 0;
  }
  const used = emperor.lossUsed ?? 0;
  const age = phase - (emperor.dominantSince ?? phase);
  if (used >= BASE_LOSSES + Math.floor(age / PHASES_PER_EXTRA_LOSS)) return false;
  emperor.lossUsed = used + 1;
  return true;
}
