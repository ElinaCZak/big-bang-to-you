/** The stars page: holds the two chosen masses, listens to the controls, and redraws when something changes. */
import './ui/shell';
import { elementBySymbol } from './data/elements';
import { CURVE, NUCLIDES } from './data/nuclides';
import { FUELS_FROM, LIFETIME_LAW, LUMINOSITY_LAW, REACTIONS, SHELLS, type Shell } from './data/stars';
import { bindingPerNucleon, hydrogenToIron } from './science/fusion';
import { roundToTotal } from './science/rounding';
import { fateOf, hydrogenYears, luminosity, MAX_MASS, MIN_MASS, simpleLifetime } from './science/stellar';
import { byId, h, headerRow } from './ui/dom';
import { oneDecimal } from './ui/format';
import { renderStar } from './ui/stars/card';
import { bindingChart, massChart, type CurvePoint, type Star } from './ui/stars/charts';
import { onion, SHELL_COLOURS } from './ui/stars/onion';
import { reactionTable, renderReaction } from './ui/stars/reaction';
import { brightness, shareOfYear, solarMasses, times, years } from './ui/stars/text';

const COLOURS = ['#4f8fd6', '#c9780f'];
const LETTERS = ['A', 'B'];
const masses: [number, number] = [1, 20];
const valid = (m: number) => m >= MIN_MASS && m <= MAX_MASS; // false for NaN too

// --- The two stars ------------------------------------------------------------------
const stars = (): Star[] => masses.map((mass, i) => ({ mass, letter: LETTERS[i]!, colour: COLOURS[i]! }));
const inputs = [0, 1].map((i) => {
  const box = document.querySelector<HTMLElement>(`[data-star="${i}"]`)!;
  return {
    slider: box.querySelector<HTMLInputElement>('[type=range]')!,
    number: box.querySelector<HTMLInputElement>('[type=number]')!,
    error: box.querySelector<HTMLElement>('.field-error')!,
  };
});

let started = false; // so that setting up both stars draws once, not twice
function setMass(i: 0 | 1, mass: number, typing = false): void {
  masses[i] = mass;
  const { slider, number, error } = inputs[i]!;
  slider.value = String(Math.log10(mass)); // the slider holds log10(mass), so equal steps multiply
  slider.setAttribute('aria-valuetext', solarMasses(mass));
  if (!typing) number.value = String(Number(mass.toPrecision(3)));
  error.textContent = '';
  number.removeAttribute('aria-invalid');
  if (started) drawStars();
}

/** Said once the visitor settles on a value, not for every step of the slider. */
function announce(i: 0 | 1): void {
  history.replaceState(null, '', `#${masses.map((m) => Number(m.toPrecision(3))).join(',')}`); // a comparison can be shared
  byId('announcer').textContent = `Star ${LETTERS[i]}: ${solarMasses(masses[i])}. Burns hydrogen for ${years(hydrogenYears(masses[i]))}. ${fateOf(masses[i]).title}.`;
}

([0, 1] as const).forEach((i) => {
  const { slider, number, error } = inputs[i]!;
  slider.addEventListener('input', () => setMass(i, Math.min(MAX_MASS, Math.max(MIN_MASS, Number((10 ** Number(slider.value)).toPrecision(3))))));
  slider.addEventListener('change', () => announce(i));
  number.addEventListener('input', () => { if (valid(number.valueAsNumber)) setMass(i, number.valueAsNumber, true); });
  number.addEventListener('change', () => {
    if (valid(number.valueAsNumber)) { announce(i); return; }
    error.textContent = `Enter a mass from ${MIN_MASS} to ${MAX_MASS} solar masses. The page still shows ${solarMasses(masses[i])}.`;
    number.setAttribute('aria-invalid', 'true');
  });
});

