/**
 * One family line, lived forward one moment at a time.
 *
 * The past must never change as the game advances, so:
 * - moments are taken strictly in order, and each sees only what had happened by then;
 * - each moment draws on its own random stream, named after the person and the moment.
 */

import { SeededRandom } from '../../utils/seed-random';
import { worldAt, type WorldChronicle, type WorldSnapshot } from '../chronicle';
import { CONDITIONS } from './content/conditions';
import { DILEMMAS } from './content/dilemmas';
import { GOVERNMENTS } from './content/governments';
import { CATCHES, LASTING } from './content/lasting';
import { BOYS, GIRLS, TRADES, WORLD_UPBRINGING } from './content/people';
import { RETURNS } from './content/returns';
import { TRAITS } from './content/traits';
import { bend, changed, choose, formTemperament } from './temperament';
import { phrase, sentence, type Names } from './text';
import type {
  Answer, CharacterKind, ConditionKind, Dilemma, Held, House, Kin, KinGroup, Lasting, MomentKind, Person,
  ReturnMoment, Sex, Temperament,
} from './types';
import { isRuled, type WorldEvent } from './world-events';

export interface HouseSetting {
  seed: number;
  starId: string;
  world: WorldChronicle;
  events: WorldEvent[];
  nameOf: (starId: string) => string;
  now: number; // only phases before this have happened
  surname: string;
  otherFamilies: string[];
  firstBorn: number;
}

// All in phases, each about seven years.
const COMES_OF_AGE = 3;
const HEIR_BORN = 3; // after the parent's birth
const SECOND_BORN = 4;
const SECOND_CHILD_CHANCE = 0.45;
const RECENT_DILEMMAS = 8;
const RECENT_NAMES = 14;
const HELD_LIMIT = 3;
// From this many generations on, a story may simply not be passed down.
const FADES_AFTER = 3;
const FORGOTTEN_CHANCE = 0.25;

const EVENT_WEIGHT: Record<WorldEvent['kind'], number> = {
  purge: 9, lost: 8, freed: 7, hunger: 6, conquest: 5, restless: 4, ally: 3, thaw: 3, leaving: 2, newruler: 1,
};

const ALL_CONDITIONS: Record<ConditionKind, Dilemma[]> = { ...CONDITIONS, ...GOVERNMENTS, ...TRAITS };
// A world's own character is asked about more often than how things happen to stand.
const CHARACTER_WEIGHT = 2;

/** How a world is governed and what its people are like, as recorded. */
function characterOf(snapshot: WorldSnapshot): CharacterKind[] {
  return [snapshot.government, ...(snapshot.traits ?? [])];
}

/** Order of moments that fall in the same phase, for one generation. */
const enum Step { Birth, Age, Choice, Return, Catch }

interface Life {
  record: Person;
  parent?: Life;
  siblings: Life[];
  diesAt: number;
  temper?: Temperament;
  answer?: Answer;
  event?: { kind: MomentKind; phase: number };
  names?: Names; // as they stood at the first choice
  subjectId?: string;
  kinDied: boolean; // for a relative who is only a name
  endedHold?: string;
}

interface Moment {
  phase: number;
  step: Step;
  life: Life;
}

function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 0x01000193);
  return value >>> 0;
}

export function stream(...parts: Array<string | number>): SeededRandom {
  return new SeededRandom(hash(parts.join('|')));
}

function pick<T>(list: readonly T[], random: SeededRandom): T {
  return list[random.randomInt(0, list.length)]!;
}

