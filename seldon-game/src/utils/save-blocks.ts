/**
 * A save is split into the present, rewritten every time, and blocks of the past,
 * which stop changing and are then never written again.
 */

import type { SerializedGalaxyState } from './storage';

export const BLOCK_PHASES = 100;
export const DYNASTS_PER_BLOCK = 500;

export type BlockKind = 'history' | 'chronicle' | 'succession' | 'records' | 'dynasts';
export type BlockKey = [BlockKind, number];

export interface SaveBlock {
  kind: BlockKind;
  index: number;
  /** True once nothing more can be added to the block or changed in it. */
  final: boolean;
  data: unknown;
}

/** What the present keeps so that the lists can be put back exactly. */
export interface PresentState extends SerializedGalaxyState {
  historyCounts: Record<string, number>;
  recordCount: number;
}

type Grouped = Array<[string, any[]]>;

export const blockId = (kind: BlockKind, index: number): string => `${kind}:${index}`;

/** Sort one list per world into phase blocks, keeping each list's order. */
function byPhase(lists: Array<[string, any[]]>): Map<number, Grouped> {
  const blocks = new Map<number, Map<string, any[]>>();
  for (const [starId, items] of lists) {
    for (const item of items) {
      const index = Math.floor(item.phase / BLOCK_PHASES);
      let block = blocks.get(index);
      if (!block) blocks.set(index, (block = new Map()));
      let list = block.get(starId);
      if (!list) block.set(starId, (list = []));
      list.push(item);
    }
  }
  return new Map([...blocks].map(([index, block]) => [index, [...block]]));
}

/** Split without changing the state passed in. */
export function splitState(state: SerializedGalaxyState): { present: PresentState; blocks: SaveBlock[] } {
  const blocks: SaveBlock[] = [];
  const phaseBlock = (kind: BlockKind, index: number, data: unknown): void => {
    blocks.push({ kind, index, final: state.phase >= (index + 1) * BLOCK_PHASES, data });
  };

  const histories = state.stars.map(([id, star]) => [id, star.history ?? []] as [string, any[]]);
  byPhase(histories).forEach((data, index) => phaseBlock('history', index, data));

  const chronicle = Object.entries(state.chronicle ?? {});
  byPhase(chronicle.map(([id, world]) => [id, world.entries])).forEach((data, index) => phaseBlock('chronicle', index, data));

  byPhase(Object.entries(state.dynastySuccessionArchiveByStar ?? {}))
    .forEach((data, index) => phaseBlock('succession', index, data));

  const records = state.dynastySuccessionRecords ?? [];
  byPhase([['', records]]).forEach((data, index) => phaseBlock('records', index, data[0]![1]));

  // Rulers are kept in the order they were added, which the simulation depends on.
  const dynasts = state.dynasts ?? [];
  for (let index = 0; index * DYNASTS_PER_BLOCK < dynasts.length; index++) {
    const data = dynasts.slice(index * DYNASTS_PER_BLOCK, (index + 1) * DYNASTS_PER_BLOCK);
    const final = data.length === DYNASTS_PER_BLOCK && data.every(([, dynast]) => dynast.deathPhase !== undefined);
    blocks.push({ kind: 'dynasts', index, final, data });
  }

  const present: PresentState = {
    ...state,
    stars: state.stars.map(([id, star]) => [id, { ...star, history: [] }]),
    chronicle: state.chronicle && Object.fromEntries(chronicle.map(([id, world]) => [id, { latest: world.latest, entries: [] }])),
    dynastySuccessionArchiveByStar: {},
    dynastySuccessionRecords: [],
    dynasts: [],
    historyCounts: Object.fromEntries(histories.map(([id, items]) => [id, items.length])),
    recordCount: records.length,
  };
  return { present, blocks };
}

/**
 * Put a split save back together. A block may hold older items than the game still
 * keeps in memory, so trimmed lists are cut to the length recorded in the present.
 */
export function joinState(present: PresentState, blocks: Array<Pick<SaveBlock, 'kind' | 'index' | 'data'>>): SerializedGalaxyState {
  const ordered = [...blocks].sort((a, b) => a.index - b.index);
  const gather = (kind: BlockKind): Map<string, any[]> => {
    const result = new Map<string, any[]>();
    for (const block of ordered) {
      if (block.kind !== kind) continue;
      for (const [id, items] of block.data as Grouped) {
        const list = result.get(id);
        if (list) list.push(...items);
        else result.set(id, [...items]);
      }
    }
    return result;
  };
  const concat = (kind: BlockKind): any[] => ordered.filter((block) => block.kind === kind).flatMap((block) => block.data as any[]);
  const last = <T>(items: T[], count: number): T[] => (count > 0 ? items.slice(-count) : []);

  const { historyCounts, recordCount, ...state } = present;
  const histories = gather('history');
  const entries = gather('chronicle');
  return {
    ...state,
    stars: state.stars.map(([id, star]) => [id, { ...star, history: last(histories.get(id) ?? [], historyCounts[id] ?? 0) }]),
    chronicle: state.chronicle && Object.fromEntries(
      Object.entries(state.chronicle).map(([id, world]) => [id, { latest: world.latest, entries: entries.get(id) ?? [] }])
    ),
    dynastySuccessionArchiveByStar: Object.fromEntries(gather('succession')),
    dynastySuccessionRecords: last(concat('records'), recordCount),
    dynasts: concat('dynasts'),
  };
}