function drawStars(): void {
  const lives = masses.map(hydrogenYears);
  const longest = Math.max(...lives);
  byId('lifetime-bars').replaceChildren(...masses.map((mass, i) => {
    const bar = h('div', { class: 'true-bar', 'aria-hidden': 'true' });
    bar.style.width = `${(100 * lives[i]!) / longest}%`;
    bar.style.background = COLOURS[i]!;
    return h('div', { class: 'true-row' }, h('p', {}, h('strong', {}, `Star ${LETTERS[i]}, ${solarMasses(mass)}: `), years(lives[i]!)), h('div', { class: 'true-track' }, bar));
  }));
  const [long, short] = lives[0]! >= lives[1]! ? [0, 1] : [1, 0];
  const share = lives[short]! / lives[long]!;
  byId('lifetime-words').textContent = share > 0.995
    ? 'These two stars burn hydrogen for about the same time.'
    : `If Star ${LETTERS[long]} burned its hydrogen for exactly one year, Star ${LETTERS[short]} would run out after ${shareOfYear(share)}.${share < 0.002 ? ' Its bar is too short to see at this scale.' : ''}`;
  masses.forEach((mass, i) => byId(i === 0 ? 'card-a' : 'card-b').replaceChildren(...renderStar(LETTERS[i]!, mass)));

  const [a, b] = masses;
  byId('mass-words').textContent =
    `Brightness rises steeply with mass, from about ${brightness(luminosity(0.1))} at 0.1 solar masses to about ${brightness(luminosity(100))} at 100. `
    + `Lifetime falls steeply, from about ${years(hydrogenYears(0.1))} to about ${years(hydrogenYears(100))}. The fall is gentler among the heaviest stars. `
    + `Star A, at ${solarMasses(a)}, is ${brightness(luminosity(a))} and burns hydrogen for ${years(lives[0]!)}. Star B, at ${solarMasses(b)}, is ${brightness(luminosity(b))} and burns hydrogen for ${years(lives[1]!)}.`;
  const layered = masses.map((m) => m >= FUELS_FROM.silicon);
  byId('onion-chosen').textContent = layered[0] && layered[1] ? 'Both stars you chose should end with layers like these.'
    : layered[0] || layered[1] ? `Of the stars you chose, only Star ${layered[0] ? 'A' : 'B'} gets this far.`
      : 'Neither star you chose is heavy enough to get this far. That takes about 10 solar masses.';
  drawCharts();
}

// --- Charts ---------------------------------------------------------------------------
const POINTS: readonly CurvePoint[] = CURVE.map((key) => {
  const nuclide = NUCLIDES[key];
  const show = ({ He4: 'high', Fe56: 'above', U238: 'end' } as const)[key as string];
  return { label: `${elementBySymbol(nuclide.symbol)!.name}-${nuclide.nucleons}`, nucleons: nuclide.nucleons, energy: bindingPerNucleon(nuclide), ...(show && { show }) };
});
const readPoint = (p: CurvePoint) => { byId('binding-read').textContent = `${p.label}: ${p.energy.toFixed(2)} MeV per particle.`; };

/** Chart widths, kept by the observer below. Measuring on every change would slow the sliders down. */
const widths = new Map<string, number>();
const width = (id: string) => Math.max(240, widths.get(id)!);

function drawCharts(): void {
  if (widths.size === 0) return; // not measured yet
  byId('brightness-chart').replaceChildren(massChart(width('brightness-chart'), {
    value: luminosity, yDomain: [5e-4, 3e6], solid: [0.179, 31], yTicks: [[0.001, '0.001'], [1, '1'], [1000, '1,000'], [1e6, '1 million']],
  }, stars()));
  byId('lifetime-chart').replaceChildren(massChart(width('lifetime-chart'), {
    value: hydrogenYears, yDomain: [1e6, 2e13], solid: [0.8, 100], yTicks: [[1e7, '10 million'], [1e9, '1 billion'], [1e11, '100 billion'], [1e13, '10 trillion']],
  }, stars()));
}
function drawBinding(): void {
  byId('binding-chart').replaceChildren(bindingChart(width('binding-chart'), POINTS, readPoint));
}
// Runs once at the start and again whenever a chart changes width, for example when a phone is turned.
const observer = new ResizeObserver((entries) => {
  let changed = false;
  for (const { target, contentRect } of entries) {
    changed ||= widths.get(target.id) !== contentRect.width;
    widths.set(target.id, contentRect.width);
  }
  if (changed) { drawCharts(); drawBinding(); }
});
for (const id of ['brightness-chart', 'lifetime-chart', 'binding-chart']) observer.observe(byId(id));

