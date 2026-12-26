/** The Families tab: lives on one world against its history, and a card for each person. */

import { worldAt, type WorldChronicle } from '../../core/chronicle';
import { familiesOf, type House, type Lasting, type Person, type Held } from '../../core/families';
import { AXES, LEGACY, TOLD } from '../../core/families/content/people';
import { isRuled, worldEvents, type WorldEvent } from '../../core/families/world-events';
import type { GalaxyState } from '../../core/types';
import { escapeHtml } from './encyclopedia-text-search';

export interface FamiliesView {
  /** The world the rest of this refers to. */
  starId: string | null;
  houseIndex: number;
  personId: string | null;
  threadId: string | null;
  /** Last phase on screen; null follows the present. */
  endPhase: number | null;
}

export const DEFAULT_FAMILIES_VIEW: FamiliesView = { starId: null, houseIndex: 0, personId: null, threadId: null, endPhase: null };

/** About 250 years. */
export const WINDOW_PHASES = 36;
const PAGE_PHASES = WINDOW_PHASES / 2;
const THREAD_LIMIT = 8;

const CHART_WIDTH = 1000;
const LABEL_WIDTH = 110;
const ROW_HEIGHT = 22;
const HEAD_HEIGHT = 40;

export interface FamiliesPaneData {
  starId: string | null;
  state: GalaxyState;
  houses: House[];
}

interface Window {
  start: number;
  end: number;
  first: number; // where the world's record begins
}

