import { isDeepStrictEqual } from 'node:util';
import { Galaxy } from '../src/core/galaxy';
import { worldAt } from '../src/core/chronicle';
import { GalaxyShape } from '../src/core/types';
import { deserializeSerializedGalaxyState, serializeGalaxyState } from '../src/utils/storage';

const SEED = 42;
const PHASES = 300;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function build(): Galaxy {
  return new Galaxy({ seed: SEED, starCount: 120, interactionFactor: 10, shape: GalaxyShape.Random, width: 47, height: 32 });
}

/** After every phase, the latest record matches each world, within the recording steps. */
function checkRecordFollowsWorlds(galaxy: Galaxy): void {
  for (let i = 0; i < PHASES; i++) {
    galaxy.advancePhase();
    for (const star of galaxy.state.stars.values()) {
      const latest = galaxy.state.chronicle![star.id]!.latest;
      const where = `${star.name} at phase ${galaxy.state.phase}`;
      assert(latest.rulerId === star.ruler, `${where}: ruler`);
      assert(latest.darkAge === star.darkAge, `${where}: dark age`);
      assert(latest.government === star.governmentType, `${where}: government`);
      assert(isDeepStrictEqual(latest.traits, [...star.traits].sort()), `${where}: traits`);
      assert(Math.abs(latest.learning - star.administrativeTech) <= 6, `${where}: learning`);
      assert(Math.abs(latest.damage - star.infrastructureDamage) <= 0.17, `${where}: damage`);
      assert(Math.abs(latest.loyalty - star.loyalty) <= 0.32, `${where}: loyalty`);
      assert(Math.abs(latest.population - star.population) <= latest.population * 0.101 + 1, `${where}: population`);
      const subjects = star.ruler === star.id ? star.subjects.filter((id) => id !== star.id).sort() : [];
      assert(isDeepStrictEqual(latest.subjectIds, subjects), `${where}: subjects`);
    }
  }
}

/** Reading back the log gives what was recorded at the time. */
function checkPastCanBeRead(galaxy: Galaxy): void {
  const watched = [...galaxy.state.stars.keys()].slice(0, 20);
  const seen = new Map<string, unknown>();
  const fresh = build();
  for (let i = 0; i < PHASES; i++) {
    fresh.advancePhase();
    if (i % 25 === 0) {
      for (const id of watched) seen.set(`${id}@${i}`, structuredClone(fresh.state.chronicle![id]!.latest));
    }
  }
  for (const [key, expected] of seen) {
    const [id, phase] = key.split('@') as [string, string];
    assert(isDeepStrictEqual(worldAt(galaxy.state.chronicle![id]!, Number(phase)), expected), `Past differs for ${key}`);
  }
}

/** A save made before the chronicle existed starts its record where it is loaded. */
function checkOlderSave(galaxy: Galaxy): void {
  const saved = serializeGalaxyState(galaxy.state);
  delete saved.chronicle;
  const loaded = build();
  loaded.state = deserializeSerializedGalaxyState(JSON.parse(JSON.stringify(saved)));
  const startPhase = loaded.state.phase;
  loaded.advancePhase();
  const records = Object.values(loaded.state.chronicle ?? {});
  assert(records.length === loaded.state.stars.size, 'Every world should have a record');
  assert(records.every((world) => world.entries[0]!.phase === startPhase), 'Records should start at the load point');
}

function main(): void {
  const galaxy = build();
  checkRecordFollowsWorlds(galaxy);
  checkPastCanBeRead(galaxy);
  checkOlderSave(galaxy);
  console.log('[PASS] chronicle-smoke');
}

main();
