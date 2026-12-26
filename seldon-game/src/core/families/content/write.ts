/** Short forms for writing dilemmas. */

import type { Answer, Axis, Dilemma, Flag, KinGroup, ReturnAnswer, ReturnMoment, Weights } from '../types';

export function dilemma(id: string, ask: string, a: Answer, b: Answer, kin?: KinGroup[]): Dilemma {
  return { id, ask, a, b, ...(kin && { kin }) };
}

export function answer(
  did: string,
  kept: string,
  lost: string,
  weights: Weights,
  flag: Flag,
  back: ReturnMoment,
  more: Partial<Answer> = {},
): Answer {
  return { did, kept, lost, weights, flag, back, ...more };
}

export function back(ask: string, a: ReturnAnswer, b: ReturnAnswer, needsKin = false): ReturnMoment {
  return { ask, a, b, ...(needsKin && { needsKin }) };
}

export function then(did: string, result: string, weights: Weights, axis: Axis, amount: number, seen: string): ReturnAnswer {
  return { did, result, weights, shift: [axis, amount], seen };
}