function ordinal(n: number): string {
  const teens = n % 100 >= 11 && n % 100 <= 13;
  return `${n}${teens ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

const sentenceCase = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function windowFor(world: WorldChronicle, now: number, view: FamiliesView): Window {
  const first = world.entries[0]!.phase;
  const earliest = Math.min(now, first + WINDOW_PHASES);
  const end = Math.max(earliest, Math.min(now, view.endPhase ?? now));
  return { start: Math.max(first - 3, end - WINDOW_PHASES), end, first };
}

function eventLabel(event: WorldEvent, nameOf: (id: string) => string): string {
  switch (event.kind) {
    case 'restless': return `Unrest against ${nameOf(event.rulerId!)}`;
    case 'freed': return `Breaks from ${nameOf(event.rulerId!)}`;
    case 'conquest': return `Takes ${nameOf(event.subjectId!)}`;
    case 'lost': return `Loses ${nameOf(event.subjectId!)}`;
    case 'ally': return `Alliance with ${nameOf(event.allyId!)} ends`;
    case 'hunger': return 'Hard years';
    case 'purge': return 'Purge of officials';
    case 'thaw': return 'The purge ends';
    case 'leaving': return 'People begin to leave';
    case 'newruler': return 'New leader';
  }
}

const inWindow = (person: Person, window: Window) =>
  person.born <= window.end && (person.died ?? Infinity) > window.start;

/** What this person was told, or knows at first hand. */
function toldTo(held: Held): string {
  const { lasting, distance, way } = held;
  if (distance === 1 || way === 'true') return lasting.first;
  return lasting.ways[way][Math.min(distance, 3) - 2]!;
}

interface Thread {
  lasting: Lasting;
  reach: number; // generations it has been carried
}

function threadsAmong(people: Person[]): Thread[] {
  const threads = new Map<string, Thread>();
  const see = (lasting: Lasting, distance: number) => {
    const known = threads.get(lasting.id);
    if (!known) threads.set(lasting.id, { lasting, reach: distance });
    else known.reach = Math.max(known.reach, distance);
  };
  for (const person of people) {
    person.start?.holds.forEach((held) => see(held.lasting, held.distance));
    if (person.made) see(person.made, 0);
  }
  return [...threads.values()]
    .filter((thread) => thread.reach > 0)
    .sort((a, b) => b.reach - a.reach || b.lasting.originPhase - a.lasting.originPhase)
    .slice(0, THREAD_LIMIT);
}

const carries = (person: Person, threadId: string) =>
  person.made?.id === threadId || (person.start?.holds.some((held) => held.lasting.id === threadId) ?? false);

function chartHtml(data: FamiliesPaneData, house: House, window: Window, view: FamiliesView, selected: Person | undefined): string {
  const world = data.state.chronicle![data.starId!]!;
  const nameOf = (id: string) => data.state.stars.get(id)?.name ?? id;
  const people = house.people.filter((person) => inWindow(person, window));
  const height = HEAD_HEIGHT + people.length * ROW_HEIGHT + 6;
  const span = Math.max(1, window.end - window.start);
  const x = (phase: number) =>
    LABEL_WIDTH + ((Math.max(window.start, Math.min(window.end, phase)) - window.start) / span) * (CHART_WIDTH - LABEL_WIDTH - 8);
  const shown = (phase: number) => phase >= window.start && phase <= window.end;
  const parts: string[] = [];

  // Who ruled, as bands across the top.
  let from = Math.max(window.start, window.first);
  let ruler = worldAt(world, from)!.rulerId;
  const band = (to: number) => {
    const ruled = isRuled(data.starId!, ruler);
    const width = x(to) - x(from);
    parts.push(`<rect class="families-band ${ruled ? 'ruled' : 'free'}" x="${x(from)}" y="0" width="${width}" height="16"><title>${ruled ? `Ruled by ${escapeHtml(nameOf(ruler!))}` : 'Self-ruled'}</title></rect>`);
    if (width > 90) parts.push(`<text class="families-band-label" x="${x(from) + 4}" y="12">${ruled ? escapeHtml(nameOf(ruler!)) : 'Self-ruled'}</text>`);
  };
  for (const entry of world.entries) {
    if (entry.phase <= from || entry.phase > window.end || !('rulerId' in entry.changes)) continue;
    band(entry.phase);
    from = entry.phase;
    ruler = entry.changes.rulerId!;
  }
  band(window.end);

  for (const event of worldEvents(data.starId!, world)) {
    if (!shown(event.phase)) continue;
    const at = x(event.phase);
    parts.push(`<g class="families-event"><line x1="${at}" y1="20" x2="${at}" y2="${height}"></line><path d="M${at - 5},20 L${at + 5},20 L${at},29 Z"></path><title>Phase ${event.phase}: ${escapeHtml(eventLabel(event, nameOf))}</title></g>`);
  }

  people.forEach((person, row) => {
    const y = HEAD_HEIGHT + row * ROW_HEIGHT;
    const middle = y + ROW_HEIGHT / 2;
    const classes = [
      'families-life',
      person.heir ? 'heir' : 'side',
      person.id === selected?.id ? 'selected' : '',
      view.threadId ? (carries(person, view.threadId) ? 'carries' : 'dimmed') : '',
    ].filter(Boolean).join(' ');
    const end = person.died ?? person.departed ?? window.end;
    const marks: string[] = [];
    if (person.choice && shown(person.choice.phase)) {
      marks.push(`<circle class="families-choice" cx="${x(person.choice.phase)}" cy="${middle}" r="5"></circle>`);
    }
    if (person.second && shown(person.second.phase)) {
      marks.push(`<circle class="families-second" cx="${x(person.second.phase)}" cy="${middle}" r="5"></circle>`);
    }
    if (person.caught && shown(person.caught.phase)) {
      const at = x(person.caught.phase);
      marks.push(`<path class="families-caught ${person.caught.ends ? 'ends' : 'passes'}" d="M${at},${middle - 6} L${at + 6},${middle} L${at},${middle + 6} L${at - 6},${middle} Z"></path>`);
    }
    parts.push(`<g class="${classes}" data-families-person="${person.id}">
      <rect class="families-row" x="0" y="${y}" width="${CHART_WIDTH}" height="${ROW_HEIGHT}"></rect>
      <text x="4" y="${middle + 4}">${person.heir ? '' : '· '}${escapeHtml(person.first)}</text>
      <rect class="families-bar" x="${x(person.born)}" y="${middle - 3}" width="${Math.max(2, x(end) - x(person.born))}" height="6" rx="3"></rect>
      ${marks.join('')}
    </g>`);
  });

  return `<svg class="families-chart" viewBox="0 0 ${CHART_WIDTH} ${height}" role="img" aria-label="Lives of House ${escapeHtml(house.surname)}">${parts.join('')}</svg>`;
}

const personLink = (person: Person) =>
  `<button type="button" class="encyclopedia-inline-link" data-families-person="${person.id}">${escapeHtml(person.first)}</button>`;

function temperamentHtml(person: Person): string {
  const lines = Object.entries(person.start!.temper)
    .filter(([, leaning]) => Math.abs(leaning.value) >= 0.25)
    .map(([axis, leaning]) => {
      const words = AXES[axis as keyof typeof AXES];
      return `<li><strong>${words[leaning.value > 0 ? 'high' : 'low']}</strong>${leaning.why ? ` <span>(${escapeHtml(leaning.why)})</span>` : ''}</li>`;
    });
  return lines.length ? `<ul>${lines.join('')}</ul>` : '<p>Nothing about them stood out.</p>';
}

function heldHtml(held: Held, house: House): string {
  const teller = house.people.find((person) => person.id === held.tellerId);
  const bent = teller ? ` <span>${escapeHtml(teller.first)} ${TOLD[held.way]}.</span>` : '';
  const told = toldTo(held);
  const truth = told === held.lasting.truth ? '' : `<p class="families-truth">What happened: ${escapeHtml(held.lasting.truth)}</p>`;
  return `<li><q>${escapeHtml(told)}</q>${bent}${truth}</li>`;
}

function reasonsHtml(reasons: Array<{ axis: keyof typeof AXES; value: number }>, close: boolean): string {
  const words = reasons.map((reason) => AXES[reason.axis][reason.value > 0 ? 'high' : 'low'].toLowerCase());
  const why = words.length ? `Why: ${words.join(', and ')}.` : '';
  const near = close ? ' It was a near thing.' : '';
  return why || near ? `<p class="families-why">${escapeHtml(why + near)}</p>` : '';
}

function momentsHtml(person: Person): string {
  const moments: Array<{ phase: number; html: string }> = [];
  const { choice, second, caught } = person;
  if (choice) {
    moments.push({
      phase: choice.phase,
      html: `<p>${escapeHtml(choice.ask)}</p>
        <p class="families-did">${escapeHtml(choice.did)}</p>
        <p>Kept: ${escapeHtml(choice.kept)}. Lost: ${escapeHtml(choice.lost)}.</p>
        <p class="families-why">Instead of: ${escapeHtml(choice.other)}</p>
        ${reasonsHtml(choice.reasons, choice.close)}`,
    });
  }
  if (second) {
    moments.push({
      phase: second.phase,
      html: `<p>${escapeHtml(second.ask)}</p><p class="families-did">${escapeHtml(second.did)}</p>
        <p>${escapeHtml(second.result)}</p>${reasonsHtml(second.reasons, second.close)}`,
    });
  }
  if (caught) {
    moments.push({
      phase: caught.phase,
      html: `<p class="families-thread-name">${escapeHtml(caught.lastingName)} catches up with them</p>
        <p>${escapeHtml(caught.ask)}</p><p class="families-did">${escapeHtml(caught.did)}</p>
        <p>${escapeHtml(caught.result)}</p>${reasonsHtml(caught.reasons, false)}`,
    });
  }
  return moments
    .sort((a, b) => a.phase - b.phase)
    .map((moment) => `<section><h5>Phase ${moment.phase}</h5>${moment.html}</section>`)
    .join('');
}

function cardHtml(person: Person, house: House): string {
  const { start } = person;
  const parent = house.people.find((other) => other.id === person.parentId);
  const children = house.people.filter((other) => other.parentId === person.id);
  const life = person.died === null ? `born phase ${person.born}, living` : `phases ${person.born} to ${person.died}`;
  const head = `<h4>${escapeHtml(person.first)} ${escapeHtml(house.surname)}</h4>
    <p class="families-meta">${life}${parent ? `, child of ${personLink(parent)}` : ''}${person.heir ? '' : ', a side line'}</p>`;
  if (!start) return `${head}<p>Still a child.</p>`;

  const heirloom = start.heirloom
    ? `<p>Has ${escapeHtml(start.heirloom.thing)}${start.heirloom.hands > 1 ? `, the ${ordinal(start.heirloom.hands)} to hold it` : ''}.</p>`
    : '';
  return `${head}
    <p>${escapeHtml(sentenceCase(start.trade.work))}. ${start.lettered ? 'Can read.' : 'Cannot read.'} Partner: ${escapeHtml(start.partner)}.</p>
    ${start.legacy ? `<p>${escapeHtml(LEGACY[start.legacy])}</p>` : ''}
    ${heirloom}
    <h5>What they were like</h5>${temperamentHtml(person)}
    ${start.holds.length ? `<h5>What they were told</h5><ul>${start.holds.map((held) => heldHtml(held, house)).join('')}</ul>` : ''}
    ${momentsHtml(person) || '<p>Nothing has yet been asked of them.</p>'}
    ${person.departed !== null ? `<p>Left this world at phase ${person.departed}.</p>` : ''}
    ${person.made ? `<h5>Left behind</h5><p>${escapeHtml(person.made.name)}: ${escapeHtml(person.made.truth)}</p>` : ''}
    ${children.length ? `<h5>Children</h5><p>${children.map(personLink).join(', ')}</p>` : ''}`;
}

function threadHtml(thread: Thread, house: House): string {
  const tellings = house.people.flatMap((person) =>
    (person.start?.holds ?? [])
      .filter((held) => held.lasting.id === thread.lasting.id)
      .map((held) => `<li>${personLink(person)} was told: <q>${escapeHtml(toldTo(held))}</q></li>`));
  return `<div class="families-thread">
    <h5>${escapeHtml(thread.lasting.name)}, from phase ${thread.lasting.originPhase}</h5>
    <p>${escapeHtml(thread.lasting.truth)}</p>
    <ul>${tellings.join('')}</ul>
  </div>`;
}

function worldPickerHtml(data: FamiliesPaneData): string {
  const options = [...data.state.stars.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((star) => `<option value="${star.id}" ${star.id === data.starId ? 'selected' : ''}>${escapeHtml(star.name)}</option>`);
  return `<select class="encyclopedia-type-select families-world" data-families-world aria-label="World">
    <option value="" ${data.starId ? '' : 'selected'} disabled>Choose a world</option>${options.join('')}
  </select>`;
}

/** The person whose card is shown: the one picked, or else the latest to have faced a choice. */
function selectedPerson(house: House, window: Window, view: FamiliesView): Person | undefined {
  const picked = house.people.find((person) => person.id === view.personId);
  if (picked) return picked;
  const shown = house.people.filter((person) => inWindow(person, window));
  return [...shown].reverse().find((person) => person.choice && person.choice.phase <= window.end) ?? shown[shown.length - 1];
}

export function buildFamiliesPaneHtml(data: FamiliesPaneData, view: FamiliesView): string {
  const picker = worldPickerHtml(data);
  const house = data.houses[view.houseIndex] ?? data.houses[0];
  if (!data.starId || !house) {
    const note = data.starId ? 'Nothing is recorded of this world yet. Let time run.' : 'Choose a world to meet its families.';
    return `<div class="families-toolbar">${picker}</div><p class="encyclopedia-empty-copy">${note}</p>`;
  }

  const world = data.state.chronicle![data.starId]!;
  const window = windowFor(world, data.state.phase, view);
  const person = selectedPerson(house, window, view);
  const threads = threadsAmong(house.people.filter((p) => inWindow(p, window)));
  const thread = threads.find((t) => t.lasting.id === view.threadId);
  const nameOf = (id: string) => data.state.stars.get(id)?.name ?? id;
  const events = worldEvents(data.starId, world)
    .filter((event) => event.phase >= window.start && event.phase <= window.end)
    .map((event) => `<li><span>${event.phase}</span> ${escapeHtml(eventLabel(event, nameOf))}</li>`);

  const houseButtons = data.houses.map((h, index) =>
    `<button type="button" class="encyclopedia-tab-btn ${h === house ? 'active' : ''}" data-families-house="${index}">${escapeHtml(h.surname)}</button>`);
  const move = (label: string, to: string, enabled: boolean) =>
    `<button type="button" class="encyclopedia-tab-btn" data-families-end="${to}" ${enabled ? '' : 'disabled'}>${label}</button>`;

  return `
    <div class="families-toolbar">
      ${picker}
      <span class="families-houses">${houseButtons.join('')}</span>
      <span class="families-span">Phases ${window.start} to ${window.end}</span>
      ${move('Earlier', String(window.end - PAGE_PHASES), window.end - WINDOW_PHASES > window.first - 3)}
      ${move('Later', String(window.end + PAGE_PHASES), window.end < data.state.phase)}
      ${move('Now', 'now', window.end < data.state.phase)}
    </div>
    <div class="families-body">
      <div class="families-left">
        ${chartHtml(data, house, window, view, person)}
        <p class="families-legend">Circle: a choice. Ring: it comes back. Diamond: something handed down catches up, green if it ends there. A dot before a name marks a side line.</p>
        ${threads.length ? `<h5>What lasted</h5><div class="families-threads">${threads.map((t) =>
          `<button type="button" class="encyclopedia-tab-btn ${t === thread ? 'active' : ''}" data-families-thread="${escapeHtml(t.lasting.id)}">${escapeHtml(t.lasting.name)} · ${t.reach} generation${t.reach === 1 ? '' : 's'}</button>`).join('')}</div>` : ''}
        ${thread ? threadHtml(thread, house) : ''}
        ${events.length ? `<h5>What the world did</h5><ul class="families-events">${events.join('')}</ul>` : ''}
      </div>
      <article class="families-card">${person ? cardHtml(person, house) : '<p>Nobody of this house was living then.</p>'}</article>
    </div>`;
}

// Working out a world's houses can take half a second, so the last answer is kept.
let remembered: { chronicle: object; phase: number; starId: string; houses: House[] } | null = null;

export function familiesPaneData(state: GalaxyState, starId: string | null): FamiliesPaneData {
  if (!starId || !state.chronicle) return { starId, state, houses: [] };
  if (remembered?.chronicle !== state.chronicle || remembered.phase !== state.phase || remembered.starId !== starId) {
    remembered = { chronicle: state.chronicle, phase: state.phase, starId, houses: familiesOf(state, starId) };
  }
  return { starId, state, houses: remembered.houses };
}

/** Draws the pane and keeps it answering to clicks; only the pane is redrawn. */
export function mountFamiliesPane(
  container: HTMLElement,
  options: {
    data: FamiliesPaneData;
    view: FamiliesView;
    onViewChange: (view: FamiliesView) => void;
    onWorldChange: (starId: string) => void;
  },
): void {
  // A house or person picked on another world means nothing on this one.
  const { starId } = options.data;
  let view = options.view.starId === starId ? options.view : { ...DEFAULT_FAMILIES_VIEW, starId };

  const draw = () => {
    const scrolled = container.querySelector('.families-left')?.scrollTop ?? 0;
    container.innerHTML = buildFamiliesPaneHtml(options.data, view);
    const left = container.querySelector('.families-left');
    if (left) left.scrollTop = scrolled;
  };

  const change = (next: Partial<FamiliesView>) => {
    view = { ...view, ...next };
    options.onViewChange(view);
    draw();
  };

  container.addEventListener('click', (event) => {
    const target = (event.target as Element).closest<HTMLElement | SVGElement>(
      '[data-families-person], [data-families-thread], [data-families-house], [data-families-end]',
    );
    if (!target) return;
    const { familiesPerson, familiesThread, familiesHouse, familiesEnd } = target.dataset;
    if (familiesPerson !== undefined) change({ personId: familiesPerson });
    else if (familiesThread !== undefined) change({ threadId: view.threadId === familiesThread ? null : familiesThread });
    else if (familiesHouse !== undefined) change({ houseIndex: Number(familiesHouse), personId: null, threadId: null });
    else if (familiesEnd !== undefined) {
      change({ endPhase: familiesEnd === 'now' ? null : Number(familiesEnd), personId: null, threadId: null });
    }
  });

  container.addEventListener('change', (event) => {
    const select = event.target as HTMLSelectElement;
    if (select.matches('[data-families-world]')) options.onWorldChange(select.value);
  });

  draw();
}
