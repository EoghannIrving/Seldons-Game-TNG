/** What a person is like, where it came from, and how it leads them to choose. */

import type { SeededRandom } from '../../utils/seed-random';
import { AXES, SHAPED } from './content/people';
import type { Axis, Flag, Leaning, Reason, Sex, Telling, Temperament, Weights } from './types';

const clamp = (value: number) => Math.max(-1, Math.min(1, value));
const AXIS_NAMES = Object.keys(AXES) as Axis[];

export interface Childhood {
  parent?: { sex: Sex; temper: Temperament; changed?: { axis: Axis; delta: number; seen: string } };
  legacy: Flag | null;
  hungryChild: boolean;
  heardOfFreedom: boolean;
  world: Array<[Axis, number, string]>; // what growing up there pushes a person toward
}

/** A person's own chance, half their parent, their childhood and the world they grew up on. */
export function formTemperament(childhood: Childhood, random: SeededRandom): Temperament {
  const { parent, legacy, hungryChild, heardOfFreedom, world } = childhood;
  const who = parent?.sex === 'f' ? 'mother' : 'father';
  const temper = {} as Temperament;

  for (const axis of AXIS_NAMES) {
    const parts: Leaning[] = [{ value: (random.random() - 0.5) * 1.6, why: '' }];
    if (parent?.changed?.axis === axis) {
      parts.push({ value: parent.changed.delta, why: `saw their ${who} ${parent.changed.seen}` });
    }
    if (parent) parts.push({ value: parent.temper[axis].value * 0.5, why: `takes after their ${who}` });
    const shaped = legacy && SHAPED[legacy];
    if (shaped && shaped[0] === axis) parts.push({ value: shaped[1], why: shaped[2] });
    if (axis === 'boldness' && hungryChild) parts.push({ value: -0.6, why: 'remembers being hungry as a child' });
    if (axis === 'principle' && heardOfFreedom) parts.push({ value: 0.4, why: 'grew up hearing talk of freedom' });

    for (const [pushed, amount, why] of world) if (pushed === axis) parts.push({ value: amount, why });

    const value = clamp(parts.reduce((sum, part) => sum + part.value, 0));
    const main = parts
      .filter((part) => part.why && part.value * value > 0)
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))[0];
    temper[axis] = { value, why: main?.why ?? '' };
  }
  return temper;
}

/** Temperament after something has changed them. */
export function changed(temper: Temperament, axis: Axis, delta: number): Temperament {
  return { ...temper, [axis]: { value: clamp(temper[axis].value + delta), why: 'changed by what came back' } };
}

function fit(weights: Weights, temper: Temperament): number {
  return AXIS_NAMES.reduce((sum, axis) => sum + (weights[axis] ?? 0) * temper[axis].value, 0);
}

/** The answer that suits them better wins, with a little chance on top. */
export function choose<A extends { weights: Weights }>(
  a: A,
  b: A,
  temper: Temperament,
  chance: number,
  random: SeededRandom,
): { taken: A; refused: A; reasons: Reason[]; close: boolean } {
  const scoreA = fit(a.weights, temper) + (random.random() - 0.5) * chance;
  const scoreB = fit(b.weights, temper) + (random.random() - 0.5) * chance;
  const [taken, refused] = scoreA >= scoreB ? [a, b] : [b, a];
  const pull = (axis: Axis) => (taken.weights[axis] ?? 0) * temper[axis].value;
  const reasons = AXIS_NAMES.filter((axis) => pull(axis) > 0.1)
    .sort((x, y) => pull(y) - pull(x))
    .slice(0, 2)
    .map((axis) => ({ axis, ...temper[axis] }));
  return { taken, refused, reasons, close: Math.abs(scoreA - scoreB) < 0.4 };
}

/** How a story bends depends on who is telling it. */
export function bend(temper: Temperament, random: SeededRandom): Telling {
  const value = (axis: Axis) => temper[axis].value;
  const pull: Array<[Telling, number]> = [
    ['true', value('principle')],
    ['grand', value('ambition') + value('boldness') * 0.3],
    ['bitter', value('boldness') * 0.5 - value('principle') * 0.6 + 0.3],
    ['hush', -value('boldness')],
    ['rite', value('family') * 0.5 - value('ambition') * 0.6],
  ];
  return pull
    .map(([way, score]): [Telling, number] => [way, score + random.random() * 0.9])
    .sort((a, b) => b[1] - a[1])[0]![0];
}
