import './ui/shell';
import { BODY } from './data/body';
import { ELEMENTS, elementByNumber, elementBySymbol, type ElementRecord } from './data/elements';
import { PROCESS_KEYS, PROCESSES, SPECIAL_ORIGINS, type ProcessKey } from './data/processes';
import { bodyByProcess, bodyRows } from './science/composition';
import { roundToTotal } from './science/rounding';
import { renderDetail, renderNotes } from './ui/detail';
import { byId, h, headerRow } from './ui/dom';
import { mass, oneDecimal, percent, scientific } from './ui/format';
import { installPatterns, stackedBar, swatch } from './ui/patterns';
import { createPeriodicTable, matches, originSentence, type Filter } from './ui/table';

installPatterns();

// --- Periodic table and element panel ---------------------------------------------
const detail = byId('detail');
const notes = byId('notes');
const announcer = byId('announcer');

const table = createPeriodicTable((element) => {
  show(element);
  history.replaceState(null, '', `#${element.symbol}`); // a link to this element can be shared
  announcer.textContent = `${element.name} selected. Its details follow the table.`;
  // On a narrow screen the panel sits below the table, so bring it into view.
  const box = detail.getBoundingClientRect();
  if (box.top > window.innerHeight * 0.8) detail.scrollIntoView({ block: 'start' });
});
byId('table-mount').replaceWith(table.root);

function show(element: ElementRecord): void {
  table.select(element.z);
  detail.replaceChildren(renderDetail(element));
  notes.replaceChildren(renderNotes(element) ?? '');
}

const fromHash = () => elementBySymbol(decodeURIComponent(location.hash.slice(1)));
const linked = fromHash();
show(linked ?? elementByNumber(26)); // iron: two kinds of explosion, and it is in blood
if (linked) { // arriving from a link, such as one on the solar system page: go straight to the story
  detail.scrollIntoView({ block: 'start' });
  announcer.textContent = `${linked.name} selected. Its details follow the table.`;
}
window.addEventListener('hashchange', () => { const e = fromHash(); if (e) show(e); });

// --- Legend, which also filters ---------------------------------------------------
let filter: Filter = null;
const legend = byId('legend');
const filterStatus = byId('filter-status');
const entries: { key: Exclude<Filter, null>; label: string }[] = [
  ...PROCESS_KEYS.map((key) => ({ key, label: PROCESSES[key].label })),
  { key: 'decay', label: SPECIAL_ORIGINS.decay.label },
  { key: 'humanMade', label: SPECIAL_ORIGINS.humanMade.label },
];
const legendButtons = entries.map(({ key, label }) => {
  const mark = key === 'decay' || key === 'humanMade'
    ? h('span', { class: `swatch swatch-${key}`, 'aria-hidden': 'true' })
    : swatch(key);
  const button = h('button', { type: 'button', class: 'legend-item', 'aria-pressed': 'false' }, mark, label);
  button.addEventListener('click', () => {
    filter = filter === key ? null : key;
    legendButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(entries[i]?.key === filter)));
    table.setFilter(filter);
    const count = ELEMENTS.filter((e) => filter && matches(e.z, filter)).length;
    filterStatus.textContent = filter ? `${label}: ${count} elements highlighted. Press again to show all.` : '';
  });
  legend.append(h('li', {}, button));
  return button;
});

// --- Switch between the picture and the same data as a table ----------------------
const chartView = byId('chart-view');
const listView = byId('list-view');
const viewButton = byId<HTMLButtonElement>('view-toggle');
viewButton.addEventListener('click', () => {
  const showList = listView.hidden;
  if (showList && !listView.hasChildNodes()) listView.append(dataTable());
  listView.hidden = !showList;
  chartView.hidden = showList;
  viewButton.textContent = showList ? 'Show as periodic table' : 'Show as data table';
});

function dataTable(): HTMLElement {
  const body = h('tbody');
  for (const e of ELEMENTS) {
    const amount = BODY[e.symbol];
    body.append(h('tr', {},
      h('td', { class: 'num' }, String(e.z)),
      h('th', { scope: 'row' }, `${e.name} (${e.symbol})`),
      h('td', {}, originSentence(e.z)),
      h('td', { class: 'num' }, amount ? (amount.upperLimit ? 'under ' : '') + mass(amount.grams) : 'not listed')));
  }
  return h('table', {},
    h('caption', {}, 'All 118 elements, where they were made, and how much is in a 70 kg body'),
    headerRow(['Number', 'Element', 'Origin', 'In the body']), body);
}

// --- Your body, by origin ----------------------------------------------------------
const byAtoms = bodyByProcess('atoms');
const byMass = bodyByProcess('mass');
const rounded = (shares: Record<ProcessKey, number>) => roundToTotal(PROCESS_KEYS.map((k) => shares[k]), 100, 1);
const atomPercents = rounded(byAtoms);
const massPercents = rounded(byMass);
const rows = bodyRows();
const hydrogen = rows.find((r) => r.element.symbol === 'H');

byId('hydrogen-atoms').textContent = percent(hydrogen?.atomPercent ?? 0);
byId('hydrogen-mass').textContent = percent(hydrogen?.massPercent ?? 0);
byId('bar-atoms').append(stackedBar(PROCESS_KEYS.map((k) => ({ process: k, value: byAtoms[k] }))));
byId('bar-mass').append(stackedBar(PROCESS_KEYS.map((k) => ({ process: k, value: byMass[k] }))));

const originRows = h('tbody');
PROCESS_KEYS.forEach((key, i) => {
  originRows.append(h('tr', {},
    h('th', { scope: 'row' }, h('span', { class: 'row-label' }, swatch(key), PROCESSES[key].label)),
    h('td', { class: 'num' }, oneDecimal(atomPercents[i] ?? 0)),
    h('td', { class: 'num' }, oneDecimal(massPercents[i] ?? 0))));
});
byId('body-origins').append(h('caption', {}, 'Where the atoms in a 70 kg body were made'),
  headerRow(['Made by', 'Share of atoms', 'Share of mass']), originRows);

const elementRows = h('tbody');
for (const r of rows) {
  elementRows.append(h('tr', {},
    h('th', { scope: 'row' }, r.element.name),
    h('td', { class: 'num' }, mass(r.grams)),
    h('td', { class: 'num' }, scientific(r.atoms)),
    h('td', { class: 'num' }, percent(r.atomPercent)),
    h('td', { class: 'num' }, percent(r.massPercent))));
}
byId('body-elements').append(h('caption', {}, 'Elements in a 70 kg body, from the most mass to the least'),
  headerRow(['Element', 'Mass', 'Atoms', 'Share of atoms', 'Share of mass']), elementRows);
