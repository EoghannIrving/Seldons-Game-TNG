import { isDeepStrictEqual } from 'node:util';
import { Galaxy } from '../src/core/galaxy';
import { GalaxyShape, GalaxyState } from '../src/core/types';
import { BLOCK_PHASES, blockId, SaveBlock } from '../src/utils/save-blocks';
import { SaveRepositoryV2Impl } from '../src/utils/save-repository-v2';
import { SaveScheduler } from '../src/utils/save-scheduler';
import { serializeGalaxyState } from '../src/utils/storage';
import { ArchiveStorageAdapter, GameSaveV2, SaveManifestV2, SplitWrite } from '../src/utils/storage-v2';

const SEED = 77;
const GAME = 'test';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

const legacyKeys = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => legacyKeys.get(key) ?? null,
    setItem: (key: string, value: string) => void legacyKeys.set(key, value),
    removeItem: (key: string) => void legacyKeys.delete(key),
  },
});

/** Stands in for IndexedDB: values are copied in and out, as the browser does. */
class MemoryStore {
  readonly id = 'indexeddb' as const;
  manifest: SaveManifestV2 | null = null;
  save: GameSaveV2 | null = null;
  blocks = new Map<string, SaveBlock>();
  writes = new Map<string, number>();

  async readManifest() { return structuredClone(this.manifest); }
  async readGameSave() { return structuredClone(this.save); }
  async writeGameSave(save: GameSaveV2) { this.save = structuredClone(save); }
  async deleteSave() { this.manifest = null; this.save = null; this.blocks.clear(); }
  async writeSplitSave(build: () => SplitWrite) {
    const { manifest, save, blocks } = build();
    this.manifest = structuredClone(manifest);
    this.save = structuredClone(save);
    for (const block of blocks) {
      const id = blockId(block.kind, block.index);
      this.blocks.set(id, structuredClone(block));
      this.writes.set(id, (this.writes.get(id) ?? 0) + 1);
    }
  }
  async readBlocks(_gameId: string, keys: Array<[SaveBlock['kind'], number]>) {
    return keys.flatMap(([kind, index]) => {
      const block = this.blocks.get(blockId(kind, index));
      return block ? [structuredClone(block)] : [];
    });
  }
}

const repository = (store: MemoryStore) =>
  new SaveRepositoryV2Impl(store as unknown as ArchiveStorageAdapter, new MemoryStore() as unknown as ArchiveStorageAdapter);

function build(): Galaxy {
  return new Galaxy({ seed: SEED, starCount: 120, interactionFactor: 10, shape: GalaxyShape.Random, width: 47, height: 32 });
}

const comparable = (state: GalaxyState) => JSON.parse(JSON.stringify(serializeGalaxyState(state)));

function assertSame(expected: GalaxyState, actual: GalaxyState, label: string): void {
  const a = comparable(expected);
  const b = comparable(actual);
  const differing = Object.keys({ ...a, ...b }).filter((key) => !isDeepStrictEqual(a[key], b[key]));
  assert(differing.length === 0, `${label}: differs in ${differing.join(', ')}`);
}

async function advanceAndSave(galaxy: Galaxy, saver: SaveRepositoryV2Impl, to: number, every: number): Promise<void> {
  while (galaxy.state.phase < to) {
    galaxy.advancePhase();
    if (galaxy.state.phase % every === 0 || galaxy.state.phase === to) {
      await saver.savePlayableState(GAME, galaxy.state, SEED);
    }
  }
}

async function loadGalaxy(saver: SaveRepositoryV2Impl): Promise<Galaxy> {
  const state = await saver.loadPlayableState(GAME);
  assert(state, 'Expected a save');
  const galaxy = new Galaxy(state.config);
  galaxy.state = state;
  return galaxy;
}