byId('mass-table').append(h('caption', {}, 'Estimates for stars of nine masses. The Sun is 1.'),
  headerRow(['Solar masses', 'Brightness', 'Years burning hydrogen', 'What is left']),
  h('tbody', {}, ...[0.1, 0.5, 1, 2, 5, 10, 20, 40, 100].map((m) => h('tr', {}, h('th', { scope: 'row' }, String(m)),
    h('td', { class: 'num' }, brightness(luminosity(m))), h('td', { class: 'num' }, years(hydrogenYears(m))), h('td', {}, fateOf(m).remnant)))));

// --- Energy -----------------------------------------------------------------------------
/** A row of radio buttons. Browsers already move between them with the arrow keys. */
function choices(mount: string, name: string, items: readonly { id: string; label: string }[], choose: (id: string) => void): (id: string) => void {
  const all = new Map<string, HTMLInputElement>();
  for (const { id, label } of items) {
    const input = h('input', { type: 'radio', name, value: id });
    input.addEventListener('change', () => choose(id));
    all.set(id, input);
    byId(mount).append(h('label', { class: 'choice' }, input, ` ${label}`));
  }
  return (id) => { all.get(id)!.checked = true; choose(id); };
}
choices('reactions', 'reaction', REACTIONS.map((r) => ({ id: r.id, label: r.name })), (id) => {
  const r = REACTIONS.find((x) => x.id === id)!;
  const content = renderReaction(r);
  byId('reaction').replaceChildren(...content);
  if (document.activeElement?.getAttribute('name') === 'reaction') byId('reaction-announcer').textContent = `${r.equation}. ${(content.at(-1) as HTMLElement).textContent}`;
})('hydrogen');
byId('reaction-table').append(...reactionTable());

// --- Iron ---------------------------------------------------------------------------------
const steps = hydrogenToIron();
const [toHelium, toCarbon, toIron] = roundToTotal([steps.toHelium, steps.toCarbon, steps.toIron], 100, 0) as [number, number, number];
byId('iron-words').textContent = `Going all the way from hydrogen to iron-56 releases ${steps.total.toFixed(1)} MeV per particle. The first step, to helium, gives ${toHelium}% of it. Helium to carbon gives ${toCarbon}%, and everything from carbon to iron only ${toIron}%. That is one reason why the later stages are so short.`;
const energyOf = (key: keyof typeof NUCLIDES) => bindingPerNucleon(NUCLIDES[key]).toFixed(2);
byId('binding-words').textContent = `The curve starts at zero for hydrogen, which has a single particle. It jumps to ${energyOf('He4')} MeV at helium-4, a sharp peak, then climbs through carbon-12 at ${energyOf('C12')} and silicon-28 at ${energyOf('Si28')} to iron-56 at ${energyOf('Fe56')}. Nickel-62 is the highest, by less than a hundredth. After that it falls slowly, to ${energyOf('U238')} at uranium-238. So joining light nuclei releases energy, and so does splitting very heavy ones.`;
byId('binding-table').append(h('caption', {}, 'Binding energy per particle, calculated from atomic masses'), headerRow(['Nucleus', 'Particles', 'MeV per particle']),
  h('tbody', {}, ...POINTS.map((p) => h('tr', {}, h('th', { scope: 'row' }, p.label), h('td', { class: 'num' }, String(p.nucleons)), h('td', { class: 'num' }, p.energy.toFixed(3))))));
readPoint(POINTS.find((p) => p.label === 'Iron-56')!);

// --- Onion --------------------------------------------------------------------------------
const elementLinks = (symbols: readonly string[]) => symbols.flatMap((s, i) => [i > 0 ? ', ' : '', h('a', { href: `./index.html#${s}` }, elementBySymbol(s)!.name)]);
const burning = SHELLS.filter((s) => s.years !== null);
const timeShares = new Map(roundToTotal(burning.map((s) => s.years!), 100, 1).map((p, i) => [burning[i]!.id, p]));
const heat = (s: Shell) => (s.temperature === null ? 'not given' : `${s.temperature.toLocaleString('en-CA')} million kelvin`);

