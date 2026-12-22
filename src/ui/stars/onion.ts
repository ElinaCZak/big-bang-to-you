/** The layers inside a massive star, as a flat cross-section. Flat, because a 3D ball would hide them. */
import { SHELLS, type Shell } from '../../data/stars';
import { svg } from '../dom';

/**
 * Fill and number colour, from the outside in. Hotter burning is lighter; the two layers that
 * burn nothing are grey. Numbers carry the identity, so colour is never needed to tell them apart.
 */
export const SHELL_COLOURS: readonly (readonly [fill: string, number: string])[] = [
  ['#2b2f35', '#ecebe6'], ['#4a2e14', '#ecebe6'], ['#6e4317', '#ecebe6'], ['#8c5518', '#ecebe6'],
  ['#c07a25', '#0c0d0f'], ['#dc9238', '#0c0d0f'], ['#f3bd78', '#0c0d0f'], ['#dfe3e8', '#0c0d0f'],
];
const CORE = 25;
const STEP = 23.5;

export function onion(onPick: (shell: Shell) => void): { root: SVGElement; select: (id: string) => void } {
  const root = svg('svg', { viewBox: '0 0 400 400', 'aria-hidden': 'true', class: 'onion' });
  const outer = (i: number) => CORE + STEP * (SHELLS.length - 1 - i);
  const rings = SHELLS.map((shell, i) => {
    const [fill, ink] = SHELL_COLOURS[i]!;
    const isCore = i === SHELLS.length - 1;
    const number = svg('text', { x: 200, y: 200 - (isCore ? 0 : outer(i) - STEP / 2) + 6, 'text-anchor': 'middle', fill: ink, class: 'onion-number' });
    number.textContent = String(i + 1);
    const group = svg('g', {}, svg('circle', { cx: 200, cy: 200, r: outer(i), fill, class: 'onion-ring' }), number);
    group.addEventListener('click', () => onPick(shell));
    return group;
  });
  const outline = [0, 1].map(() => svg('circle', { cx: 200, cy: 200, r: 0, class: 'onion-selected' }));
  root.append(...rings, ...outline);
  return {
    root,
    select(id) {
      const i = SHELLS.findIndex((s) => s.id === id);
      outline[0]!.setAttribute('r', String(outer(i)));
      outline[1]!.setAttribute('r', String(i === SHELLS.length - 1 ? 0 : outer(i + 1)));
    },
  };
}
