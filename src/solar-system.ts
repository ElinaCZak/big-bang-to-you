/** The solar system page: holds the state, listens to the controls, and redraws when something changes. */
import './ui/shell';
import { WORLDS, worldById } from './data/planets';
import { elementsAt, fromJulianDate, heliocentricLongitude, length, solveKepler, toJulianDate, wrapAngle } from './science/orbit';
import { drawnDistance, drawnRadius, type ScaleMode } from './science/scale';
import { auToKm, kmToAu } from './science/units';
import { byId, h, headerRow } from './ui/dom';
import { scientific } from './ui/format';
import { installPatterns } from './ui/patterns';
import { keplerFigure } from './ui/solar/kepler-figure';
import { createLabels } from './ui/solar/labels';
import { distanceText, massText, periodText, radiusText, renderHistory, renderWorld, temperatureText } from './ui/solar/panel';
import { buildBodies, framingExtent, spanPixels, type Body, type Framing, type View } from './ui/solar/scene';
import { createView2d } from './ui/solar/view2d';

installPatterns();

const MIN_JD = toJulianDate(new Date('1800-01-01T00:00:00Z'));
const MAX_JD = toJulianDate(new Date('2049-12-31T00:00:00Z'));
const clamp = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);
/** Today on the visitor's own calendar, as midnight universal time. */
const todayJd = () => {
  const now = new Date();
  return clamp(toJulianDate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))), MIN_JD, MAX_JD);
};

const state = {
  jd: todayJd(),
  mode: 'visible' as ScaleMode,
  selected: 'earth',
  framing: 'system' as Framing,
  zoom: 1, // above 1 is closer
  azimuth: -Math.PI / 2, // looking from the south, so the March equinox direction is on the right
  elevation: 0.6,
  flat: false,
  playing: false,
};

const stage = byId('stage');
const labels = createLabels();
const announcer = byId('announcer');
const dateInput = byId<HTMLInputElement>('date');
const stepSelect = byId<HTMLSelectElement>('step');
const playButton = byId<HTMLButtonElement>('play');
const viewButton = byId<HTMLButtonElement>('view-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const isoDate = () => fromJulianDate(state.jd).toISOString().slice(0, 10);
const longDate = () => fromJulianDate(state.jd).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const world = () => worldById(state.selected)!;
const fixed = (v: number, digits: number) => v.toLocaleString('en-CA', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const minus = (text: string) => text.replace('-', '−');
const say = (text: string) => { announcer.textContent = text; };

// --- Drawing ----------------------------------------------------------------------
let view: View | null = null;
let bodies: Body[] = [];
let queued = false;
let textDue = 0;

/** Many changes can arrive between two screen refreshes; draw once for all of them. */
function redraw(): void {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; draw(); });
}

function draw(): void {
  bodies = buildBodies(state.jd, state.mode);
  const selected = bodies.find((b) => b.world.id === state.selected)!;
  const { clientWidth: width, clientHeight: height } = stage;
  if (width > 0 && height > 0) {
    // Limits: not inside the world in the middle, and not so far out that everything is a dot.
    const centre = state.framing === 'close' ? selected : bodies[0]!;
    const base = framingExtent(state.framing, selected, state.mode);
    const extent = clamp(base / state.zoom, centre.radius * 1.25, drawnDistance(200, 'true'));
    state.zoom = base / extent;
    if (view) {
      const placed = view.render({
        bodies, selected, extent, focus: centre.at, azimuth: state.azimuth, elevation: state.elevation,
      }, width, height);
      labels.update(placed, state.selected, width, height);
    }
    describeScale(spanPixels(width, height, state.flat) / extent);
  }
  // Text that changes with the date is rewritten at most twice a second while playing.
  if (!state.playing || performance.now() > textDue) {
    textDue = performance.now() + 500;
    writeDatedText(selected);
  }
}

const pixels = (v: number) => (v >= 10 ? fixed(v, 0) : v >= 0.1 ? fixed(v, 1) : String(Number(v.toPrecision(1))));

