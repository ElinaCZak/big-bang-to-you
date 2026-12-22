import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WORLDS, worldById } from '../../src/data/planets';
import {
  fromJulianDate, heliocentricLongitude, J2000, keplerThirdLawYears, length, orbitalPeriodYears,
  orbitNormal, orbitPath, positionAt, skyDirection, solveKepler, toJulianDate, wrapAngle, type Vec3,
} from '../../src/science/orbit';
import { drawnDistance, drawnPosition, drawnRadius } from '../../src/science/scale';
import { auToKm, celsiusToKelvin, kelvinToCelsius, kmToAu } from '../../src/science/units';

const horizons = JSON.parse(readFileSync('tests/fixtures/horizons.json', 'utf8')) as {
  positions: Record<string, [number, number, number, number][]>;
};
const orbiting = WORLDS.flatMap((w) => (w.orbit ? [{ ...w, orbit: w.orbit }] : []));
const planets = orbiting.filter((w) => w.kind !== 'Dwarf planet');
const orbitOf = (id: string) => worldById(id)!.orbit!;
const degreesBetween = (a: Vec3, b: Vec3) =>
  (Math.acos(Math.min(1, Math.max(-1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (length(a) * length(b))))) * 180) / Math.PI;

describe('Kepler solver', () => {
  it('satisfies the equation for every kind of ellipse', () => {
    for (const e of [0, 0.0068, 0.0934, 0.2056, 0.2482, 0.5, 0.79, 0.81, 0.97, 0.999]) {
      for (let M = -Math.PI; M <= Math.PI; M += 0.01) {
        const { E } = solveKepler(M, e);
        expect(Math.abs(wrapAngle(E - e * Math.sin(E) - M))).toBeLessThan(1e-10);
      }
    }
  });
  it('needs at most 5 steps for any orbit shown here', () => {
    for (const { orbit } of orbiting) {
      for (let M = -Math.PI; M <= Math.PI; M += 0.01) expect(solveKepler(M, orbit.at2000.e).iterations).toBeLessThanOrEqual(5);
    }
  });
  it('gives E = M for a circle, and agrees at the ends of the ellipse', () => {
    expect(solveKepler(1.234, 0).E).toBeCloseTo(1.234, 12);
    expect(solveKepler(0, 0.5).E).toBeCloseTo(0, 12);
    expect(Math.abs(solveKepler(Math.PI, 0.5).E)).toBeCloseTo(Math.PI, 12);
  });
  it('refuses an orbit that is not an ellipse', () => {
    expect(() => solveKepler(1, 1)).toThrow(RangeError);
    expect(() => solveKepler(1, -0.1)).toThrow(RangeError);
  });
});

describe('positions against JPL Horizons, 1801 to 2049', () => {
  // Limits are a little above the errors JPL states for this method (15 to 600 arcseconds).
  const LIMIT_DEG: Record<string, number> = {
    mercury: 0.01, venus: 0.01, earth: 0.01, mars: 0.03, jupiter: 0.15, saturn: 0.25, uranus: 0.05, neptune: 0.02,
  };
  it.each(planets.map((p) => p.id))('%s', (id) => {
    for (const [jd, ...expected] of horizons.positions[id]!) {
      const ours = positionAt(orbitOf(id), jd);
      expect(degreesBetween(ours, expected), `${id} at ${jd}`).toBeLessThan(LIMIT_DEG[id]!);
      expect(Math.abs(length(ours) / length(expected) - 1)).toBeLessThan(0.002);
    }
  });
  it('dwarf planets are as accurate as the page says: 2 degrees since 1969, 9 degrees back to 1801', () => {
    for (const id of ['ceres', 'pluto']) {
      for (const [jd, ...expected] of horizons.positions[id]!) {
        expect(degreesBetween(positionAt(orbitOf(id), jd), expected)).toBeLessThan(jd > 2440000 ? 2 : 9);
      }
    }
  });
  it('Pluto was closer to the Sun than Neptune in 1989, and is not now', () => {
    const r = (id: string, date: string) => length(positionAt(orbitOf(id), toJulianDate(new Date(date))));
    expect(r('pluto', '1989-09-05')).toBeLessThan(r('neptune', '1989-09-05'));
    expect(r('pluto', '2026-12-21')).toBeGreaterThan(r('neptune', '2026-12-21'));
  });
  it('Earth is nearest the Sun in early January', () => {
    const start = toJulianDate(new Date('2026-07-01'));
    const days = Array.from({ length: 365 }, (_, d) => length(positionAt(orbitOf('earth'), start + d)));
    const nearest = fromJulianDate(start + days.indexOf(Math.min(...days)));
    expect(nearest.getUTCMonth()).toBe(0);
    expect(nearest.getUTCDate()).toBeLessThan(8);
  });
});

