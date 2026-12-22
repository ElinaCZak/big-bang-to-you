/** What to draw, worked out once and shared by the 3D view and the flat map. */
import { WORLDS, type World } from '../../data/planets';
import { orbitPath, positionAt, type Vec3 } from '../../science/orbit';
import { drawnDistance, drawnPosition, drawnRadius, type ScaleMode } from '../../science/scale';

export interface Body {
  readonly world: World;
  /** Real position, in au from the Sun. */
  readonly au: Vec3;
  /** Drawn position, radius and orbit, in drawing units from the Sun. */
  readonly at: Vec3;
  readonly radius: number;
  /** Radius including any rings. */
  readonly reach: number;
  readonly path: readonly Vec3[];
}

export type Framing = 'system' | 'inner' | 'close';

export interface Frame {
  readonly bodies: readonly Body[];
  readonly selected: Body;
  /** The point in the middle of the view. */
  readonly focus: Vec3;
  /** Drawing units that must fit between the middle of the view and its edge. */
  readonly extent: number;
  /** Camera direction, radians: around the ecliptic north axis, and above the ecliptic. */
  readonly azimuth: number;
  readonly elevation: number;
}

/** Where a world lands on the screen, in CSS pixels from the top left of the view. */
export interface Placed {
  readonly body: Body;
  readonly x: number;
  readonly y: number;
  readonly r: number;
  /** Radius including any rings. */
  readonly reach: number;
  readonly visible: boolean;
}

export interface View {
  readonly element: Element;
  render(frame: Frame, width: number, height: number): Placed[];
  dispose(): void;
}

export function buildBodies(jd: number, mode: ScaleMode): Body[] {
  return WORLDS.map((world) => {
    const au: Vec3 = world.orbit ? positionAt(world.orbit, jd) : [0, 0, 0];
    const radius = drawnRadius(world.radiusKm, mode, world.id === 'sun');
    return {
      world, au, radius,
      at: drawnPosition(au, mode),
      reach: radius * Math.max(1, ...(world.rings ?? []).map((r) => r.outerKm / world.radiusKm)),
      path: world.orbit ? orbitPath(world.orbit, jd).map((p) => drawnPosition(p, mode)) : [],
    };
  });
}

/** How much the view must take in for each framing, with a small margin. */
export function framingExtent(framing: Framing, selected: Body, mode: ScaleMode): number {
  if (framing === 'system') return drawnDistance(50, mode); // Pluto's furthest point is 49 au
  if (framing === 'inner') return drawnDistance(1.8, mode); // Mars's furthest point is 1.67 au
  return selected.reach * 1.9;
}

/**
 * Pixels that `extent` covers. The 3D view may go a little past the top and bottom, because
 * orbits seen at an angle look flatter than they are wide.
 */
export const spanPixels = (width: number, height: number, flat: boolean): number =>
  Math.min(width, flat ? height : height * 1.4) / 2;

export const subtract = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
