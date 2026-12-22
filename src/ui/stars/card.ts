/** Everything about one star: numbers, stages, how it ends, and the elements it makes. */
import { elementBySymbol } from '../../data/elements';
import { originShares } from '../../data/origins';
import { PROCESSES } from '../../data/processes';
import { DREDGE_UP_FROM, FUELS_FROM, HELIUM_FLASH_BELOW, MODEL_STARS, STAR_PROCESS } from '../../data/stars';
import { STATUS_LABEL } from '../../data/stories';
import { elementsMade, fateOf, fuelsOf, hydrogenYears, lifeStages, lifeYears, luminosity, type LifeStage } from '../../science/stellar';
import { citations } from '../detail';
import { h, headerRow } from '../dom';
import { wholePercent } from '../format';
import { brightness, solarMasses, years } from './text';

const MODELS_FROM = MODEL_STARS[0]!.mass;
export const STAGE_LABEL: Record<LifeStage['key'], string> = {
  hydrogen: 'Burning hydrogen in the core', helium: 'Burning helium in the core', rest: 'Everything after that',
};
const stageLabel = (key: LifeStage['key'], mass: number) => (key === 'rest' && mass < HELIUM_FLASH_BELOW ? 'Swelling into a red giant' : STAGE_LABEL[key]);

export function stageBar(mass: number): HTMLElement {
  const bar = h('div', { class: 'bar life', 'aria-hidden': 'true' });
  const stages = lifeStages(mass) ?? [{ key: 'hydrogen' as const, percent: 100 }];
  for (const s of stages) {
    const part = h('div', { class: `life-${s.key}` });
    part.style.flexGrow = String(s.percent);
    bar.append(part);
  }
  return bar;
}

function stageList(mass: number): (HTMLElement | string)[] {
  const stages = lifeStages(mass);
  if (!stages) {
    return [h('p', {}, `Burning hydrogen: ${years(hydrogenYears(mass))}, with a large uncertainty. We found no model table for the rest of its life. The universe is about 13.8 billion years old, so no star this small has got that far.`),
      citations(['adams', 'kobayashi'])];
  }
  const list = h('ul', { class: 'shares' }, ...stages.map((s) => h('li', {},
    h('span', { class: `swatch life-${s.key}`, 'aria-hidden': 'true' }), h('span', { class: 'share-name' }, stageLabel(s.key, mass)),
    h('span', { class: 'num' }, `${s.percent.toFixed(1)}%`), h('p', {}, years(s.years)))));
  return [list, mass < HELIUM_FLASH_BELOW ? h('p', { class: 'fine' }, 'The model stops when helium ignites. Helium burning and the end come after that, and are not included in these times.') : '',
    citations(['ekstrom', 'ekstromData'])];
}

function elementsTable(mass: number): (HTMLElement | string)[] {
  const small = mass < MODELS_FROM; // too small for any such star to have died yet
  const kind = mass >= FUELS_FROM.neon ? 'massive' : 'low';
  const process = STAR_PROCESS[kind];
  const body = h('tbody');
  for (const { symbol, how } of elementsMade(mass)) {
    const element = elementBySymbol(symbol)!;
    const share = originShares(element.z).find((s) => s.process === process);
    body.append(h('tr', {}, h('th', { scope: 'row' }, h('a', { href: `./index.html#${symbol}` }, element.name)), h('td', {}, how),
      small || !share ? h('td', {}, small ? 'none yet' : 'none in our chart') : h('td', { class: 'num' }, wholePercent(share.percent, share.exact))));
  }
  const notes = small ? 'No star this small has died yet, so none of these came from one. Choose an element to see where the solar system’s supply came from.'
    : mass < DREDGE_UP_FROM ? 'Stars this light probably never mix their new carbon up to the surface, so most of it stays in the white dwarf. The lower limit is uncertain.'
      : kind === 'low' ? 'Winds carry part of this into space. The rest stays in the white dwarf.'
        : fateOf(mass).remnant === 'black hole' ? 'If the star becomes a black hole, much of this may fall in and never leave.' : 'The explosion scatters most of this. The iron core itself becomes the neutron star. Most of the iron that escapes is made by the explosion, as nickel-56, which decays to iron.';
  return [h('table', { class: 'mix' }, h('caption', {}, `What it makes, and how much of the solar system’s supply came from ${PROCESSES[process].phrase} of all masses`),
    headerRow(['Element', 'Made by', 'Share']), body), h('p', { class: 'fine' }, notes), citations(kind === 'massive' ? ['woosleyJanka', 'sukhbold', 'johnsonChart'] : ['karakas', 'johnsonChart'])];
}

export function renderStar(letter: string, mass: number): (HTMLElement | string)[] {
  const fate = fateOf(mass);
  const fuels = fuelsOf(mass);
  const facts: [string, string][] = [
    ['Brightness', brightness(luminosity(mass))],
    ['Burns hydrogen for', years(hydrogenYears(mass))],
    ...(lifeStages(mass) ? [[mass < HELIUM_FLASH_BELOW ? 'Age when helium ignites' : 'Age at the end', years(lifeYears(mass))] as [string, string]] : []),
    ['Fuels it can burn', fuels.length === 6 ? 'hydrogen, then all the way to silicon' : fuels.join(', ')],
  ];
  return [
    h('h3', { class: 'star-title' }, `Star ${letter}: ${solarMasses(mass)}`),
    h('dl', { class: 'facts' }, ...facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    citations(['eker', mass < 0.8 ? 'adams' : 'ekstrom', 'karakas']),
    h('h4', {}, 'How it ends'),
    h('p', { class: `status status-${fate.status}` }, STATUS_LABEL[fate.status]),
    h('p', {}, h('strong', {}, `${fate.title}. `), fate.text), citations(fate.sources),
    h('h4', {}, 'Stages of its life'), stageBar(mass), ...stageList(mass),
    h('h4', {}, 'Elements it makes'), ...elementsTable(mass),
  ];
}