function describeScale(pixelsPerUnit: number): void {
  const jupiter = worldById('jupiter')!;
  const width = pixels(2 * drawnRadius(jupiter.radiusKm, 'true') * pixelsPerUnit);
  // How many times too large Earth is, compared with its distance from the Sun.
  const earth = worldById('earth')!;
  const tooLarge = (drawnRadius(earth.radiusKm, 'visible') / drawnDistance(1, 'visible')) / kmToAu(earth.radiusKm);
  byId('badge').textContent = state.mode === 'true' ? 'True scale' : 'Visible scale: not real';
  byId('scale-note').textContent = state.mode === 'true'
    ? `True scale: sizes and distances are all shrunk by the same amount. ${state.framing === 'close'
      ? 'Zoom out to see how empty the space around it is.'
      : `At this zoom even Jupiter is only about ${width} pixels wide, so rings mark where the worlds are.`}`
    : `Visible scale is not real. Earth is drawn about ${fixed(Math.round(tooLarge / 100) * 100, 0)} times too large for its distance from the Sun, large worlds are shrunk compared with small ones, and the outer orbits are pulled inwards. The order of the worlds and their directions from the Sun are correct.`;
}

// --- Text and tables --------------------------------------------------------------
const datedCells = new Map<string, { distance: HTMLElement; direction: HTMLElement }>();
const numberRows = h('tbody');
for (const w of WORLDS) {
  const cells = { distance: h('td', { class: 'num' }), direction: h('td', { class: 'num' }) };
  datedCells.set(w.id, cells);
  numberRows.append(h('tr', {},
    h('th', { scope: 'row' }, w.name), h('td', {}, w.kind),
    ...[massText(w), radiusText(w), distanceText(w), periodText(w), temperatureText(w)].map((t) => h('td', { class: 'num' }, t)),
    cells.distance, cells.direction));
}
byId('numbers').append(
  h('caption', {}, 'The Sun, eight planets and two dwarf planets, from the Sun outwards'),
  headerRow(['World', 'Type', 'Mass', 'Radius', 'Average distance', 'One orbit', 'Mean temperature', 'Distance on date', 'Direction on date']), numberRows);

function writeDatedText(selected: Body): void {
  if (document.activeElement !== dateInput || state.playing) dateInput.value = isoDate();
  byId('table-date').textContent = longDate();
  for (const b of bodies) {
    const cells = datedCells.get(b.world.id)!;
    cells.distance.textContent = b.world.orbit ? `${fixed(length(b.au), 3)} au` : 'the centre';
    cells.direction.textContent = b.world.orbit ? `${fixed(heliocentricLongitude(b.au), 1)}°` : 'the centre';
  }
  const where = (b: Body) => `${b.world.name}, ${fixed(length(b.au), 2)} au away at ${fixed(heliocentricLongitude(b.au), 0)}°`;
  const nearestFirst = bodies.filter((b) => b.world.orbit).sort((a, b) => length(a.au) - length(b.au));
  const r = length(selected.au);
  byId('description').textContent =
    `The Sun is at the centre of the solar system. Eight planets and two dwarf planets circle it on oval paths, all in the same direction: anticlockwise, seen from the north. ` +
    `On ${longDate()}, from the nearest outwards: ${nearestFirst.map(where).join('; ')}. ` +
    `The angles are directions around the Sun, starting from the March equinox point. ` +
    `${state.mode === 'true' ? 'The view is at true scale' : 'The view is at visible scale, which is not real'}. ` +
    `The chosen world is ${selected.world.name}${selected.world.orbit ? `, ${fixed(auToKm(r) / 1e6, 1)} million km from the Sun` : ''}.`;
  writeWorkedExample(selected);
}

/** Newton's method on real numbers: the chosen world, on the chosen date. */
function writeWorkedExample(selected: Body): void {
  const w = selected.world.orbit ? selected.world : worldById('earth')!;
  const el = elementsAt(w.orbit!, state.jd);
  const degrees = 180 / Math.PI;
  const M = wrapAngle((el.L - el.peri) / degrees);
  const { E, guesses } = solveKepler(M, el.e);
  byId('worked-name').textContent = `${w.name} on ${longDate()}`;
  byId('worked-intro').textContent =
    `Its orbit has e = ${el.e.toFixed(5)}, and on this date M = ${minus((M * degrees).toFixed(4))}°. The first guess is M + e sin M. The error is how far E − e sin E misses M.`;
  byId('worked').replaceChildren(
    h('caption', {}, 'Each guess for E, and how wrong it is'), headerRow(['Guess', 'E', 'Error']),
    h('tbody', {}, ...guesses.map((g, i) => {
      const error = Math.abs(g - el.e * Math.sin(g) - M) * degrees;
      return h('tr', {}, h('th', { scope: 'row' }, String(i + 1)), h('td', { class: 'num' }, `${minus((g * degrees).toFixed(8))}°`),
        h('td', { class: 'num' }, error < 1e-12 ? 'under 10⁻¹²' : `${scientific(error, 0)}°`));
    })));
  byId('worked-result').textContent = `So E is ${(Math.abs(E - M) * degrees).toFixed(2)}° ${E < M ? 'behind' : 'ahead of'} the steady clock hand, M. That puts ${w.name} ${fixed(el.a * (1 - el.e * Math.cos(E)), 4)} au from the Sun.`;
}

