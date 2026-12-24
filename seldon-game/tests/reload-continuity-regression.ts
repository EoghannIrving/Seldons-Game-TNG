import { isDeepStrictEqual } from 'node:util';
import { Galaxy } from '../src/core/galaxy';
import { GalaxyConfig, GalaxyShape } from '../src/core/types';
import { deserializeSerializedGalaxyState, serializeGalaxyState } from '../src/utils/storage';

const SEED = 77;
const RELOAD_PHASE = 30;
const END_PHASE = 120;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function buildConfig(): GalaxyConfig {
  return {
    seed: SEED,
    starCount: 200,
    interactionFactor: 10,
    shape: GalaxyShape.Random,
    width: 31,
    height: 21,
    tierDistribution: {
      major: 0.05,
      regional: 0.2,
    },
  };
}

function advanceTo(galaxy: Galaxy, phase: number): void {
  while (galaxy.state.phase < phase) {
    galaxy.advancePhase();
  }
}

/** Save and load the same way the app does (see hydrateGalaxyFromSave in main.ts). */
function reload(galaxy: Galaxy): Galaxy {
  const saved = JSON.stringify(serializeGalaxyState(galaxy.state));
  const state = deserializeSerializedGalaxyState(JSON.parse(saved));
  const loaded = new Galaxy(state.config);
  loaded.state = state;
  return loaded;
}

/** Normalised through JSON, so only what a save can hold is compared. */
function comparable(galaxy: Galaxy): Record<string, unknown> {
  return JSON.parse(JSON.stringify(serializeGalaxyState(galaxy.state)));
}

function assertSameHistory(expected: Galaxy, actual: Galaxy, label: string): void {
  const a = comparable(expected);
  const b = comparable(actual);
  const differing = Object.keys({ ...a, ...b }).filter((key) => !isDeepStrictEqual(a[key], b[key]));
  assert(differing.length === 0, `${label}: differs from the continuous run in ${differing.join(', ')}`);
}

function main(): void {
  const continuous = new Galaxy(buildConfig());
  advanceTo(continuous, END_PHASE);

  // A second galaxy advanced in the same process must not be affected by the first.
  const interrupted = new Galaxy(buildConfig());
  advanceTo(interrupted, RELOAD_PHASE);

  // Creating and running an unrelated galaxy must not disturb a game in progress.
  advanceTo(new Galaxy(buildConfig()), RELOAD_PHASE);

  const loaded = reload(interrupted);
  advanceTo(loaded, END_PHASE);
  assertSameHistory(continuous, loaded, 'Reloaded run');

  // Timeline rewind restores a snapshot and replays it, which must also match.
  assert(continuous.goToPhase(RELOAD_PHASE), 'Expected a snapshot to rewind to');
  advanceTo(continuous, END_PHASE);
  assertSameHistory(loaded, continuous, 'Rewound run');

  console.log('[PASS] reload-continuity-regression');
}

main();
