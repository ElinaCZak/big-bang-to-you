import { BODY, REFERENCE_BODY_GRAMS } from '../data/body';
import type { ElementRecord } from '../data/elements';
import { originShares, specialOrigin } from '../data/origins';
import { worldsWith } from '../data/planets';
import { PROCESSES, SPECIAL_ORIGINS, type ProcessKey } from '../data/processes';
import { source } from '../data/sources';
import { NOTES, R_PROCESS_NOTE, STATUS_LABEL, type Note } from '../data/stories';
import { gramsToAtoms } from '../science/units';
import { h } from './dom';
import { mass, percent, scientific, wholePercent } from './format';
import { stackedBar, swatch } from './patterns';

/** Links to sources by name, so a claim can be checked where it is made. */
export function citations(keys: readonly string[]): HTMLElement {
  const p = h('p', { class: 'cite' }, keys.length > 1 ? 'Sources: ' : 'Source: ');
  keys.forEach((key, i) => {
    const s = source(key);
    if (i > 0) p.append('; ');
    p.append(h('a', { href: s.url }, s.title));
  });
  return p;
}

export function noteBlock(note: Note): HTMLElement {
  return h('div', { class: 'note' },
    h('p', { class: `status status-${note.status}` }, STATUS_LABEL[note.status]),
    h('p', {}, note.text),
    citations(note.sources));
}

/** Comparisons on the stars page that show how each kind of star works. */
const STAR_PAGES: Partial<Record<ProcessKey, readonly [href: string, text: string]>> = {
  lowMassStar: ['./stars.html#1,3', 'See how low-mass stars live and what they make'],
  massiveStar: ['./stars.html#1,20', 'See how massive stars live and what they make'],
};

function originSection(element: ElementRecord): HTMLElement {
  const section = h('section', {}, h('h3', {}, 'Where it was made'));
  const special = specialOrigin(element.z);
  if (special) {
    const info = SPECIAL_ORIGINS[special];
    section.append(h('p', {}, h('strong', {}, `${info.label}. `), info.summary), citations(info.sources));
    return section;
  }
  const shares = [...originShares(element.z)].sort((a, b) => b.exact - a.exact);
  section.append(stackedBar(shares.map((s) => ({ process: s.process, value: s.exact }))));
  const list = h('ul', { class: 'shares' });
  for (const s of shares) {
    const p = PROCESSES[s.process];
    list.append(h('li', {}, swatch(s.process),
      h('span', { class: 'share-name' }, p.label), h('span', { class: 'num' }, wholePercent(s.percent, s.exact)),
      h('p', {}, p.summary, ...(STAR_PAGES[s.process] ? [' ', h('a', { href: STAR_PAGES[s.process]![0] }, STAR_PAGES[s.process]![1]), '.'] : []))));
  }
  section.append(list, h('p', { class: 'fine' }, 'Shares are approximate, measured from the areas in Johnson’s chart.'),
    citations(['johnsonChart', ...new Set(shares.flatMap((s) => PROCESSES[s.process].sources))]));
  return section;
}

function bodySection(element: ElementRecord): HTMLElement {
  const section = h('section', {}, h('h3', {}, 'In a 70 kg human body'));
  const amount = BODY[element.symbol];
  if (!amount) {
    section.append(h('p', {}, 'Our source lists no amount for this element. That does not mean there is none.'), citations(['nbs138']));
    return section;
  }
  const { grams, upperLimit } = amount;
  const prefix = upperLimit ? 'less than ' : '';
  const rows: [string, string][] = [
    ['Mass', prefix + mass(grams)],
    ['Share of body mass', prefix + percent((100 * grams) / REFERENCE_BODY_GRAMS)],
  ];
  if (element.weight !== null) rows.push(['Number of atoms', prefix + scientific(gramsToAtoms(grams, element.weight))]);
  const dl = h('dl', { class: 'facts' });
  for (const [k, v] of rows) dl.append(h('div', {}, h('dt', {}, k), h('dd', { class: 'num' }, v)));
  section.append(dl);
  if (upperLimit) section.append(h('p', {}, 'The source gives only an upper limit, so the true amount is lower than this.'));
  section.append(citations(element.weight === null ? ['nbs138'] : ['nbs138', 'ciaaw', 'avogadro']));
  return section;
}

/** The link onwards: which worlds hold this element. Null if we have figures for none. */
function solarSystemSection(element: ElementRecord): HTMLElement | null {
  const worlds = worldsWith(element.symbol);
  if (worlds.length === 0) return null;
  return h('section', {}, h('h3', {}, 'Where it ended up'),
    h('ul', { class: 'worlds' }, ...worlds.map(({ world, text }) =>
      h('li', {}, h('a', { href: `./solar-system.html#${world.id}` }, world.name), `: ${text}`))),
    h('p', { class: 'fine' }, 'Approximate, by mass. The figures for giant planets and the Sun cover only the outer layers. Follow a link for sources.'));
}

export function renderDetail(element: ElementRecord): DocumentFragment {
  const { z, symbol, name, weight } = element;
  const out = document.createDocumentFragment();
  out.append(h('header', { class: 'detail-head' },
    h('span', { class: 'detail-symbol', 'aria-hidden': 'true' }, symbol),
    h('div', {}, h('h2', { id: 'detail-title' }, name),
      h('p', {}, `${symbol}, number ${z}${weight === null ? '' : `, atomic weight ${weight}`}`))));
  out.append(originSection(element));
  out.append(bodySection(element));
  out.append(solarSystemSection(element) ?? '');
  return out;
}

/** What is known about this element in particular, and how firmly. Null if we have nothing to add. */
export function renderNotes(element: ElementRecord): HTMLElement | null {
  const notes = [...(NOTES[element.symbol] ?? [])];
  if (originShares(element.z).some((s) => s.process === 'neutronStar')) notes.push(R_PROCESS_NOTE);
  if (notes.length === 0) return null;
  return h('div', { class: 'notes' }, h('h3', {}, `${element.name}: what is known, and how well`), ...notes.map(noteBlock));
}
