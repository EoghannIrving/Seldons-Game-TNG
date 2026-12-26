/**
 * Families: ordinary people who live through a world's history.
 *
 * Text carries name placeholders: {world}, {ruler}, {subject}, {ally}, {name}, {kin},
 * {other}/{others} (another family), {thing}, {want} and {livelihood} (from the trade).
 */

import type { GovernmentType, Trait } from '../types';

export type Axis = 'family' | 'principle' | 'boldness' | 'ambition';
export type Weights = Partial<Record<Axis, number>>;
export type Sex = 'f' | 'm';
export type KinRelation = 'husband' | 'wife' | 'mother' | 'father' | 'brother' | 'sister';
export type KinGroup = 'partner' | 'parent' | 'sibling';

/** Something the world did that can force a choice on the people living there. */
export type WorldEventKind =
  | 'restless'
  | 'freed'
  | 'conquest'
  | 'lost'
  | 'hunger'
  | 'purge'
  | 'thaw'
  | 'ally'
  | 'leaving'
  | 'newruler';

/** How things stand on a world, whether or not anything changes. */
export type CircumstanceKind = 'held' | 'free' | 'dark' | 'ruined' | 'learned' | 'unlearned';

/** What makes one world unlike another: how it is governed and what its people are like. */
export type CharacterKind = `${GovernmentType}` | `${Trait}`;

export type ConditionKind = CircumstanceKind | CharacterKind;

export type MomentKind = WorldEventKind | ConditionKind | 'quiet';

export type Flag =
  | 'marked'
  | 'collaborator'
  | 'passedOver'
  | 'office'
  | 'obscure'
  | 'offworld'
  | 'exile'
  | 'sold'
  | 'grief'
  | 'disgraced'
  | 'moved';

export type LastingType =
  | 'debt'
  | 'rule'
  | 'secret'
  | 'harm'
  | 'pride'
  | 'grudge'
  | 'vow'
  | 'rite'
  | 'guilt'
  | 'favour'
  | 'lost'
  | 'kin';

/** How a story is bent by whoever tells it. */
export type Telling = 'true' | 'grand' | 'bitter' | 'hush' | 'rite';

/** A choice that comes back years later. */
export interface ReturnAnswer {
  did: string;
  result: string;
  weights: Weights;
  shift: [Axis, number];
  seen: string; // what a child remembers of it, after "saw their mother ..."
  kinLeaves?: boolean;
}

export interface ReturnMoment {
  ask: string;
  a: ReturnAnswer;
  b: ReturnAnswer;
  /** The relative from the first choice has to be alive. */
  needsKin?: boolean;
  /** Only once the world no longer holds the subject from the first choice. */
  needsSubjectLost?: boolean;
}

export interface Answer {
  did: string;
  kept: string;
  lost: string;
  weights: Weights;
  flag: Flag;
  estranged?: boolean;
  departs?: boolean; // leaves the world for good
  kinDies?: boolean;
  kinLeaves?: boolean; // the relative goes, and is not seen here again
  lasting?: string; // id of what this may leave to the line
  back?: ReturnMoment;
}

export interface Dilemma {
  id: string;
  ask: string;
  /** Which relatives the question makes sense for; any when unset. */
  kin?: KinGroup[];
  a: Answer;
  b: Answer;
}

export interface LastingThing {
  type: LastingType;
  name: string;
  truth: string;
  first: string; // what the children hear
  ways: Record<Exclude<Telling, 'true'>, [string, string]>;
}

export interface CatchAnswer {
  did: string;
  result: string;
  weights: Weights;
  ends: boolean; // finishes it for this line
}

export interface Catch {
  ask: string;
  a: CatchAnswer;
  b: CatchAnswer;
}

export interface Trade {
  id: string;
  work: string;
  want: string;
  thing: string;
  livelihood: string;
  lettered: boolean;
}

export interface Leaning {
  value: number; // -1 to 1
  why: string; // empty when they were born that way
}

export type Temperament = Record<Axis, Leaning>;
export type Reason = Leaning & { axis: Axis };

/** A lasting thing with its names filled in, as it stood when it happened. */
export interface Lasting {
  id: string;
  type: LastingType;
  name: string;
  truth: string;
  first: string;
  ways: LastingThing['ways'];
  originId: string;
  originPhase: number;
  names: Record<string, string>;
}

export interface Held {
  lasting: Lasting;
  distance: number; // generations from the person it happened to
  way: Telling; // how it was told on the way down
  tellerId: string | null; // who bent it
}

export interface Kin {
  name: string;
  relation: KinRelation;
  personId?: string; // when they are someone whose life is followed
}

export interface Choice {
  phase: number;
  kind: MomentKind;
  dilemmaId: string;
  ask: string;
  kin: Kin;
  did: string;
  other: string; // what they did not do
  kept: string;
  lost: string;
  flag: Flag;
  estranged: boolean;
  reasons: Reason[];
  close: boolean;
}

export interface SecondMoment {
  phase: number;
  ask: string;
  did: string;
  result: string;
  seen: string;
  axis: Axis;
  delta: number;
  reasons: Reason[];
  close: boolean;
}

export interface Caught {
  phase: number;
  lastingName: string;
  ask: string;
  did: string;
  result: string;
  ends: boolean;
  reasons: Reason[];
}

/** Who they were when they came of age. */
export interface Start {
  phase: number;
  partner: string;
  trade: Trade;
  lettered: boolean;
  legacy: Flag | null;
  temper: Temperament;
  holds: Held[];
  heirloom: { thing: string; fromId: string | null; hands: number } | null;
}

export interface Person {
  id: string;
  first: string;
  sex: Sex;
  generation: number;
  heir: boolean; // carries the line on; the others' children are not followed
  parentId: string | null;
  born: number;
  died: number | null; // null while living
  departed: number | null;
  start?: Start;
  choice?: Choice;
  second?: SecondMoment;
  caught?: Caught;
  made?: Lasting;
}

export interface House {
  surname: string;
  people: Person[]; // in order of birth
}
