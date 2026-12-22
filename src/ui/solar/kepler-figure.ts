/** Two pictures of Kepler's equation: what the angle E is, and what it does to a planet's speed. */
import { solveKepler } from '../../science/orbit';
import { svg } from '../dom';

const A = 150; // semi-major axis, in drawing units
const CX = 180;
const CY = 175;

/** A stretched ellipse, so that the difference between M and E can be seen. */
export function keplerFigure(e: number): SVGElement {
  const b = A * Math.sqrt(1 - e * e);
  const onEllipse = (E: number): [number, number] => [CX + A * Math.cos(E), CY - b * Math.sin(E)];
  const onCircle = (E: number): [number, number] => [CX + A * Math.cos(E), CY - A * Math.sin(E)];
  const line = ([x1, y1]: [number, number], [x2, y2]: [number, number], cls: string) => svg('line', { x1, y1, x2, y2, class: cls });
  const label = (text: string, x: number, y: number, cls = 'fig-text') => {
    const t = svg('text', { x, y, class: cls });
    t.textContent = text;
    return t;
  };
  const centre: [number, number] = [CX, CY];
  const sun: [number, number] = [CX + A * e, CY];
  const M = Math.PI / 4;
  const { E } = solveKepler(M, e);
  const [px, py] = onEllipse(E);
  const [qx, qy] = onCircle(E);
  const arc = 34;

  const root = svg('svg', { viewBox: '0 0 360 350', 'aria-hidden': 'true', class: 'kepler-figure' });
  root.append(
    svg('circle', { cx: CX, cy: CY, r: A, class: 'fig-guide' }),
    svg('ellipse', { cx: CX, cy: CY, rx: A, ry: b, class: 'fig-orbit' }),
    line([CX - A, CY], [CX + A, CY], 'fig-guide'),
    line(centre, onCircle(M), 'fig-dash'),
    line(centre, [qx, qy], 'fig-line'),
    line([qx, qy], [qx, CY], 'fig-dash'),
    svg('path', { d: `M${CX + arc} ${CY}A${arc} ${arc} 0 0 0 ${CX + arc * Math.cos(E)} ${CY - arc * Math.sin(E)}`, class: 'fig-line' }),
    // Sixteen positions at equal steps of time (equal steps of M).
    ...Array.from({ length: 16 }, (_, k) => {
      const [cx, cy] = onEllipse(solveKepler((k * Math.PI) / 8, e).E);
      return svg('circle', { cx, cy, r: 3.5, class: 'fig-dot' });
    }),
    svg('circle', { cx: sun[0], cy: sun[1], r: 9, class: 'fig-sun' }),
    svg('circle', { cx: px, cy: py, r: 7, class: 'fig-planet' }),
    label('Sun', sun[0] - 14, sun[1] + 26),
    label('E', CX + 14, CY - 12, 'fig-text fig-symbol'),
    label('M', onCircle(M)[0] + 6, onCircle(M)[1] - 4, 'fig-text fig-symbol'),
    label('planet', px - 58, py + 5),
  );
  return root;
}
