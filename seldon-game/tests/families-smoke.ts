import { isDeepStrictEqual } from 'node:util';
import { chronicleBefore } from '../src/core/chronicle';
import { familiesOf, type Dilemma, type House, type Person, type ReturnMoment } from '../src/core/families';
import { CONDITIONS } from '../src/core/families/content/conditions';
import { DILEMMAS } from '../src/core/families/content/dilemmas';
import { CATCHES, LASTING } from '../src/core/families/content/lasting';
import { LEGACY, SHAPED } from '../src/core/families/content/people';
import { RETURNS } from '../src/core/families/content/returns';
import { Galaxy } from '../src/core/galaxy';
import { GalaxyShape, type GalaxyState } from '../src/core/types';
import { serializeGalaxyState } from '../src/utils/storage';

const SEED = 42;
const CHECKPOINTS = [60, 180, 400];

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function build(): Galaxy {
  return new Galaxy({ seed: SEED, starCount: 120, interactionFactor: 10, shape: GalaxyShape.Random, width: 47, height: 32 });
}

function advanceTo(galaxy: Galaxy, phase: number): void {
  while (galaxy.state.phase < phase) galaxy.advancePhase();
}

function everyFamily(state: GalaxyState): Map<string, House[]> {
  return new Map([...state.stars.keys()].map((id) => [id, familiesOf(state, id)]));
}

/** What could be known of a person before `phase`. */
function asOf(person: Person, phase: number): Person {
  const past = <T extends { phase: number }>(moment: T | undefined) => (moment && moment.phase < phase ? moment : undefined);
  const before = (at: number | null) => (at !== null && at < phase ? at : null);
  const choice = past(person.choice);
  return {
    ...person,
    died: before(person.died),
    departed: before(person.departed),
    start: past(person.start),
    choice,
    second: past(person.second),
    caught: past(person.caught),
    made: choice ? person.made : undefined,
  };
}

function pastOf(houses: House[], phase: number): unknown {
  // A copy without unset fields, so that absent and undefined compare alike.
  return JSON.parse(JSON.stringify(houses.map((house) => ({
    surname: house.surname,
    people: house.people.filter((person) => person.born < phase).map((person) => asOf(person, phase)),
  }))));
}

/** Advancing the game, or rewinding it, leaves past lives as they were. */
function checkPastHolds(): GalaxyState {
  const galaxy = build();
  const seen: Array<{ phase: number; families: Map<string, House[]> }> = [];
  for (const phase of CHECKPOINTS) {
    advanceTo(galaxy, phase);
    const families = everyFamily(galaxy.state);
    for (const earlier of seen) {
      for (const [id, houses] of families) {
        assert(
          isDeepStrictEqual(pastOf(houses, earlier.phase), pastOf(earlier.families.get(id)!, earlier.phase)),
          `Lives before phase ${earlier.phase} changed by phase ${phase} on ${id}`,
        );
      }
    }
    seen.push({ phase, families });
  }

  const [first] = seen;
  const rewound = { ...galaxy.state, phase: first!.phase, chronicle: chronicleBefore(galaxy.state.chronicle!, first!.phase) };
  assert(isDeepStrictEqual(everyFamily(rewound), first!.families), 'Rewinding should give the families of that time');
  return galaxy.state;
}

function checkRepeatable(state: GalaxyState): void {
  const again = build();
  advanceTo(again, state.phase);
  assert(isDeepStrictEqual(everyFamily(again.state), everyFamily(state)), 'The same seed should give the same families');
}

function checkSimulationUntouched(state: GalaxyState): void {
  const before = JSON.stringify(serializeGalaxyState(state));
  everyFamily(state);
  assert(JSON.stringify(serializeGalaxyState(state)) === before, 'Working out families must not change the galaxy');
  assert(familiesOf({ ...state, chronicle: undefined }, [...state.stars.keys()][0]!).length === 0, 'No record, no families');
}

const answersOf = (dilemmas: Dilemma[]) => dilemmas.flatMap((d) => [d.a, d.b]);
const ALL_DILEMMAS = [...Object.values(DILEMMAS), ...Object.values(CONDITIONS)].flat();
const NEEDS_KIN: RegExp[] = [...Object.values(RETURNS).flat(), ...answersOf(ALL_DILEMMAS).flatMap((a) => (a.back ? [a.back] : []))]
  .filter((moment: ReturnMoment) => moment.needsKin)
  .map((moment) => new RegExp(`^${moment.ask.replace(/\?/g, '\\?').replace(/\{\w+\}/g, '.+')}$`));