const picture = onion((shell) => pickShell(shell.id));
byId('onion').append(picture.root);
const pickShell = choices('shells', 'shell', SHELLS.map((s, i) => ({ id: s.id, label: `${i + 1}. ${s.name.replace(', burning nothing', '')}` })), (id) => {
  const i = SHELLS.findIndex((s) => s.id === id);
  const s = SHELLS[i]!;
  picture.select(id);
  const swatch = h('span', { class: 'swatch', 'aria-hidden': 'true' });
  swatch.style.background = SHELL_COLOURS[i]![0];
  const facts: [string, string][] = [];
  if (s.temperature !== null) facts.push([s.id === 'iron' ? 'Temperature as it collapses, over' : 'Temperature in the centre when this began to burn there', heat(s)]);
  if (s.time) facts.push([s.id === 'iron' ? 'Then it' : 'How long this fuel lasted in the centre', s.time]);
  if (timeShares.has(s.id)) facts.push(['Share of all burning time', oneDecimal(timeShares.get(s.id)!)]);
  byId('shell').replaceChildren(h('h3', { class: 'row-label' }, swatch, `${i + 1}. ${s.name}`), h('p', {}, s.text),
    ...(facts.length > 0 ? [h('dl', { class: 'facts' }, ...facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))] : []),
    ...(s.makes.length > 0 ? [h('p', {}, 'Makes: ', ...elementLinks(s.makes), '. Follow a link to see where our supply came from.')] : []),
    ...(s.id === 'iron' ? [h('p', {}, 'The core itself becomes the neutron star. Most ', ...elementLinks(['Fe']), ' that a supernova throws out starts as nickel-56, made by the explosion in the layers around the core.'),
      h('p', { class: 'cite' }, 'Source: ', h('a', { href: 'https://arxiv.org/abs/1510.04643' }, 'Sukhbold and others 2016'))] : []));
  if (document.activeElement?.getAttribute('name') === 'shell') byId('shell-announcer').textContent = `${s.name}. ${s.text}`;
});
pickShell('silicon');
byId('shell-table').append(h('caption', {}, 'Layers of a star of 15 solar masses near its end, from the outside in. Times and temperatures are for when each fuel burned in the centre.'),
  headerRow(['Layer', 'Makes', 'Temperature', 'Time', 'Share of burning time']),
  h('tbody', {}, ...SHELLS.map((s) => h('tr', {}, h('th', { scope: 'row' }, s.name), h('td', {}, ...(s.makes.length > 0 ? elementLinks(s.makes) : ['nothing'])),
    h('td', { class: 'num' }, `${s.id === 'iron' ? 'over ' : ''}${heat(s)}`), h('td', { class: 'num' }, s.time || 'not applicable'),
    h('td', { class: 'num' }, timeShares.has(s.id) ? oneDecimal(timeShares.get(s.id)!) : 'not applicable')))));

// --- Method --------------------------------------------------------------------------------
const lawRows = (name: string, law: typeof LUMINOSITY_LAW | typeof LIFETIME_LAW, from: number) => law.map((p, i) =>
  h('tr', {}, h('th', { scope: 'row' }, name), h('td', { class: 'num' }, `${i === 0 ? from : law[i - 1]!.upTo} to ${p.upTo}`),
    h('td', { class: 'num' }, String(p.slope).replace('-', '−')), h('td', { class: 'num' }, String(p.intercept).replace('-', '−'))));
byId('law-table').append(h('caption', {}, 'The published formulas, piece by piece'), headerRow(['Formula', 'Solar masses', 'Power of M', 'Power of 10']),
  h('tbody', {}, ...lawRows('Brightness', LUMINOSITY_LAW, 0.179), ...lawRows('Lifetime', LIFETIME_LAW, 1.25)));
const ratio = (m: number) => hydrogenYears(m) / simpleLifetime(m);
byId('simple-words').textContent = `Matched to the Sun, this gives ${years(simpleLifetime(20))} for a star of 20 solar masses, where the models give ${years(hydrogenYears(20))}: ${times(ratio(20))} times as long. At 60 solar masses the models give ${times(ratio(60))} times as long. The estimate assumes that every star burns the same fraction of its hydrogen, but the centres of heavy stars are stirred, so they can reach more of it.`;

// --- Start ----------------------------------------------------------------------------------
function fromHash(): void {
  const given = location.hash.slice(1).split(',').map(Number);
  if (given.length !== 2 || !given.every(valid)) return;
  setMass(0, given[0]!);
  setMass(1, given[1]!);
}
addEventListener('hashchange', fromHash);
setMass(0, masses[0]);
setMass(1, masses[1]);
fromHash();
started = true;
drawStars();
