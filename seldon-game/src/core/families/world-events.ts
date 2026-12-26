/** What a world did, read from its chronicle, as far as people living there would feel it. */

import type { WorldChronicle, WorldSnapshot } from '../chronicle';
import { EventType } from '../types';
import type { WorldEventKind } from './types';

export interface WorldEvent {
  phase: number;
  kind: WorldEventKind;
  rulerId?: string;
  subjectId?: string;
  allyId?: string;
}

const SOUR_LOYALTY = -0.2;
const EMPTYING_SHARE = 0.97;

export function isRuled(starId: string, rulerId: string | null): rulerId is string {
  return rulerId !== null && rulerId !== starId;
}

/** Each event depends only on the record up to its own phase. */
export function worldEvents(starId: string, world: WorldChronicle): WorldEvent[] {
  const events: WorldEvent[] = [];
  let now: WorldSnapshot | undefined;
  let sour = false;
  let emptying = false;
  let peak = 0;

  for (const entry of world.entries) {
    const before = now;
    now = { ...(before ?? (entry.changes as WorldSnapshot)), ...entry.changes };
    const { phase } = entry;
    const rulerId = isRuled(starId, now.rulerId) ? now.rulerId : undefined;
    const add = (kind: WorldEventKind, names: Partial<WorldEvent> = {}) => events.push({ phase, kind, ...names });

    const unhappy = rulerId !== undefined && now.loyalty <= SOUR_LOYALTY;
    if (unhappy && !sour) add('restless', { rulerId });
    sour = unhappy;

    peak = Math.max(peak, now.population);
    if (now.population >= peak) emptying = false;
    else if (!emptying && now.population < peak * EMPTYING_SHARE) {
      emptying = true;
      add('leaving');
    }

    if (now.darkAge && !before?.darkAge) add('hunger');

    // The first entry describes the world as found, not things that happened to it.
    if (before) {
      if (isRuled(starId, before.rulerId) && rulerId === undefined) add('freed', { rulerId: before.rulerId });
      if (entry.gained?.length) add('conquest', { subjectId: entry.gained[0] });
      if (entry.lost?.length) add('lost', { subjectId: entry.lost[0] });
    }

    for (const event of entry.events ?? []) {
      if (event.type === EventType.Succession) add('newruler');
      if (event.type === EventType.ReformStarted) add('purge');
      if (event.type === EventType.ReformEnded) add('thaw');
      if (event.type === EventType.AllianceBroken && event.otherId) add('ally', { allyId: event.otherId });
    }
  }
  return events;
}
