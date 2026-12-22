/**
 * Where a planet is on a given date.
 *
 * Method: E. M. Standish and J. G. Williams, "Approximate Positions of the Planets"
 * (source: jplApprox). An orbit is an ellipse with the Sun at one focus. Six numbers fix
 * the ellipse, its tilt in space, and the planet's place on it. They drift slowly, so
 * each has a rate of change per century.
 */

export type Vec3 = readonly [number, number, number];

/** Angles in degrees, distances in astronomical units (au), rates per Julian century. */
export interface OrbitalElements {
  /** Semi-major axis: half the long axis of the ellipse. Sets its size. */
  readonly a: number;
  /** Eccentricity: 0 is a circle, close to 1 is a long thin ellipse. */
  readonly e: number;
  /** Inclination: tilt of the orbit against the plane of Earth's orbit (the ecliptic). */
  readonly i: number;
  /** Mean longitude: where the planet would be if it moved at constant speed. */
  readonly L: number;
  /** Longitude of perihelion: direction of the closest point to the Sun. */
  readonly peri: number;
  /** Longitude of the ascending node: where the orbit crosses the ecliptic going north. */
  readonly node: number;
}

export interface Orbit {
  /** Elements on 1 January 2000, 12:00 ("J2000"). */
  readonly at2000: OrbitalElements;
  readonly perCentury: OrbitalElements;
}

const RAD = Math.PI / 180;
export const J2000 = 2451545.0;
export const DAYS_PER_CENTURY = 36525;

/**
 * Julian date: a plain count of days, which avoids calendar arithmetic. The Unix epoch,
 * 1 January 1970 00:00, is day 2440587.5. (The method asks for a time scale about a minute
 * away from clock time. Mercury, the fastest planet, moves about 0.003 degrees in that
 * time, which is too little to see here.)
 */
export const toJulianDate = (date: Date): number => date.getTime() / 86_400_000 + 2440587.5;
export const fromJulianDate = (jd: number): Date => new Date((jd - 2440587.5) * 86_400_000);

/** Each element on a given date: value at 2000 plus rate times centuries since. */
export function elementsAt(orbit: Orbit, jd: number): OrbitalElements {
  const T = (jd - J2000) / DAYS_PER_CENTURY;
  const at = (key: keyof OrbitalElements) => orbit.at2000[key] + orbit.perCentury[key] * T;
  return { a: at('a'), e: at('e'), i: at('i'), L: at('L'), peri: at('peri'), node: at('node') };
}

/** Brings an angle in radians into the range -pi to pi. */
export const wrapAngle = (x: number): number => x - 2 * Math.PI * Math.round(x / (2 * Math.PI));

/**
 * Solves Kepler's equation, M = E - e sin E, for E. All angles in radians.
 *
 * M, the mean anomaly, is an angle that grows evenly with time, so we know it. E, the
 * eccentric anomaly, tells us where on the ellipse the planet is, so we want it. E appears
 * both alone and inside a sine, and no finite formula in ordinary functions isolates it.
 *
 * Newton's method: we want the root of f(E) = E - e sin E - M. Follow the tangent line at
 * the current guess down to zero, and take that as the next guess:
 *
 *   E_next = E - f(E) / f'(E),   where f'(E) = 1 - e cos E
 *
 * Since e < 1, f' is always positive: f only ever increases, so there is exactly one root
 * and we never divide by zero. Near the root the error roughly squares at every step, so
 * the number of correct digits doubles.
 */
export function solveKepler(meanAnomaly: number, e: number, tolerance = 1e-12): { E: number; iterations: number; guesses: number[] } {
  if (!(e >= 0 && e < 1)) throw new RangeError('Eccentricity must be at least 0 and below 1');
  const M = wrapAngle(meanAnomaly);
  // For the nearly round orbits of planets, M + e sin M is already close. For very long
  // ellipses it can overshoot, and +/- pi is a start from which Newton cannot diverge.
  let E = e < 0.8 ? M + e * Math.sin(M) : Math.PI * Math.sign(M || 1);
  const guesses = [E]; // kept so the page can show each step
  for (let iterations = 1; iterations <= 50; iterations++) {
    const step = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= step;
    guesses.push(E);
    if (Math.abs(step) <= tolerance) return { E, iterations, guesses };
  }
  throw new Error('Kepler solver did not converge');
}