byId('kepler-figure').append(keplerFigure(0.5));

// --- Choosing a world -------------------------------------------------------------
const chosen = byId('chosen');
const worldInputs = new Map<string, HTMLInputElement>();
for (const w of WORLDS) {
  // Radio buttons, because browsers already move between them with the arrow keys.
  const input = h('input', { type: 'radio', name: 'world', value: w.id });
  input.addEventListener('change', () => choose(w.id));
  worldInputs.set(w.id, input);
  byId('worlds').append(h('label', { class: 'choice' }, input, ` ${w.name}`));
}

function choose(id: string, announce = true): void {
  if (!worldById(id)) return;
  state.selected = id;
  if (state.framing === 'close') state.zoom = 1;
  worldInputs.get(id)!.checked = true;
  byId('close-name').textContent = world().name;
  byId('panel').replaceChildren(renderWorld(world()));
  byId('history').replaceChildren(...renderHistory(world()));
  const more = h('button', { type: 'button', class: 'button' }, `Read about ${world().name}`);
  more.addEventListener('click', () => {
    byId('panel').scrollIntoView({ block: 'start' });
    byId('world-title').focus({ preventScroll: true });
  });
  chosen.replaceChildren(h('strong', {}, world().name), `: ${world().summary} `, more);
  if (announce) {
    history.replaceState(null, '', `#${id}`); // a link to this world can be shared
    say(`${world().name}. ${world().summary}`);
  }
  redraw();
}

const fromHash = () => decodeURIComponent(location.hash.slice(1));
addEventListener('hashchange', () => choose(fromHash(), false));

// --- Scale, framing, zoom and turning ----------------------------------------------
const onChoice = (id: string, act: (value: string) => void) =>
  byId(id).addEventListener('change', (e) => { act((e.target as HTMLInputElement).value); state.zoom = 1; redraw(); });
onChoice('scale', (value) => {
  state.mode = value as ScaleMode;
  say(state.mode === 'true' ? 'True scale.' : 'Visible scale. Not real.');
});
onChoice('framing', (value) => { state.framing = value as Framing; });

const zoomBy = (factor: number) => { state.zoom *= factor; redraw(); };
byId('zoom-in').addEventListener('click', () => zoomBy(1.5));
byId('zoom-out').addEventListener('click', () => zoomBy(1 / 1.5));

function turn(azimuth: number, elevation: number): void {
  state.azimuth = wrapAngle(state.azimuth + azimuth);
  state.elevation = clamp(state.elevation + elevation, -1.55, 1.55); // stop just short of the poles
  redraw();
}
const STEP = Math.PI / 18; // 10 degrees
const TURNS: Record<string, [number, number]> = { left: [STEP, 0], right: [-STEP, 0], up: [0, STEP], down: [0, -STEP] };
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-turn]')) {
  button.addEventListener('click', () => turn(...TURNS[button.dataset['turn']!]!));
}

stage.addEventListener('keydown', (e) => {
  if (state.flat || e.ctrlKey || e.metaKey || e.altKey) return;
  const direction = TURNS[e.key.replace('Arrow', '').toLowerCase()];
  if (e.key.startsWith('Arrow') && direction) turn(...direction);
  else if (e.key === '+' || e.key === '=') zoomBy(1.25);
  else if (e.key === '-') zoomBy(1 / 1.25);
  else return;
  e.preventDefault();
});
// Only once the view has been clicked or tabbed to, so that scrolling past it still scrolls the page.
stage.addEventListener('wheel', (e) => {
  if (document.activeElement !== stage) return;
  e.preventDefault();
  zoomBy(Math.exp(-e.deltaY / 500));
}, { passive: false });

let drag: { x: number; y: number; moved: number } | null = null;
stage.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY, moved: 0 };
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', (e) => {
  if (!drag || !e.isPrimary) return;
  const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
  drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.hypot(dx, dy) };
  if (!state.flat) turn(-dx * 0.006, dy * 0.006);
});
stage.addEventListener('pointerup', (e) => {
  if (drag && drag.moved < 6) {
    const box = stage.getBoundingClientRect();
    const id = labels.pick(e.clientX - box.left, e.clientY - box.top);
    if (id) choose(id);
  }
  drag = null;
});
stage.addEventListener('pointercancel', () => { drag = null; });

// --- Date and time ----------------------------------------------------------------
const dateError = byId('date-error');

