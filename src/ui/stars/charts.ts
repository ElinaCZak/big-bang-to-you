/** Line charts, drawn as SVG with D3's scales and line generator. Always shown with the same numbers as text. */
import { scaleLinear, scaleLog } from 'd3-scale';
import { line } from 'd3-shape';
import { svg } from '../dom';

const HEIGHT = 280;
const MARGIN = { top: 14, right: 16, bottom: 44, left: 74 };

export interface Star { readonly letter: string; readonly mass: number; readonly colour: string }

const text = (x: number, y: number, content: string, attrs: Record<string, string | number> = {}) => {
  const t = svg('text', { x, y, class: 'chart-text', ...attrs });
  t.textContent = content;
  return t;
};

interface MassChart {
  readonly value: (mass: number) => number;
  readonly yDomain: readonly [number, number];
  readonly yTicks: readonly [number, string][];
  /** Mass range covered by the published relation; outside it the line is dashed. */
  readonly solid: readonly [number, number];
}

/** A quantity against mass. Both axes are logarithmic, so each step multiplies instead of adding. */
export function massChart(width: number, { value, yDomain, yTicks, solid }: MassChart, stars: readonly Star[]): SVGElement {
  const x = scaleLog([0.1, 100], [MARGIN.left, width - MARGIN.right]);
  const y = scaleLog(yDomain, [HEIGHT - MARGIN.bottom, MARGIN.top]);
  const root = svg('svg', { width, height: HEIGHT, viewBox: `0 0 ${width} ${HEIGHT}`, 'aria-hidden': 'true' });
  for (const [v, label] of yTicks) {
    root.append(svg('line', { x1: MARGIN.left, x2: width - MARGIN.right, y1: y(v), y2: y(v), class: 'chart-grid' }), text(MARGIN.left - 8, y(v) + 4, label, { 'text-anchor': 'end' }));
  }
  for (const m of [0.1, 1, 10, 100]) root.append(text(x(m), HEIGHT - MARGIN.bottom + 20, String(m), { 'text-anchor': m === 100 ? 'end' : 'middle' }));
  root.append(text((MARGIN.left + width - MARGIN.right) / 2, HEIGHT - 6, 'Mass at birth, in solar masses', { 'text-anchor': 'middle' }));

  const path = line<number>((m) => x(m), (m) => y(value(m)));
  const stretch = (from: number, to: number, cls: string) => {
    const masses = Array.from({ length: 81 }, (_, i) => Math.min(to, from * (to / from) ** (i / 80)));
    root.append(svg('path', { d: path(masses) ?? '', class: cls }));
  };
  stretch(0.1, solid[0], 'chart-line chart-dashed');
  stretch(solid[0], solid[1], 'chart-line');
  stretch(solid[1], 100, 'chart-line chart-dashed');

  const rising = value(100) > value(0.1);
  // Star A is a circle and star B a square, so colour is never the only difference.
  stars.forEach(({ letter, mass, colour }, i) => {
    const [cx, cy] = [x(mass), y(value(mass))];
    const toLeft = rising === (i === 0) || cx > width - 30; // never past the right edge
    root.append(
      i === 0 ? svg('circle', { cx, cy, r: 7, fill: colour, class: 'chart-mark' }) : svg('rect', { x: cx - 6.5, y: cy - 6.5, width: 13, height: 13, fill: colour, class: 'chart-mark' }),
      // On the side of the line that is empty: A above it, B below it.
      text(toLeft ? cx - 11 : cx + 11, cy + (i === 0 ? -9 : 20), letter, { class: 'chart-text chart-strong', 'text-anchor': toLeft ? 'end' : 'start' }),
    );
  });
  return root;
}

export interface CurvePoint { readonly label: string; readonly nucleons: number; readonly energy: number; readonly show?: 'above' | 'high' | 'end' }

/** Binding energy per nucleon against the size of the nucleus. */
export function bindingChart(width: number, points: readonly CurvePoint[], onRead: (point: CurvePoint) => void): SVGElement {
  const height = 340;
  const left = 44;
  const x = scaleLinear([0, 245], [left, width - MARGIN.right]);
  const y = scaleLinear([0, 10.6], [height - MARGIN.bottom, MARGIN.top]);
  const root = svg('svg', { width, height, viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' });
  for (const v of [0, 2, 4, 6, 8]) root.append(svg('line', { x1: left, x2: width - MARGIN.right, y1: y(v), y2: y(v), class: 'chart-grid' }), text(left - 8, y(v) + 4, String(v), { 'text-anchor': 'end' }));
  for (const v of [0, 50, 100, 150, 200]) root.append(text(x(v), height - MARGIN.bottom + 20, String(v), { 'text-anchor': 'middle' }));
  root.append(text((left + width - MARGIN.right) / 2, height - 6, 'Particles in the nucleus', { 'text-anchor': 'middle' }));

  // The peak splits the chart: joining pays on the left of it, splitting pays on the right.
  const peak = x(60);
  root.append(svg('line', { x1: peak, x2: peak, y1: y(8.4), y2: y(0), class: 'chart-line chart-dashed' }),
    text(peak - 8, y(3.1), 'Joining', { 'text-anchor': 'end' }), text(peak - 8, y(2.4), 'pays', { 'text-anchor': 'end' }),
    text(peak + 8, y(3.1), 'Splitting'), text(peak + 8, y(2.4), 'pays'));
  root.append(svg('path', { d: line<CurvePoint>((p) => x(p.nucleons), (p) => y(p.energy))(points) ?? '', class: 'chart-line' }));
  for (const p of points) {
    root.append(svg('circle', { cx: x(p.nucleons), cy: y(p.energy), r: 4, class: 'chart-dot' }));
    if (p.show === 'above') root.append(text(x(p.nucleons), y(p.energy) - 11, p.label, { 'text-anchor': 'middle' }));
    if (p.show === 'end') root.append(text(width - 4, y(p.energy) - 14, p.label, { 'text-anchor': 'end' }));
    // The curve is crowded here, so the name sits above it on a thin stalk.
    if (p.show === 'high') root.append(svg('line', { x1: x(p.nucleons), x2: x(p.nucleons), y1: y(p.energy) - 6, y2: y(9.75), class: 'chart-stalk' }), text(x(p.nucleons) - 4, y(9.85), p.label));
  }
  root.addEventListener('pointermove', (e) => {
    const at = (e as PointerEvent).clientX - root.getBoundingClientRect().left;
    onRead(points.reduce((a, b) => (Math.abs(x(b.nucleons) - at) < Math.abs(x(a.nucleons) - at) ? b : a)));
  });
  return root;
}