async function checkSplitSaves(): Promise<void> {
  const store = new MemoryStore();
  const saver = repository(store);
  const galaxy = build();
  legacyKeys.set('seldons-game-save', 'stale copy');
  await advanceAndSave(galaxy, saver, 450, 7);
  assert(!legacyKeys.has('seldons-game-save'), 'The old whole copy should be removed');

  const reloader = repository(store);
  const loaded = await loadGalaxy(reloader);
  assertSame(galaxy.state, loaded.state, 'Loaded game');

  // Carrying on after a reload matches, and finished blocks are left alone.
  const written = new Map(store.writes);
  await advanceAndSave(loaded, reloader, 650, 7);
  for (let index = 0; (index + 1) * BLOCK_PHASES <= 400; index++) {
    for (const kind of ['history', 'chronicle', 'succession'] as const) {
      const id = blockId(kind, index);
      assert(store.writes.get(id) === written.get(id), `Finished block ${id} was written again`);
    }
  }
  while (galaxy.state.phase < 650) galaxy.advancePhase();
  assertSame(galaxy.state, loaded.state, 'Run continued after loading');
  assertSame(galaxy.state, (await loadGalaxy(repository(store))).state, 'Second load');

  // The store keeps events that the game has since trimmed from memory.
  const kept = [...store.blocks.values()]
    .filter((block) => block.kind === 'history')
    .flatMap((block) => block.data as Array<[string, unknown[]]>)
    .reduce((sum, [, events]) => sum + events.length, 0);
  const inMemory = [...galaxy.state.stars.values()].reduce((sum, star) => sum + star.history.length, 0);
  assert(kept > inMemory, `Expected older events to be kept (${kept} stored, ${inMemory} in memory)`);

  // A save made after rewinding, then loaded, is the rewound game.
  assert(loaded.goToPhase(520), 'Expected a snapshot to rewind to');
  await reloader.savePlayableState(GAME, loaded.state, SEED);
  assertSame(loaded.state, (await loadGalaxy(repository(store))).state, 'Rewound save');
  await advanceAndSave(loaded, reloader, 650, 7);
  assertSame(galaxy.state, loaded.state, 'Replayed after rewind');
  assertSame(galaxy.state, (await loadGalaxy(repository(store))).state, 'Load after replay');

  // A save with a block missing is reported, not silently loaded in part.
  store.blocks.delete('chronicle:1');
  await assertRejects(repository(store).loadPlayableState(GAME), 'A missing block should fail the load');
}

async function assertRejects(promise: Promise<unknown>, message: string): Promise<void> {
  try {
    await promise;
  } catch {
    return;
  }
  throw new Error(message);
}

/** A whole save from before the split still loads. */
async function checkWholeSave(): Promise<void> {
  const store = new MemoryStore();
  const galaxy = build();
  for (let i = 0; i < 40; i++) galaxy.advancePhase();
  await store.writeGameSave({ schemaVersion: 2, gameId: GAME, currentPhase: 40, rngState: SEED, galaxyState: serializeGalaxyState(galaxy.state) });
  assertSame(galaxy.state, (await loadGalaxy(repository(store))).state, 'Whole save');
}

async function checkScheduler(): Promise<void> {
  let time = 0;
  let saves = 0;
  let running = 0;
  let release = () => {};
  const scheduler = new SaveScheduler(async () => {
    assert(++running === 1, 'Two saves at once');
    saves++;
    await new Promise<void>((resolve) => (release = resolve));
    running--;
  }, 5000, () => time);

  scheduler.tick();
  assert(saves === 0, 'Nothing to save yet');
  scheduler.markDirty();
  scheduler.tick();
  scheduler.markDirty();
  time = 6000;
  scheduler.tick();
  assert(saves === 1, 'A second save started while one was running');
  const flushed = scheduler.flush();
  release();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert(saves === 2, 'Flush should save what changed during the first save');
  release();
  await flushed;
  scheduler.markDirty();
  time = 7000;
  scheduler.tick();
  assert(saves === 2, 'Saved again too soon');
}

async function main(): Promise<void> {
  const log = console.log;
  const warn = console.warn;
  console.log = () => {};
  console.warn = () => {};
  await checkSplitSaves();
  await checkWholeSave();
  await checkScheduler();
  console.log = log;
  console.warn = warn;
  console.log('[PASS] save-split-smoke');
}

main().catch((error) => {
  process.stderr.write(`${error.stack}\n`);
  process.exit(1);
});
