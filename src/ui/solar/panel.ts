/** Everything about one world: facts, composition with links to each element's origin, history. */
import { elementBySymbol } from '../../data/elements';
import { mainProcess, originShares } from '../../data/origins';
import { BASIS_LABEL, type World } from '../../data/planets';
import { PROCESS_KEYS, PROCESSES } from '../../data/processes';
import { compositionRows, shareByProcess, type MassPart } from '../../science/composition';
import { roundToTotal } from '../../science/rounding';
import { celsiusToKelvin } from '../../science/units';
import { citations, noteBlock } from '../detail';
import { h, headerRow } from '../dom';
import { oneDecimal, scientific } from '../format';
import { stackedBar, swatch } from '../patterns';

const number = (v: number, digits = 0) => v.toLocaleString('en-CA', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const massText = (w: World) => `${scientific(w.massKg, 2)} kg`;
export const radiusText = (w: World) => `${number(w.radiusKm, w.radiusKm < 10_000 ? 1 : 0)} km`;
export const distanceText = (w: World) => (w.orbit ? `${number(w.orbit.at2000.a, 2)} au` : 'the centre');
export function periodText(w: World): string {
  if (w.periodYears === null) return 'does not orbit';
  return w.periodYears < 2 ? `${number(w.periodYears * 365.25, 1)} days` : `${number(w.periodYears, 1)} years`;
}
export const temperatureText = (w: World) =>
  w.temperatureC === null ? 'not in our source' : `${number(w.temperatureC).replace('-', '−')} °C (${number(celsiusToKelvin(w.temperatureC))} K)`;

const temperatureLabel = (w: World) =>
  w.kind === 'Gas giant' || w.kind === 'Ice giant' ? 'Temperature, at 1 bar of pressure' : 'Average surface temperature';

/** The link that ties the two stages together. */
function elementLink(symbol: string): HTMLElement {
  return h('a', { href: `./index.html#${symbol}` }, elementBySymbol(symbol)?.name ?? symbol);
}

function compositionTable(parts: readonly MassPart[], caption: string): HTMLElement {
  const body = h('tbody');
  for (const row of compositionRows(parts)) {
    const process = row.symbol ? mainProcess(elementBySymbol(row.symbol)?.z ?? 0) : null;
    body.append(h('tr', {},
      h('th', { scope: 'row' }, row.symbol ? elementLink(row.symbol) : 'Other elements'),
      h('td', { class: 'num' }, oneDecimal(row.shown)),
      h('td', {}, process ? h('span', { class: 'row-label' }, swatch(process), PROCESSES[process].label) : 'not listed')));
  }
  return h('table', { class: 'mix' }, h('caption', {}, caption), headerRow(['Element', 'Share', 'Mostly made by']), body);
}

function ironTrail(world: World): HTMLElement | null {
  if (!world.composition?.core?.some((p) => p.symbol === 'Fe')) return null;
  const share = originShares(26).find((s) => s.process === 'whiteDwarf')?.percent ?? 0;
  return h('p', { class: 'trail' },
    `Follow the iron: about ${share}% of the solar system’s iron was made by exploding white dwarfs, and most of the rest by exploding massive stars. So the core of ${world.name} is mostly the remains of stars that exploded before the Sun was born. `,
    h('a', { href: './index.html#Fe' }, 'See where iron was made'));
}

function compositionSection(world: World): HTMLElement {
  const section = h('section', {}, h('h3', {}, 'What it is made of'));
  const mix = world.composition;
  if (!mix) {
    section.append(
      h('p', {}, 'We found no reliable percentages for this world, so we give none. These elements are known to be there:'),
      h('ul', { class: 'worlds' }, ...(world.present ?? []).map((p) => h('li', {}, elementLink(p.symbol), `: in ${p.where}`))),
      citations([...new Set(world.notes.flatMap((n) => n.sources))].filter((s) => s === `nasa${world.name}`)));
    return section;
  }
  section.append(
    h('p', {}, `Approximate, by mass, for ${BASIS_LABEL[mix.basis]}. Choose an element to see where it was made.`),
    compositionTable(mix.parts, `${world.name}, by mass`));
  if (mix.core) section.append(compositionTable(mix.core, `The metal core of ${world.name}, by mass`));
  section.append(citations(mix.sources), ironTrail(world) ?? '', noteBlock(mix.caveat));

  // Composition times origin: the same matrix-times-vector step as "Your body, by origin".
  const shares = shareByProcess(mix.parts.map((p) => ({ z: elementBySymbol(p.symbol)?.z ?? 0, percent: p.percent })));
  const shown = roundToTotal(PROCESS_KEYS.map((k) => shares[k]), 100, 1);
  const list = h('ul', { class: 'shares' });
  PROCESS_KEYS.map((process, i) => ({ process, shown: shown[i] ?? 0 }))
    .filter((s) => s.shown > 0)
    .sort((a, b) => b.shown - a.shown)
    .forEach((s) => list.append(h('li', {}, swatch(s.process),
      h('span', { class: 'share-name' }, PROCESSES[s.process].label), h('span', { class: 'num' }, `${s.shown.toFixed(1)}%`))));
  section.append(h('h3', {}, 'Where this mix was made'),
    stackedBar(PROCESS_KEYS.map((process) => ({ process, value: shares[process] }))), list,
    h('p', { class: 'fine' }, 'Our calculation, for the listed elements: each element’s share of the mix, multiplied by the share of that element from each process. It assumes that this world drew a fair sample of the solar system’s supply of each element.'),
    citations(['johnsonChart']));
  return section;
}

export function renderWorld(world: World): DocumentFragment {
  const facts: [string, string][] = [
    ['Mass', massText(world)],
    ['Radius', radiusText(world)],
    ...(world.orbit ? [['Average distance from the Sun', distanceText(world)] as [string, string], ['One orbit takes', periodText(world)] as [string, string]] : []),
    [temperatureLabel(world), temperatureText(world)],
  ];
  const out = document.createDocumentFragment();
  out.append(
    h('header', { class: 'detail-head' }, h('div', {},
      h('h2', { id: 'world-title', tabindex: '-1' }, world.name), h('p', {}, world.kind))),
    h('p', {}, world.summary),
    h('section', {}, h('h3', {}, 'In numbers'),
      h('dl', { class: 'facts' }, ...facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', { class: 'num' }, v)))),
      citations([world.factSheet, 'jplPhysical', ...(world.orbit ? [world.kind === 'Dwarf planet' ? 'jplHorizons' : 'jplApprox'] : [])].filter((s, i, all) => all.indexOf(s) === i))),
    compositionSection(world));
  return out;
}

export const renderHistory = (world: World): HTMLElement[] =>
  [h('h3', {}, `${world.name}: how it formed, and what makes it unusual`), ...world.notes.map(noteBlock)];
