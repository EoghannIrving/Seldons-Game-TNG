import { Galaxy } from '../src/core/galaxy';
import { GalaxyShape } from '../src/core/types';
import {
  buildFamiliesPaneHtml, DEFAULT_FAMILIES_VIEW, familiesPaneData, WINDOW_PHASES,
} from '../src/ui/encyclopedia/encyclopedia-families-pane';
import { escapeHtml } from '../src/ui/encyclopedia/encyclopedia-text-search';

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

const clean = (html: string, where: string) =>
  assert(!/undefined|NaN|\[object|\{[a-z]+\}/.test(html), `${where}: ${/.{0,60}(undefined|NaN|\[object|\{[a-z]+\}).{0,60}/.exec(html)?.[0]}`);

/** Every world, every house, every person on screen has a chart and a card that reads. */
function checkEveryWorld(galaxy: Galaxy): void {
  let threadsFollowed = 0;
  for (const id of galaxy.state.stars.keys()) {
    const data = familiesPaneData(galaxy.state, id);
    for (const [houseIndex, house] of data.houses.entries()) {
      const view = { ...DEFAULT_FAMILIES_VIEW, starId: id, houseIndex };
      const html = buildFamiliesPaneHtml(data, view);
      clean(html, `${id} ${house.surname}`);
      assert(html.includes('<svg class="families-chart"'), `${id}: no chart`);

      const onScreen = [...html.matchAll(/<g class="families-life[^"]*" data-families-person="([^"]+)"/g)].map((m) => m[1]!);
      assert(onScreen.length >= 3, `${id} ${house.surname}: hardly anyone on screen`);
      for (const personId of onScreen) {
        const person = house.people.find((p) => p.id === personId)!;
        assert(person.born <= galaxy.state.phase && (person.died ?? Infinity) > galaxy.state.phase - WINDOW_PHASES, `${id}: off screen`);
        const card = buildFamiliesPaneHtml(data, { ...view, personId });
        clean(card, `${id} ${house.surname} ${personId}`);
        assert(card.includes(`<h4>${person.first} ${house.surname}</h4>`), `${id} ${personId}: wrong card`);
        if (person.choice) assert(card.includes(escapeHtml(person.choice.ask)), `${id} ${personId}: choice missing`);
      }

      const thread = /data-families-thread="([^"]+)"/.exec(html)?.[1];
      if (thread) {
        const followed = buildFamiliesPaneHtml(data, { ...view, threadId: thread });
        clean(followed, `${id} thread ${thread}`);
        assert(followed.includes('class="families-thread"') && followed.includes('carries'), `${id}: thread not followed`);
        threadsFollowed += 1;
      }
    }
  }
  assert(threadsFollowed > 100, `Expected threads to follow, got ${threadsFollowed}`);
}

function checkPagingAndEmpty(galaxy: Galaxy): void {
  const id = [...galaxy.state.stars.keys()][0]!;
  const data = familiesPaneData(galaxy.state, id);
  const earlier = buildFamiliesPaneHtml(data, { ...DEFAULT_FAMILIES_VIEW, starId: id, endPhase: 100 });
  assert(earlier.includes(`Phases ${100 - WINDOW_PHASES} to 100`), 'Should show the earlier stretch');
  const beforeRecord = buildFamiliesPaneHtml(data, { ...DEFAULT_FAMILIES_VIEW, starId: id, endPhase: -500 });
  assert(beforeRecord.includes(`to ${WINDOW_PHASES}</span>`), 'Should stop at the start of the record');
  clean(earlier + beforeRecord, 'paging');

  assert(buildFamiliesPaneHtml(familiesPaneData(galaxy.state, null), DEFAULT_FAMILIES_VIEW).includes('Choose a world'), 'No world chosen');
  const fresh = build();
  assert(buildFamiliesPaneHtml(familiesPaneData(fresh.state, id), DEFAULT_FAMILIES_VIEW).includes('Let time run'), 'Nothing recorded');
}

function main(): void {
  const log = console.log;
  console.log = () => {};
  const galaxy = build();
  for (let i = 0; i < PHASES; i++) galaxy.advancePhase();
  checkEveryWorld(galaxy);
  checkPagingAndEmpty(galaxy);
  console.log = log;
  console.log('[PASS] families-pane-smoke');
}

main();
