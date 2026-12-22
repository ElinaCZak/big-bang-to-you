import { ELEMENTS, gridPosition, type ElementRecord } from '../data/elements';
import { originShares, specialOrigin } from '../data/origins';
import { PROCESSES, SPECIAL_ORIGINS, type ProcessKey, type SpecialOrigin } from '../data/processes';
import { h, svg } from './dom';
import { wholePercent } from './format';
import { patternFill } from './patterns';

export type Filter = ProcessKey | SpecialOrigin | null;

/** One sentence naming every origin of an element; also the accessible name of its square. */
export function originSentence(z: number): string {
  const special = specialOrigin(z);
  if (special) return SPECIAL_ORIGINS[special].label;
  return [...originShares(z)]
    .sort((a, b) => b.exact - a.exact)
    .map((s) => `${wholePercent(s.percent, s.exact)} from ${PROCESSES[s.process].phrase}`)
    .join(', ');
}

/** The coloured background: bands from the bottom up, largest share lowest. */
function bands(z: number): SVGElement {
  const art = svg('svg', { class: 'cell-art', 'aria-hidden': 'true' });
  let bottom = 100;
  for (const s of [...originShares(z)].sort((a, b) => b.exact - a.exact)) {
    bottom -= s.exact;
    art.append(svg('rect', { x: 0, width: '100%', y: `${Math.max(0, bottom)}%`, height: `${s.exact}%`, fill: patternFill(s.process) }));
  }
  return art;
}

export interface PeriodicTable {
  readonly root: HTMLElement;
  select(z: number): void;
  setFilter(filter: Filter): void;
}

/**
 * The table is a set of ordinary buttons laid out with CSS grid. Only one of them is in
 * the Tab order at a time ("roving tabindex"); arrow keys move between neighbours, so a
 * keyboard user does not have to press Tab 118 times to get past it.
 */
export function createPeriodicTable(onSelect: (element: ElementRecord) => void): PeriodicTable {
  const root = h('div', { class: 'ptable', role: 'group', 'aria-label': 'Periodic table', 'aria-describedby': 'table-help' });
  const buttons = new Map<number, HTMLButtonElement>();

  for (const element of ELEMENTS) {
    const { z, symbol, name } = element;
    const { col, row } = gridPosition(z);
    const special = specialOrigin(z);
    const button = h('button', {
      type: 'button',
      class: special ? `cell cell-${special}` : 'cell cell-filled',
      'data-z': String(z),
      // Starts with the visible text ("26 Fe") so that voice control can find the button.
      'aria-label': `${z} ${symbol} ${name}. ${originSentence(z)}`,
      'aria-pressed': 'false',
      tabindex: z === 1 ? '0' : '-1',
    });
    button.style.gridColumn = String(col);
    button.style.gridRow = String(row);
    if (!special) button.append(bands(z));
    button.append(h('span', { class: 'cell-number' }, String(z)), ' ', h('span', { class: 'cell-symbol' }, symbol));
    button.addEventListener('click', () => onSelect(element));
    buttons.set(z, button);
    root.append(button);
  }

  const focusCell = (z: number) => {
    for (const [other, b] of buttons) b.tabIndex = other === z ? 0 : -1;
    buttons.get(z)?.focus();
  };

  root.addEventListener('keydown', (event) => {
    const z = Number((event.target as HTMLElement).closest<HTMLElement>('.cell')?.dataset['z']);
    if (!z || event.ctrlKey || event.metaKey || event.altKey) return;
    const next = neighbour(z, event.key);
    if (next === null) return;
    event.preventDefault(); // stop the arrow keys from also scrolling the page
    focusCell(next);
  });

  return {
    root,
    select(z) {
      for (const [other, b] of buttons) {
        b.setAttribute('aria-pressed', String(other === z));
        b.tabIndex = other === z ? 0 : -1;
      }
    },
    setFilter(filter) {
      for (const [z, b] of buttons) b.classList.toggle('is-muted', filter !== null && !matches(z, filter));
    },
  };
}

export function matches(z: number, filter: Exclude<Filter, null>): boolean {
  return specialOrigin(z) === filter || originShares(z).some((s) => s.process === filter);
}

/** The element an arrow key leads to: nearest in that direction in the same row or column. */
export function neighbour(z: number, key: string): number | null {
  if (key === 'Home') return 1;
  if (key === 'End') return 118;
  const from = gridPosition(z);
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
  if (!step) return null;
  const [dx = 0, dy = 0] = step;
  let best: { z: number; d: number } | null = null;
  for (const e of ELEMENTS) {
    const p = gridPosition(e.z);
    const d = dx !== 0 ? (p.col - from.col) * dx : (p.row - from.row) * dy;
    const aligned = dx !== 0 ? p.row === from.row : p.col === from.col;
    if (aligned && d > 0 && (!best || d < best.d)) best = { z: e.z, d };
  }
  return best?.z ?? z;
}