describe('orbital periods', () => {
  it.each(orbiting.map((p) => p.id))('%s matches the published period, two ways', (id) => {
    const { orbit, periodYears } = worldById(id)!;
    expect(Math.abs(orbitalPeriodYears(orbit!) / periodYears! - 1)).toBeLessThan(0.005);
    expect(Math.abs(keplerThirdLawYears(orbit!.at2000.a) / periodYears! - 1)).toBeLessThan(0.006);
  });
  it('a planet returns to its starting place after one period', () => {
    for (const { orbit } of planets) {
      const days = orbitalPeriodYears(orbit) * 365.25;
      expect(degreesBetween(positionAt(orbit, J2000), positionAt(orbit, J2000 + days))).toBeLessThan(0.5);
    }
  });
});

describe('orbit geometry', () => {
  it('the drawn path is closed and passes through the planet', () => {
    for (const { orbit } of orbiting) {
      const path = orbitPath(orbit, J2000);
      const here = positionAt(orbit, J2000);
      path[128]!.forEach((v, k) => expect(v).toBeCloseTo(here[k]!, 9));
      path[0]!.forEach((v, k) => expect(v).toBeCloseTo(path.at(-1)![k]!, 9));
    }
  });
  it('axis directions reproduce the published tilts', () => {
    for (const w of orbiting) {
      if (!w.pole || w.tiltDeg === null) continue;
      const tilt = degreesBetween(skyDirection(w.pole.ra, w.pole.dec), orbitNormal(w.orbit, J2000));
      // Two conventions exist for "north" on worlds that spin backwards; both describe the same axis.
      expect(Math.min(Math.abs(tilt - w.tiltDeg), Math.abs(180 - tilt - w.tiltDeg)), w.name).toBeLessThan(0.6);
    }
  });
  it('longitude runs from 0 to 360', () => {
    expect(heliocentricLongitude([1, 0, 0])).toBe(0);
    expect(heliocentricLongitude([0, -1, 0])).toBe(270);
  });
});

describe('conversions round-trip', () => {
  it('au and km, Celsius and kelvin, dates and Julian dates', () => {
    for (const x of [0.387, 1, 30.07]) expect(kmToAu(auToKm(x))).toBeCloseTo(x, 12);
    for (const c of [-225, 0, 464]) expect(kelvinToCelsius(celsiusToKelvin(c))).toBeCloseTo(c, 10);
    const date = new Date('2000-01-01T12:00:00Z');
    expect(toJulianDate(date)).toBe(J2000);
    expect(fromJulianDate(toJulianDate(date)).getTime()).toBe(date.getTime());
  });
});

describe('scale modes', () => {
  it('true scale uses one factor for distances and sizes', () => {
    expect(drawnRadius(auToKm(1), 'true')).toBeCloseTo(drawnDistance(1, 'true'), 12);
    expect(drawnDistance(30, 'true') / drawnDistance(1, 'true')).toBeCloseTo(30, 12);
  });
  it('visible scale keeps the order of distances and sizes, and the directions', () => {
    const radii = orbiting.map((w) => w.radiusKm).sort((a, b) => a - b).map((r) => drawnRadius(r, 'visible'));
    expect(radii).toEqual([...radii].sort((a, b) => a - b));
    expect(drawnDistance(2, 'visible')).toBeGreaterThan(drawnDistance(1, 'visible'));
    expect(degreesBetween(drawnPosition([3, 4, 1], 'visible'), [3, 4, 1])).toBeLessThan(1e-5);
  });
  it('visible scale never makes neighbours overlap, or Mercury touch the Sun', () => {
    const list = orbiting
      .map(({ orbit, radiusKm }) => ({ near: orbit.at2000.a * (1 - orbit.at2000.e), far: orbit.at2000.a * (1 + orbit.at2000.e), r: drawnRadius(radiusKm, 'visible'), id: 0 }))
      .slice(0, 9); // Pluto's orbit really does cross inside Neptune's
    expect(drawnDistance(list[0]!.near, 'visible') - list[0]!.r).toBeGreaterThan(drawnRadius(695700, 'visible', true));
    for (let k = 1; k < list.length; k++) {
      expect(drawnDistance(list[k]!.near, 'visible') - list[k]!.r).toBeGreaterThan(drawnDistance(list[k - 1]!.far, 'visible') + list[k - 1]!.r);
    }
  });
});
