/**
 * The two ways of drawing the solar system. Drawing units: 10 units = 1 au in true scale.
 *
 * TRUE: every distance and every radius is multiplied by the same number. Honest, but the
 * planets are far too small to see from any distance that shows their orbits.
 *
 * VISIBLE: not real. Distances are square-rooted, which pulls the outer planets in, and
 * radii are raised to the power 0.45 on a separate, much larger scale. Both functions
 * always increase, so the order survives: further is still further, bigger still bigger.
 * Directions are unchanged. The Sun has its own size, or it would cover Mercury's orbit. The scale for planets
 * is the largest round number that keeps neighbours from overlapping (tested).
 */
import { length, type Vec3 } from './orbit';
import { kmToAu } from './units';

export type ScaleMode = 'true' | 'visible';

const UNITS_PER_AU = 10;
const EARTH_RADIUS_KM = 6371.0084;
const VISIBLE_SUN_RADIUS = 3;

export function drawnDistance(au: number, mode: ScaleMode): number {
  return UNITS_PER_AU * (mode === 'true' ? au : Math.sqrt(au));
}

/** Moves a position to its drawn place, keeping its direction from the Sun. */
export function drawnPosition(v: Vec3, mode: ScaleMode): Vec3 {
  const r = length(v);
  if (r === 0) return [0, 0, 0];
  const k = drawnDistance(r, mode) / r;
  return [v[0] * k, v[1] * k, v[2] * k];
}

export function drawnRadius(km: number, mode: ScaleMode, isSun = false): number {
  if (mode === 'true') return UNITS_PER_AU * kmToAu(km);
  return isSun ? VISIBLE_SUN_RADIUS : 0.6 * (km / EARTH_RADIUS_KM) ** 0.45;
}
