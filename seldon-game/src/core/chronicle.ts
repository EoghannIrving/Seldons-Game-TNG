/**
 * World chronicle: what each world was like over time, recorded only when it changes.
 * The simulation never reads it. Families are generated from it.
 */

import { EventType, GalaxyState, GovernmentType, Star, Trait } from './types';

/** The events families react to. Changes of ruler, subjects and dark ages show in the state. */
const CHRONICLED_EVENTS: ReadonlySet<EventType> = new Set([
  EventType.Revolution,
  EventType.Liberation,
  EventType.Conquest,
  EventType.DarkAge,
  EventType.Succession,
  EventType.ReformStarted,
  EventType.ReformEnded,
  EventType.AllianceBroken,
]);

// How far a value must move from the last recorded one to be written again.
const LEARNING_STEP = 5;
const DAMAGE_STEP = 0.15;
const LOYALTY_STEP = 0.3;
const POPULATION_STEP = 0.1; // as a share of the last recorded figure

export interface WorldSnapshot {
  rulerId: string | null;
  darkAge: boolean;
  learning: number; // administrative tech, 0-100
  damage: number; // infrastructure damage, 0-1
  loyalty: number; // -1 to 1
  population: number;
  government: GovernmentType;
  traits: Trait[]; // missing from records made before traits were kept
  subjectIds: string[];
}

export interface ChronicleEntry {
  phase: number;
  changes: Partial<Omit<WorldSnapshot, 'subjectIds'>>;
  gained?: string[]; // subjects taken
  lost?: string[]; // subjects lost
  events?: Array<{ type: EventType; otherId?: string }>;
}

export interface WorldChronicle {
  /** The world as last recorded, kept so a change can be spotted without replaying the log. */
  latest: WorldSnapshot;
  entries: ChronicleEntry[];
}

export type Chronicle = Record<string, WorldChronicle>;

function snapshot(star: Star): WorldSnapshot {
  return {
    rulerId: star.ruler,
    darkAge: star.darkAge,
    learning: Math.round(star.administrativeTech),
    damage: Math.round(star.infrastructureDamage * 100) / 100,
    loyalty: Math.round(star.loyalty * 100) / 100,
    population: Math.round(star.population),
    government: star.governmentType,
    traits: [...star.traits].sort(),
    // A subject's own list is stale bookkeeping; only a ruler has subjects.
    subjectIds: star.ruler === star.id ? star.subjects.filter((id) => id !== star.id).sort() : [],
  };
}

function changesSince(before: WorldSnapshot, now: WorldSnapshot): ChronicleEntry['changes'] {
  const changes: ChronicleEntry['changes'] = {};
  if (now.rulerId !== before.rulerId) changes.rulerId = now.rulerId;
  if (now.darkAge !== before.darkAge) changes.darkAge = now.darkAge;
  if (now.government !== before.government) changes.government = now.government;
  if (now.traits.join() !== before.traits?.join()) changes.traits = now.traits;
  if (Math.abs(now.learning - before.learning) >= LEARNING_STEP) changes.learning = now.learning;
  if (Math.abs(now.damage - before.damage) >= DAMAGE_STEP) changes.damage = now.damage;
  if (Math.abs(now.loyalty - before.loyalty) >= LOYALTY_STEP) changes.loyalty = now.loyalty;
  if (Math.abs(now.population - before.population) >= before.population * POPULATION_STEP) {
    changes.population = now.population;
  }
  return changes;
}

/** Record the phase just computed. Call before the phase counter advances. */
export function recordChronicle(state: GalaxyState): void {
  const chronicle = state.chronicle ?? (state.chronicle = {});
  const phase = state.phase;

  for (const star of state.stars.values()) {
    const now = snapshot(star);
    const events = star.history
      .filter((event) => event.phase === phase && CHRONICLED_EVENTS.has(event.type))
      .map((event) => ({ type: event.type, otherId: event.relatedStars?.[0] }));
    const world = chronicle[star.id];

    if (!world) {
      // First sight of this world: everything about it is new.
      const { subjectIds, ...values } = now;
      chronicle[star.id] = {
        latest: now,
        entries: [{ phase, changes: values, gained: subjectIds, events }],
      };
      continue;
    }

    const changes = changesSince(world.latest, now);
    const had = new Set(world.latest.subjectIds);
    const has = new Set(now.subjectIds);
    const gained = now.subjectIds.filter((id) => !had.has(id));
    const lost = world.latest.subjectIds.filter((id) => !has.has(id));
    if (Object.keys(changes).length === 0 && !gained.length && !lost.length && !events.length) continue;

    const entry: ChronicleEntry = { phase, changes };
    if (gained.length) entry.gained = gained;
    if (lost.length) entry.lost = lost;
    if (events.length) entry.events = events;
    world.entries.push(entry);
    Object.assign(world.latest, changes);
    world.latest.subjectIds = now.subjectIds;
  }
}

/** The world as recorded at the end of a phase, or undefined before its record begins. */
export function worldAt(world: WorldChronicle, phase: number): WorldSnapshot | undefined {
  let result: WorldSnapshot | undefined;
  const subjects = new Set<string>();
  for (const entry of world.entries) {
    if (entry.phase > phase) break;
    entry.gained?.forEach((id) => subjects.add(id));
    entry.lost?.forEach((id) => subjects.delete(id));
    result = { ...(result ?? (entry.changes as WorldSnapshot)), ...entry.changes, subjectIds: [] };
  }
  if (result) result.subjectIds = [...subjects].sort();
  return result;
}

/** A copy that forgets everything from `phase` on, for rewinding the game to that phase. */
export function chronicleBefore(chronicle: Chronicle, phase: number): Chronicle {
  const kept: Chronicle = {};
  for (const [starId, world] of Object.entries(chronicle)) {
    const entries = world.entries.filter((entry) => entry.phase < phase);
    const latest = worldAt({ latest: world.latest, entries }, phase);
    if (latest) kept[starId] = { latest, entries };
  }
  return kept;
}