export function liveHouse(setting: HouseSetting): House {
  const { seed, starId, world, events, nameOf, now, surname } = setting;
  const lives: Life[] = [];
  const agenda: Moment[] = [];
  const recentDilemmas: string[] = [];
  const recentNames: string[] = [];

  const chance = (life: Life, what: string) => stream(seed, starId, surname, life.record.id, what);
  const later = (a: Moment, b: Moment) =>
    a.phase - b.phase || a.life.record.generation - b.life.record.generation || a.step - b.step ||
    Number(b.life.record.heir) - Number(a.life.record.heir);
  const schedule = (moment: Moment) => {
    if (moment.phase >= now) return;
    const at = agenda.findIndex((other) => later(other, moment) > 0);
    agenda.splice(at < 0 ? agenda.length : at, 0, moment);
  };
  const present = (life: Life, phase: number) =>
    phase < life.diesAt && (life.record.departed === null || phase < life.record.departed);
  const recall = <T>(list: T[], item: T, limit: number) => {
    list.push(item);
    if (list.length > limit) list.shift();
  };

  function newName(sex: Sex, random: SeededRandom): string {
    const pool = sex === 'f' ? GIRLS : BOYS;
    const name = pick(pool.filter((candidate) => !recentNames.includes(candidate)), random);
    recall(recentNames, name, RECENT_NAMES);
    return name;
  }

  function expect(generation: number, heir: boolean, born: number, parent?: Life): void {
    const id = `${generation}${heir ? '' : 'b'}`;
    const record: Person = {
      id, first: '', sex: 'f', generation, heir, parentId: parent?.record.id ?? null,
      born, died: null, departed: null,
    };
    schedule({ phase: born, step: Step.Birth, life: { record, parent, siblings: [], diesAt: Infinity, kinDied: false } });
  }

  function birth(life: Life): void {
    const { record, parent } = life;
    // Nobody is born here to a parent who has gone.
    if (parent && !present(parent, record.born)) return;
    const random = chance(life, 'birth');
    record.sex = random.random() < 0.5 ? 'f' : 'm';
    record.first = newName(record.sex, random);
    life.diesAt = record.born + 8 + random.randomInt(0, 4);
    for (const other of lives) {
      if (parent && other.parent === parent) {
        other.siblings.push(life);
        life.siblings.push(other);
      }
    }
    lives.push(life);
    schedule({ phase: record.born + COMES_OF_AGE, step: Step.Age, life });
  }

  /** What this person hands to a child: the oldest thing they hold and the newest two. */
  function passedBy(life: Life): Held[] {
    const kept = (life.record.start?.holds ?? []).filter((held) => held.lasting.id !== life.endedHold);
    if (life.record.made) kept.push({ lasting: life.record.made, distance: 0, way: 'true', tellerId: null });
    return kept.length > HELD_LIMIT ? [kept[0]!, ...kept.slice(1 - HELD_LIMIT)] : kept;
  }

  function comeOfAge(life: Life, phase: number): void {
    const { record, parent } = life;
    const random = chance(life, 'age');
    const snapshot = worldAt(world, phase)!;
    const legacy = parent?.answer?.flag ?? null;
    // School reaches more children as knowledge rises; disgrace shuts the door.
    const lettered = legacy !== 'disgraced' && (random.random() < (snapshot.learning - 40) / 14 || legacy === 'office');
    const open = TRADES.filter((trade) => lettered || !trade.lettered);
    const upbringing = characterOf(snapshot).map((kind) => WORLD_UPBRINGING[kind]);
    // Work that is common on this world is that much likelier to be taken up.
    const common = upbringing.flatMap((u) => u.trades ?? []);
    const likely = [...open, ...open.filter((trade) => common.includes(trade.id))];
    const inherited = open.find((trade) => trade.id === parent?.record.start?.trade.id);
    const trade = inherited && random.random() < 0.4 ? inherited : pick(likely, random);

    const second = parent?.record.second;
    life.temper = formTemperament({
      parent: parent?.temper && {
        sex: parent.record.sex,
        temper: parent.temper,
        changed: second && { axis: second.axis, delta: second.delta, seen: second.seen },
      },
      legacy,
      hungryChild: events.some((e) => e.kind === 'hunger' && e.phase >= record.born && e.phase <= record.born + 2),
      heardOfFreedom: events.some((e) => e.kind === 'freed' && e.phase >= record.born && e.phase <= phase),
      world: upbringing.map((u) => u.push),
    }, chance(life, 'temper'));

    const remembered = (parent ? passedBy(parent) : []).filter((held) =>
      held.distance < FADES_AFTER || chance(life, `remembers ${held.lasting.id}`).random() >= FORGOTTEN_CHANCE);
    const holds = remembered.map((held): Held => {
      const distance = held.distance + 1;
      if (distance !== 2) return { ...held, distance };
      return { ...held, distance, way: bend(parent!.temper!, chance(life, `told ${held.lasting.id}`)), tellerId: parent!.record.id };
    });

    const owned = parent?.record.start?.heirloom;
    let heirloom = null;
    if (record.heir && owned && parent!.answer?.flag !== 'sold') {
      heirloom = { thing: owned.thing, fromId: parent!.record.id, hands: owned.hands + 1 };
    } else if (!parent || random.random() < 0.15) {
      heirloom = { thing: trade.thing, fromId: null, hands: 1 };
    }

    const partner = newName(record.sex === 'f' ? 'm' : 'f', random);
    record.start = { phase, partner, trade, lettered, legacy, temper: life.temper, holds, heirloom };

    schedule({ phase: record.born + 4 + random.randomInt(0, 3), step: Step.Choice, life });
    if (holds.length && random.random() < 0.65) {
      schedule({ phase: record.born + 5 + random.randomInt(0, 2), step: Step.Catch, life });
    }
    if (record.heir) {
      const generation = record.generation + 1;
      expect(generation, true, record.born + HEIR_BORN, life);
      if (random.random() < SECOND_CHILD_CHANCE) expect(generation, false, record.born + SECOND_BORN, life);
    }
  }

  /** Relatives who could be caught up in a choice. */
  function relatives(life: Life, phase: number): Array<{ group: KinGroup; kin: () => Kin }> {
    const { record, parent, siblings } = life;
    const list: Array<{ group: KinGroup; kin: () => Kin }> = [];
    const followed = (other: Life, f: Kin['relation'], m: Kin['relation']): Kin =>
      ({ name: other.record.first, relation: other.record.sex === 'f' ? f : m, personId: other.record.id });

    list.push({ group: 'partner', kin: () => ({ name: record.start!.partner, relation: record.sex === 'f' ? 'husband' : 'wife' }) });
    if (parent && present(parent, phase)) list.push({ group: 'parent', kin: () => followed(parent, 'mother', 'father') });
    const sibling = siblings.find((other) => present(other, phase));
    if (sibling) {
      list.push({ group: 'sibling', kin: () => followed(sibling, 'sister', 'brother') });
    } else if (!siblings.length) {
      list.push({
        group: 'sibling',
        kin: () => {
          const random = chance(life, 'sibling');
          const sex: Sex = random.random() < 0.5 ? 'f' : 'm';
          return { name: newName(sex, random), relation: sex === 'f' ? 'sister' : 'brother' };
        },
      });
    }
    return list;
  }

  function conditionsAt(snapshot: WorldSnapshot): ConditionKind[] {
    const kinds: ConditionKind[] = [isRuled(starId, snapshot.rulerId) ? 'held' : 'free', ...characterOf(snapshot)];
    if (snapshot.darkAge) kinds.push('dark');
    if (snapshot.damage > 0.35) kinds.push('ruined');
    kinds.push(snapshot.learning < 40 ? 'unlearned' : 'learned');
    return kinds;
  }

  /** A choice can take the relative away for good, whether or not their life is followed. */
  function affect(life: Life, kin: Kin, phase: number, dies: boolean, leaves: boolean): void {
    const other = lives.find((l) => l.record.id === kin.personId);
    if (dies) {
      if (other) other.diesAt = Math.min(other.diesAt, phase);
      else life.kinDied = true;
    }
    if (leaves && other) other.record.departed ??= phase;
  }

  function decide(life: Life, phase: number): void {
    if (!present(life, phase)) return;
    const { record, parent } = life;
    const random = chance(life, 'choice');
    const snapshot = worldAt(world, phase)!;
    const kin = relatives(life, phase);
    const possible = (list: Dilemma[]) =>
      list.filter((d) => kin.some((relative) => !d.kin || d.kin.includes(relative.group)));
    const fresh = (list: Dilemma[]) => possible(list).filter((d) => !recentDilemmas.includes(d.id));

    // Something the world did while they were grown, or else what living there is like.
    const open = events
      .filter((e) => e.phase >= record.born + COMES_OF_AGE && e.phase <= phase)
      .filter((e) => !(parent?.event?.kind === e.kind && parent.event.phase === e.phase))
      .filter((e) => fresh(DILEMMAS[e.kind]).length)
      .map((e) => ({ e, score: EVENT_WEIGHT[e.kind] + random.random() * 6 }))
      .sort((a, b) => b.score - a.score);
    const event = random.random() < 0.8 ? open[0]?.e : undefined;

    let kind: MomentKind = 'quiet';
    let options = fresh(DILEMMAS.quiet);
    const ids: Partial<WorldEvent> = event ?? {};
    let rulerId = ids.rulerId;
    if (event) {
      kind = event.kind;
      options = fresh(DILEMMAS[event.kind]);
    } else {
      const own: ConditionKind[] = characterOf(snapshot);
      const around = conditionsAt(snapshot)
        .filter((c) => fresh(ALL_CONDITIONS[c]).length)
        .flatMap((c) => (own.includes(c) ? Array<ConditionKind>(CHARACTER_WEIGHT).fill(c) : [c]));
      if (around.length && random.random() < 0.85) {
        kind = pick(around, random);
        options = fresh(ALL_CONDITIONS[kind as ConditionKind]);
      }
      if (isRuled(starId, snapshot.rulerId)) rulerId = snapshot.rulerId;
    }
    if (!options.length) options = possible(DILEMMAS.quiet);

    const dilemma = pick(options, random);
    recall(recentDilemmas, dilemma.id, RECENT_DILEMMAS);
    const relative = pick(kin.filter((r) => !dilemma.kin || dilemma.kin.includes(r.group)), random).kin();
    const trade = record.start!.trade;
    const names: Names = {
      name: record.first, kin: relative.name, world: nameOf(starId),
      want: trade.want, thing: trade.thing, livelihood: trade.livelihood,
    };
    if (rulerId) names['ruler'] = nameOf(rulerId);
    if (ids.subjectId) names['subject'] = nameOf(ids.subjectId);
    if (ids.allyId) names['ally'] = nameOf(ids.allyId);

    const { taken, refused, reasons, close } = choose(dilemma.a, dilemma.b, life.temper!, 0.3, random);
    life.answer = taken;
    life.event = { kind, phase: event?.phase ?? phase };
    life.names = names;
    life.subjectId = ids.subjectId;
    record.choice = {
      phase, kind, dilemmaId: dilemma.id, kin: relative, reasons, close,
      ask: sentence(dilemma.ask, names),
      did: sentence(taken.did, names),
      other: sentence(refused.did, names),
      kept: phrase(taken.kept, names),
      lost: phrase(taken.lost, names),
      flag: taken.flag,
      estranged: taken.estranged ?? false,
    };

    if (taken.departs) record.departed = phase;
    affect(life, relative, phase, taken.kinDies ?? false, taken.kinLeaves ?? false);
    if (taken.lasting && random.random() < 0.8) record.made = lasting(life, taken.lasting, phase);

    schedule({ phase: phase + 2 + random.randomInt(0, 2), step: Step.Return, life });
  }

  function lasting(life: Life, id: string, phase: number): Lasting {
    const thing = LASTING[id]!;
    const other = pick(setting.otherFamilies, chance(life, 'other family'));
    const names: Names = { ...life.names!, other, others: `${other}s` };
    const fill = (pair: [string, string]): [string, string] => [sentence(pair[0], names), sentence(pair[1], names)];
    return {
      id: `${id} ${life.record.id}`,
      type: thing.type,
      name: sentence(thing.name, names),
      truth: sentence(thing.truth, names),
      first: sentence(thing.first, names),
      ways: { grand: fill(thing.ways.grand), bitter: fill(thing.ways.bitter), hush: fill(thing.ways.hush), rite: fill(thing.ways.rite) },
      originId: life.record.id,
      originPhase: phase,
      names,
    };
  }

  /** Years later the first choice comes back, and may change them. */
  function comeBack(life: Life, phase: number): void {
    const { record } = life;
    // Someone who has left can still be reached by it.
    if (phase >= life.diesAt) return;
    const answer = life.answer!;
    const choice = record.choice!;
    const listed = answer.back ? [answer.back] : RETURNS[answer.estranged ? 'estranged' : answer.flag] ?? [];
    const relative = lives.find((l) => l.record.id === choice.kin.personId);
    const kinAlive = relative ? phase < relative.diesAt : !life.kinDied;
    const stillHeld = life.subjectId !== undefined && worldAt(world, phase)!.subjectIds.includes(life.subjectId);
    const possible = listed.filter((m: ReturnMoment) => (!m.needsKin || kinAlive) && (!m.needsSubjectLost || !stillHeld));
    if (!possible.length) return;

    const random = chance(life, 'return');
    const unused = possible.filter((m) => !recentDilemmas.includes(m.ask));
    const moment = pick(unused.length ? unused : possible, random);
    recall(recentDilemmas, moment.ask, RECENT_DILEMMAS);
    const names = life.names!;
    const { taken, reasons, close } = choose(moment.a, moment.b, life.temper!, 0.4, random);
    const [axis, delta] = taken.shift;
    affect(life, choice.kin, phase, false, taken.kinLeaves ?? false);
    record.second = {
      phase, axis, delta, reasons, close,
      ask: sentence(moment.ask, names),
      did: sentence(taken.did, names),
      result: sentence(taken.result, names),
      seen: phrase(taken.seen, names),
    };
  }

  /** The oldest thing they carry catches up with them. */
  function caught(life: Life, phase: number): void {
    const { record } = life;
    if (!present(life, phase)) return;
    const oldest = [...record.start!.holds].sort((a, b) => b.distance - a.distance)[0]!;
    const random = chance(life, 'catch');
    const found = pick(CATCHES[oldest.lasting.type], random);
    const second = record.second;
    const temper = second ? changed(life.temper!, second.axis, second.delta) : life.temper!;
    const { taken, reasons } = choose(found.a, found.b, temper, 0.5, random);
    const names = oldest.lasting.names;
    record.caught = {
      phase, reasons,
      lastingName: oldest.lasting.name,
      ask: sentence(found.ask, names),
      did: sentence(taken.did, names),
      result: sentence(taken.result, names),
      ends: taken.ends,
    };
    if (taken.ends) life.endedHold = oldest.lasting.id;
  }

  const steps: Record<Step, (life: Life, phase: number) => void> = {
    [Step.Birth]: birth,
    [Step.Age]: comeOfAge,
    [Step.Choice]: decide,
    [Step.Return]: comeBack,
    [Step.Catch]: caught,
  };

  expect(0, true, setting.firstBorn);
  for (let moment = agenda.shift(); moment; moment = agenda.shift()) {
    steps[moment.step](moment.life, moment.phase);
  }

  for (const life of lives) life.record.died = life.diesAt < now ? life.diesAt : null;
  return { surname, people: lives.map((life) => life.record) };
}
