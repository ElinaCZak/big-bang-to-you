/**
 * Names and markers laid over either view as ordinary HTML text. Hidden from screen readers,
 * which get the same names from the list of worlds and the description.
 */
import { WORLDS } from '../../data/planets';
import { h } from '../dom';
import type { Placed } from './scene';

/** Worlds drawn smaller than this radius, in pixels, get a hollow ring to show where they are. */
const MARKER_BELOW = 3;
const MARKER_RADIUS = 6;
const PICK_DISTANCE = 24;

export function createLabels() {
  const items = new Map(WORLDS.map((w) => [w.id, { name: h('span', { class: 'map-name' }, w.name), ring: h('span', { class: 'map-ring' }) }]));
  const root = h('div', { class: 'map-labels', 'aria-hidden': 'true' }, ...[...items.values()].flatMap((i) => [i.ring, i.name]));
  let last: Placed[] = [];

  return {
    root,
    update(placed: Placed[], selectedId: string, width: number, height: number): void {
      last = placed;
      // The chosen world gets its name first, then the Sun, then from large to small.
      const rank = (p: Placed) => (p.body.world.id === selectedId ? Infinity : p.body.world.radiusKm);
      const taken: { x: number; y: number; w: number }[] = [];
      for (const p of [...placed].sort((a, b) => rank(b) - rank(a))) {
        const { name, ring } = items.get(p.body.world.id)!;
        const onScreen = p.visible && p.x > 0 && p.x < width && p.y > 0 && p.y < height;
        ring.hidden = !onScreen || p.r >= MARKER_BELOW;
        ring.style.transform = `translate(${p.x - MARKER_RADIUS}px, ${p.y - MARKER_RADIUS}px)`;
        const w = p.body.world.name.length * 8 + 6;
        const half = Math.max(p.reach, MARKER_RADIUS);
        // Beside the world, or in the corner of the view if the world fills it.
        const x = Math.max(6, Math.min(p.x + half + 5, width - w - 4));
        const y = Math.min(Math.max(p.y - 10, 4), height - 24);
        const clash = taken.some((t) => x < t.x + t.w && t.x < x + w && Math.abs(y - t.y) < 19);
        name.hidden = !onScreen || clash;
        name.style.transform = `translate(${x}px, ${y}px)`;
        name.classList.toggle('is-selected', p.body.world.id === selectedId);
        if (!name.hidden) taken.push({ x, y, w });
      }
    },
    /** The world nearest to a click, if there is one close by. */
    pick(x: number, y: number): string | null {
      const near = last
        .filter((p) => p.visible)
        .map((p) => ({ id: p.body.world.id, gap: Math.hypot(p.x - x, p.y - y) - p.r }))
        .sort((a, b) => a.gap - b.gap)[0];
      return near && near.gap < PICK_DISTANCE ? near.id : null;
    },
  };
}