/**
 * Turns a point in the orbit's own plane into ecliptic coordinates.
 *
 * In that plane the Sun is at the origin and x' points to perihelion. Three rotations,
 * each a 3x3 matrix, line it up with the ecliptic: turn by omega within the plane, tilt by i,
 * then swing round by Omega to the node. These lines are the product Rz(Omega) Rx(i) Rz(omega)
 * multiplied out, with z' = 0.
 */
function orbitPlaneToEcliptic(x: number, y: number, el: OrbitalElements): Vec3 {
  const w = (el.peri - el.node) * RAD; // omega, the angle from node to perihelion
  const O = el.node * RAD;
  const i = el.i * RAD;
  const [cw, sw, cO, sO, ci, si] = [Math.cos(w), Math.sin(w), Math.cos(O), Math.sin(O), Math.cos(i), Math.sin(i)];
  return [
    (cw * cO - sw * sO * ci) * x + (-sw * cO - cw * sO * ci) * y,
    (cw * sO + sw * cO * ci) * x + (-sw * sO + cw * cO * ci) * y,
    sw * si * x + cw * si * y,
  ];
}

/** Point on the ellipse at eccentric anomaly E: a circle, squashed, with the Sun at a focus. */
function pointAt(E: number, el: OrbitalElements): Vec3 {
  const x = el.a * (Math.cos(E) - el.e);
  const y = el.a * Math.sqrt(1 - el.e ** 2) * Math.sin(E);
  return orbitPlaneToEcliptic(x, y, el);
}

const eccentricAnomaly = (el: OrbitalElements): number => solveKepler((el.L - el.peri) * RAD, el.e).E;

/** Sun-centred position in au. x points to the March equinox, z to the ecliptic north. */
export function positionAt(orbit: Orbit, jd: number): Vec3 {
  const el = elementsAt(orbit, jd);
  return pointAt(eccentricAnomaly(el), el);
}

/**
 * The whole orbit as a closed loop of straight pieces, with the planet at the middle point.
 * Cubing the step packs the points closely around the planet and spreads them out on the far
 * side, so the line still looks smooth, and still passes through the planet, in a close-up.
 */
export function orbitPath(orbit: Orbit, jd: number, segments = 256): Vec3[] {
  const el = elementsAt(orbit, jd);
  const here = eccentricAnomaly(el);
  return Array.from({ length: segments + 1 }, (_, k) => pointAt(here + Math.PI * ((2 * k) / segments - 1) ** 3, el));
}

/** Unit vector at right angles to the orbit. */
export function orbitNormal(orbit: Orbit, jd: number): Vec3 {
  const { i, node } = elementsAt(orbit, jd);
  return [Math.sin(i * RAD) * Math.sin(node * RAD), -Math.sin(i * RAD) * Math.cos(node * RAD), Math.cos(i * RAD)];
}

/** Years per orbit, from how fast the mean longitude grows. */
export const orbitalPeriodYears = (orbit: Orbit): number => 36_000 / orbit.perCentury.L;

/** Kepler's third law for anything orbiting the Sun: P squared = a cubed (years, au). */
export const keplerThirdLawYears = (a: number): number => a ** 1.5;

export const length = (v: Vec3): number => Math.hypot(v[0], v[1], v[2]);

/** Direction as seen from the Sun, 0 to 360 degrees, anticlockwise from the March equinox. */
export const heliocentricLongitude = (v: Vec3): number => (Math.atan2(v[1], v[0]) / RAD + 360) % 360;

/** Angle between Earth's equator and the ecliptic at J2000 (source: jplApprox). */
const OBLIQUITY = 23.43928 * RAD;

/** Unit vector for a direction in the sky (right ascension and declination, degrees), in ecliptic axes. */
export function skyDirection(ra: number, dec: number): Vec3 {
  const [x, y, z] = [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
  return [x, y * Math.cos(OBLIQUITY) + z * Math.sin(OBLIQUITY), -y * Math.sin(OBLIQUITY) + z * Math.cos(OBLIQUITY)];
}
