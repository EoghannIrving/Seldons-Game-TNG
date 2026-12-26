/**
 * The families of a world, worked out from the galaxy seed and the world's chronicle.
 * Nothing is saved and nothing is written back to the simulation.
 */

import type { GalaxyState } from '../types';
import { SURNAMES } from './content/people';
import { liveHouse, stream } from './house';
import type { House } from './types';
import { worldEvents } from './world-events';

export type * from './types';

const HOUSES_PER_WORLD = 3;
const OTHER_FAMILIES = 6;

export function familiesOf(state: GalaxyState, starId: string): House[] {
  const world = state.chronicle?.[starId];
  const first = world?.entries[0];
  if (!world || !first) return [];

  const seed = state.config.seed;
  const random = stream(seed, starId, 'surnames');
  const surnames = [...SURNAMES];
  for (let i = surnames.length - 1; i > 0; i--) {
    const j = random.randomInt(0, i + 1);
    [surnames[i], surnames[j]] = [surnames[j]!, surnames[i]!];
  }
  const events = worldEvents(starId, world);

  return surnames.slice(0, HOUSES_PER_WORLD).map((surname, house) =>
    liveHouse({
      seed,
      starId,
      world,
      events,
      nameOf: (id) => state.stars.get(id)!.name,
      now: state.phase,
      surname,
      otherFamilies: surnames.slice(HOUSES_PER_WORLD, HOUSES_PER_WORLD + OTHER_FAMILIES),
      // Staggered, so the houses do not move in step. The first comes of age as the record begins.
      firstBorn: first.phase - 3 + house,
    }),
  );
}