function setDate(jd: number): void {
  state.jd = clamp(jd, MIN_JD, MAX_JD);
  dateInput.value = isoDate();
  dateError.textContent = '';
  dateInput.removeAttribute('aria-invalid');
  redraw();
}

dateInput.addEventListener('change', () => {
  const jd = toJulianDate(new Date(`${dateInput.value}T00:00:00Z`));
  if (jd >= MIN_JD && jd <= MAX_JD) { stop(); setDate(jd); return; } // also false when the date is incomplete
  dateError.textContent = 'Choose a date from 1 January 1800 to 31 December 2049. The orbital elements are only valid in that range.';
  dateInput.setAttribute('aria-invalid', 'true');
});

const step = () => Number(stepSelect.value);
const stepBy = (days: number) => { stop(); setDate(state.jd + days); say(longDate()); };
byId('back').addEventListener('click', () => stepBy(-step()));
byId('forward').addEventListener('click', () => stepBy(step()));
byId('today').addEventListener('click', () => { stop(); setDate(todayJd()); say(longDate()); });

let previous = 0;
function tick(now: number): void {
  if (!state.playing) return;
  // One step per second, spread smoothly. The cap stops a jump after the tab was hidden.
  const jd = state.jd + (step() * Math.min(now - previous, 100)) / 1000;
  previous = now;
  state.jd = clamp(jd, MIN_JD, MAX_JD);
  dateInput.value = isoDate();
  draw();
  if (state.jd >= MAX_JD) { stop(); return; }
  requestAnimationFrame(tick);
}
function stop(): void {
  if (!state.playing) return;
  state.playing = false;
  playButton.textContent = 'Play';
  say(`Paused on ${longDate()}.`);
  redraw();
}
playButton.addEventListener('click', () => {
  if (state.playing) { stop(); return; }
  if (state.jd >= MAX_JD) return;
  state.playing = true;
  playButton.textContent = 'Pause';
  previous = performance.now();
  requestAnimationFrame(tick);
});

/** People who ask their device for less motion get the step buttons and no Play. */
function applyMotionSetting(): void {
  if (reducedMotion.matches) stop();
  playButton.hidden = reducedMotion.matches;
  byId('date-note').textContent = reducedMotion.matches
    ? 'Play is hidden because your device asks for reduced motion. The step buttons do the same, one step at a time.'
    : 'Play moves forward by one step every second.';
}
reducedMotion.addEventListener('change', applyMotionSetting);

// --- 3D view or flat map ----------------------------------------------------------
async function setView(flat: boolean, problem = ''): Promise<void> {
  state.flat = flat;
  setControls(flat, problem);
  let next: View;
  try {
    // Loaded only when needed: Three.js is by far the largest file on the site.
    next = flat ? createView2d() : (await import('./ui/solar/view3d')).createView3d(redraw);
  } catch {
    return setView(true, 'Your browser could not start the 3D view, so this is the flat map. ');
  }
  if (state.flat !== flat) { next.dispose(); return; } // switched again while loading
  view?.dispose();
  view = next;
  stage.replaceChildren(next.element, labels.root);
  redraw();
}

function setControls(flat: boolean, problem: string): void {
  stage.classList.toggle('is-flat', flat);
  byId('turn').hidden = flat;
  viewButton.textContent = flat ? 'Show in 3D' : 'Show as flat 2D map';
  byId('view-help').textContent = problem + (flat
    ? 'Seen from straight above the north side of the solar system. Click a world to choose it.'
    : 'Drag to turn the view and click a world to choose it. Keyboard: Tab to the view, then arrow keys turn it, + and − zoom.');
  // The 3D view handles the arrow keys itself, so it is announced as an application.
  // The flat map is a picture.
  stage.setAttribute('role', flat ? 'img' : 'application');
  stage.setAttribute('aria-label', flat ? 'Flat map of the solar system, seen from above' : '3D view of the solar system');
  stage.setAttribute('aria-describedby', 'view-help description');
  if (flat) stage.removeAttribute('tabindex');
  else stage.tabIndex = 0;
}
viewButton.addEventListener('click', () => { void setView(!state.flat); });
new ResizeObserver(redraw).observe(stage);

// --- Start ------------------------------------------------------------------------
applyMotionSetting();
setDate(state.jd);
choose(worldById(fromHash()) ? fromHash() : 'earth', false);
draw();
setControls(false, '');
// Start 3D once part of the view is on screen, so that it does not slow down the rest of the page.
const watcher = new IntersectionObserver((entries) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  watcher.disconnect();
  if (!view) void setView(state.flat);
}, { threshold: 0.2 });
watcher.observe(stage);