/** Nobody acts, or is called on, after they have died or gone. */
function checkTheLiving(families: Map<string, House[]>): void {
  for (const [id, houses] of families) {
    for (const house of houses) {
      const byId = new Map(house.people.map((person) => [person.id, person]));
      for (const person of house.people) {
        const where = `${id} House ${house.surname} ${person.id}`;
        const alive = (other: Person, phase: number) => other.died === null || phase <= other.died;
        const moments = [person.start, person.choice, person.second, person.caught];
        // Someone can act, and be lost later in the same phase.
        for (const moment of moments) assert(!moment || person.died === null || moment.phase <= person.died, `${where}: acts after death`);
        for (const moment of [person.start, person.choice, person.caught]) {
          assert(!moment || person.departed === null || moment.phase <= person.departed, `${where}: acts here after leaving`);
        }

        const parent = person.parentId === null ? undefined : byId.get(person.parentId);
        if (parent) {
          assert(alive(parent, person.born), `${where}: born after a parent's death`);
          assert(parent.departed === null || person.born < parent.departed, `${where}: born after a parent left`);
        }

        const { choice, second } = person;
        if (!choice) continue;
        const kin = choice.kin.personId === undefined ? undefined : byId.get(choice.kin.personId);
        if (kin) {
          assert(kin.born < choice.phase && (kin.died === null || choice.phase <= kin.died), `${where}: called on the dead`);
          assert(kin.departed === null || choice.phase <= kin.departed, `${where}: called on someone gone`);
        }
        if (second && NEEDS_KIN.some((ask) => ask.test(second.ask))) {
          assert(!kin || alive(kin, second.phase), `${where}: ${second.ask} (relative is dead)`);
          assert(!/died|last year|before spring/.test(choice.lost), `${where}: ${second.ask} (relative was lost)`);
        }
      }
    }
  }
}

const strings = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];

/** Every line of content can have its names filled where it can turn up. */
function checkPlaceholders(families: Map<string, House[]>): void {
  for (const text of strings([...families.values()].flat().map((house) => house.people.map((p) => ({ ...p, made: undefined, start: undefined }))))) {
    assert(!/[{}]|undefined/.test(text), `Unfilled text: ${text}`);
  }
  for (const person of [...families.values()].flat().flatMap((house) => house.people)) {
    const held = [...(person.start?.holds.map((h) => h.lasting) ?? []), ...(person.made ? [person.made] : [])];
    for (const { name, truth, first, ways } of held) {
      for (const text of strings([name, truth, first, ways])) assert(!/[{}]|undefined/.test(text), `Unfilled story: ${text}`);
    }
  }

  const base = ['name', 'kin', 'world', 'want', 'thing', 'livelihood'];
  const extra: Record<string, string[]> = {
    restless: ['ruler'], freed: ['ruler'], held: ['ruler'], conquest: ['subject'], lost: ['subject'], ally: ['ally'],
  };
  const check = (content: unknown, kind: string, more: string[] = []) => {
    const known = new Set([...base, ...(extra[kind] ?? []), ...more]);
    for (const text of strings(content)) {
      for (const [, key] of text.matchAll(/\{(\w+)\}/g)) assert(known.has(key!), `{${key}} cannot be filled in a ${kind} line: ${text}`);
    }
  };

  // A story is told later with the names it began with, plus the other family.
  for (const [kind, list] of [...Object.entries(DILEMMAS), ...Object.entries(CONDITIONS)]) {
    check(list, kind);
    for (const answer of answersOf(list)) {
      const thing = answer.lasting ? LASTING[answer.lasting] : undefined;
      if (thing) check([thing, CATCHES[thing.type].filter((c) => !strings(c).join().includes('{ally}'))], kind, ['other', 'others']);
      if (thing && kind !== 'ally') assert(thing.type !== 'kin', `${kind}: kin stories need an ally`);
      if (!answer.back) check([RETURNS[answer.estranged ? 'estranged' : answer.flag] ?? []], kind);
    }
  }
  // A childhood is described with no names to hand.
  for (const text of strings([LEGACY, SHAPED])) assert(!/[{}]/.test(text), `Nothing can fill: ${text}`);
}

/** Houses carry on for as long as the record does, without growing without limit. */
function checkHousesContinue(state: GalaxyState, families: Map<string, House[]>): void {
  const kinds = new Set<string>();
  for (const [id, houses] of families) {
    assert(houses.length === 3, `${id}: three houses`);
    for (const house of houses) {
      assert(house.people.at(-1)!.born >= state.phase - 5, `${id}: House ${house.surname} died out`);
      const sizes = new Map<number, number>();
      for (const person of house.people) {
        sizes.set(person.generation, (sizes.get(person.generation) ?? 0) + 1);
        if (person.choice) kinds.add(person.choice.kind);
      }
      assert([...sizes.values()].every((size) => size <= 2), `${id}: a generation of more than two`);
    }
  }
  assert(kinds.size >= 14, `Expected a wide range of moments, got ${[...kinds].join(', ')}`);
}

function main(): void {
  const log = console.log;
  console.log = () => {};
  const state = checkPastHolds();
  const families = everyFamily(state);
  checkRepeatable(state);
  checkSimulationUntouched(state);
  checkTheLiving(families);
  checkPlaceholders(families);
  checkHousesContinue(state, families);
  console.log = log;
  console.log('[PASS] families-smoke');
}

main();
