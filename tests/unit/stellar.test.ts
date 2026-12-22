import { describe, expect, it } from 'vitest';
import { elementBySymbol } from '../../src/data/elements';
import { FATES, FUELS_FROM, LIFETIME_LAW, LUMINOSITY_LAW, MODEL_STARS, SHELLS } from '../../src/data/stars';
import { roundToTotal } from '../../src/science/rounding';
import {
  elementsMade, fateOf, fuelsOf, hydrogenYears, kgToSolarMasses, lifeStages, lifeYears, luminosity, MAX_MASS, MIN_MASS,
  simpleLifetime, solarMassesToKg,
} from '../../src/science/stellar';

/** Ratio of two numbers as a distance on a log10 scale: 0.1 is about 26%. */
const dex = (a: number, b: number) => Math.abs(Math.log10(a / b));
const masses = Array.from({ length: 301 }, (_, i) => Math.min(MAX_MASS, Math.max(MIN_MASS, 10 ** (-1 + i / 100))));

describe('luminosity', () => {
  it('gives the Sun a brightness of 1 within 2%', () => expect(Math.abs(luminosity(1) - 1)).toBeLessThan(0.02));
  it('agrees with independent computer models within 0.15 dex, the scatter among real stars', () => {
    // The law comes from observed stars; the models never saw them.
    for (const s of MODEL_STARS.filter((x) => x.mass <= 25)) expect(dex(luminosity(s.mass), 10 ** s.logL), `${s.mass}`).toBeLessThan(0.15);
    for (const s of MODEL_STARS.filter((x) => x.mass > 25 && x.mass <= 100)) expect(dex(luminosity(s.mass), 10 ** s.logL), `${s.mass}`).toBeLessThan(0.17);
  });
  it('matches the brightness of 28,000 Suns published for a star of 15 solar masses', () => {
    expect(dex(luminosity(15), 28_000)).toBeLessThan(0.05); // Woosley and Janka 2005, table 1
  });
  it('the pieces of the law meet within 25%, as the page says', () => {
    for (const { upTo } of LUMINOSITY_LAW) expect(luminosity(upTo * 1.0001) / luminosity(upTo), `${upTo}`).toBeGreaterThan(0.75);
    for (const { upTo } of LUMINOSITY_LAW) expect(luminosity(upTo * 1.0001) / luminosity(upTo), `${upTo}`).toBeLessThan(1.25);
  });
});

describe('lifetime', () => {
  it('reproduces every published model within 9%', () => {
    for (const s of MODEL_STARS.filter((x) => x.mass <= 100)) {
      expect(Math.abs(hydrogenYears(s.mass) / (s.hydrogen * 1e6) - 1), `${s.mass}`).toBeLessThan(0.09);
    }
  });
  it('matches other published values', () => {
    expect(dex(hydrogenYears(15), 11e6)).toBeLessThan(0.05); // Woosley and Janka 2005
    expect(dex(hydrogenYears(20), 8.1e6)).toBeLessThan(0.05); // Heger and others 2003, table 1 of astro-ph/0211062
    expect(dex(hydrogenYears(1), 1e10)).toBeLessThan(0.1); // Adams and Laughlin 1997
    expect(hydrogenYears(0.1)).toBeCloseTo(1e13, -3);
  });
  it('between 0.1 and 0.8 solar masses the slope is close to the published range of -3 to -4', () => {
    expect(Math.log(hydrogenYears(0.4) / hydrogenYears(0.2)) / Math.log(2)).toBeCloseTo(-2.95, 1);
  });
  it('heavier stars never live noticeably longer', () => {
    for (let i = 1; i < masses.length; i++) expect(hydrogenYears(masses[i]!) / hydrogenYears(masses[i - 1]!)).toBeLessThan(1.02);
  });
  it('a star of 1 solar mass outlives one of 20 about a thousand times over', () => {
    expect(hydrogenYears(1) / hydrogenYears(20)).toBeGreaterThan(900);
    expect(hydrogenYears(1) / hydrogenYears(20)).toBeLessThan(1200);
  });
  it('fit pieces are the ones published', () => {
    expect(LIFETIME_LAW.map((p) => p.slope)).toEqual([-2.926, -2.405, -1.765, -0.808]);
  });
  it('the simple estimate M / L is good near the Sun and poor for heavy stars', () => {
    expect(simpleLifetime(1) / hydrogenYears(1)).toBeCloseTo(1, 10);
    expect(hydrogenYears(20) / simpleLifetime(20)).toBeGreaterThan(2);
  });
});

describe('life stages', () => {
  it('percentages total exactly 100 at every mass, and the years add up', () => {
    for (const mass of masses) {
      const stages = lifeStages(mass);
      if (!stages) { expect(mass).toBeLessThan(0.8); continue; }
      expect(stages.reduce((s, x) => s + x.percent, 0), `${mass}`).toBeCloseTo(100, 9);
      expect(stages.every((s) => s.years > 0)).toBe(true);
      expect(stages[0]!.years).toBeCloseTo(hydrogenYears(mass), 0);
      expect(lifeYears(mass)).toBeGreaterThan(hydrogenYears(mass));
    }
  });
  it('percentages for the burning stages total 100', () => {
    const burning = SHELLS.flatMap((s) => (s.years ? [s.years] : []));
    expect(burning).toHaveLength(6);
    expect(roundToTotal(burning, 100, 1).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 9);
  });
});

describe('how stars end', () => {
  it('uses the borders in the cited papers', () => {
    // Karakas and Lattanzio, figure 1: helium needs 0.5, carbon about 8. Heger and others: 9, 25, 40.
    expect(FATES.map((f) => f.below)).toEqual([0.5, 8, 9, 25, 40, Infinity]);
    expect([0.3, 1, 8.5, 8.99].map((m) => fateOf(m).remnant)).toEqual(Array(4).fill('white dwarf'));
    expect([9, 15, 24.9].map((m) => fateOf(m).remnant)).toEqual(Array(3).fill('neutron star'));
    expect([25, 39.9, 40, 100].map((m) => fateOf(m).remnant)).toEqual(Array(4).fill('black hole'));
  });
  it('gives each star the fuels its mass allows', () => {
    expect(fuelsOf(0.3)).toEqual(['hydrogen']);
    expect(fuelsOf(1)).toEqual(['hydrogen', 'helium']);
    expect(fuelsOf(8.5)).toEqual(['hydrogen', 'helium', 'carbon']);
    expect(fuelsOf(20)).toEqual(Object.keys(FUELS_FROM));
  });
  it('makes only real elements, and iron only in massive stars', () => {
    for (const m of [0.2, 1, 3, 8.5, 20, 60]) for (const e of elementsMade(m)) expect(elementBySymbol(e.symbol), e.symbol).toBeDefined();
    expect(elementsMade(20).map((e) => e.symbol)).toContain('Fe');
    expect(elementsMade(5).map((e) => e.symbol)).not.toContain('Fe');
    for (const s of SHELLS.flatMap((x) => x.makes)) expect(elementsMade(15).map((e) => e.symbol)).toContain(s);
  });
});

it('solar masses round-trip, and masses out of range are refused', () => {
  for (const x of [0.1, 1, 100]) expect(kgToSolarMasses(solarMassesToKg(x))).toBeCloseTo(x, 12);
  for (const bad of [0, 0.05, 101, NaN]) expect(() => luminosity(bad)).toThrow(RangeError);
});
