/** The flat map: the same positions seen from straight above the Sun's north side, drawn as SVG. */
import type { Vec3 } from '../../science/orbit';
import { svg } from '../dom';
import { spanPixels, type Placed, type View } from './scene';

export function createView2d(): View {
  const root = svg('svg', { 'aria-hidden': 'true' }); // the container has the name and description
  return {
    element: root,
    render(frame, width, height) {
      root.setAttribute('viewBox', `0 0 ${width} ${height}`);
      const scale = spanPixels(width, height, true) / frame.extent;
      // Looking straight down simply drops the z coordinate. y is flipped: SVG counts downwards.
      const toScreen = (p: Vec3): [number, number] => [
        width / 2 + (p[0] - frame.focus[0]) * scale,
        height / 2 - (p[1] - frame.focus[1]) * scale,
      ];
      const placed: Placed[] = frame.bodies.map((body) => {
        const [x, y] = toScreen(body.at);
        return { body, x, y, r: body.radius * scale, reach: body.reach * scale, visible: true };
      });
      root.replaceChildren(
        ...frame.bodies.filter((b) => b.path.length).map((b) => svg('path', {
          d: `M${b.path.map((p) => toScreen(p).map((v) => v.toFixed(2)).join(' ')).join('L')}`,
          fill: 'none', stroke: b === frame.selected ? '#ecebe6' : '#565c65', 'stroke-width': 1,
        })),
        ...placed.map(({ body, x, y, r }) => svg('circle', { cx: x, cy: y, r, fill: body.world.colour })),
      );
      return placed;
    },
    dispose() {},
  };
}
