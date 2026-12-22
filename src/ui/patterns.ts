import { PROCESS_KEYS, PROCESSES, type ProcessKey } from '../data/processes';
import { h, svg } from './dom';

/** What is drawn inside one 8 x 8 pattern tile, so no process relies on colour alone. */
function marks(key: ProcessKey, stroke: string): SVGElement[] {
  const line = (d: string) => svg('path', { d, stroke, 'stroke-width': 1.5, fill: 'none' });
  switch (key) {
    case 'bigBang': return [svg('circle', { cx: 4, cy: 4, r: 1.5, fill: stroke })];
    case 'cosmicRay': return [line('M0 0L8 8M8 0L0 8')];
    case 'lowMassStar': return [line('M0 4H8')];
    case 'massiveStar': return [line('M-2 2L2 -2M0 8L8 0M6 10L10 6')];
    case 'whiteDwarf': return [line('M-2 6L2 10M0 0L8 8M6 -2L10 2')];
    case 'neutronStar': return [line('M4 0V8')];
  }
}

/** Adds the shared pattern definitions to the page once. */
export function installPatterns(): void {
  if (document.getElementById('origin-patterns')) return;
  const defs = svg('defs');
  for (const key of PROCESS_KEYS) {
    const { fill, mark } = PROCESSES[key];
    defs.append(
      svg('pattern', { id: `pattern-${key}`, width: 8, height: 8, patternUnits: 'userSpaceOnUse' },
        svg('rect', { width: 8, height: 8, fill }), ...marks(key, mark)),
    );
  }
  // Not display:none, which would stop some browsers from painting the patterns.
  document.body.prepend(svg('svg', { id: 'origin-patterns', width: 0, height: 0, 'aria-hidden': 'true', class: 'pattern-defs' }, defs));
}

export const patternFill = (key: ProcessKey): string => `url(#pattern-${key})`;

/** Legend swatch. Decorative: the label beside it carries the meaning. */
export function swatch(key: ProcessKey): SVGElement {
  return svg('svg', { class: 'swatch', width: 22, height: 22, 'aria-hidden': 'true' },
    svg('rect', { width: 22, height: 22, fill: patternFill(key) }));
}

/** Stacked horizontal bar. Decorative: always shown next to the same numbers as text. */
export function stackedBar(shares: ReadonlyArray<{ process: ProcessKey; value: number }>): HTMLElement {
  const bar = h('div', { class: 'bar', 'aria-hidden': 'true' });
  for (const s of shares) {
    if (s.value <= 0) continue;
    const part = svg('svg', { class: 'bar-part' }, svg('rect', { width: '100%', height: '100%', fill: patternFill(s.process) }));
    part.style.flexGrow = String(s.value);
    bar.append(part);
  }
  return bar;
}
