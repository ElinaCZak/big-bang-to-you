import { describe, expect, it } from 'vitest';
import { bodyByProcess, bodyRows } from '../../src/science/composition';
import { roundToTotal } from '../../src/science/rounding';
import { AVOGADRO, atomsToGrams, gramsToAtoms, secondsToYears, yearsToSeconds } from '../../src/science/units';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('unit conversions', () => {
  it('12.011 g of carbon is one mole', () => {
    expect(gramsToAtoms(12.011, 12.011)).toBeCloseTo(AVOGADRO, -10);
  });
  it('grams to atoms and back returns the same mass', () => {
    for (const [g, w] of [[43_000, 15.999], [4.2, 55.845], [9e-5, 238.03]] as const) {
      expect(atomsToGrams(gramsToAtoms(g, w), w) / g).toBeCloseTo(1, 12);
    }
  });
  it('years to seconds and back returns the same time', () => {
    expect(secondsToYears(yearsToSeconds(13.8e9)) / 13.8e9).toBeCloseTo(1, 12);
  });
  it('rejects an impossible atomic weight', () => {
    expect(() => gramsToAtoms(1, 0)).toThrow(RangeError);
  });
  it('the timeline claim holds: three minutes on a one-metre bar is about 0.4e-15 m', () => {
    expect(180 / yearsToSeconds(13.8e9)).toBeCloseTo(0.4e-15, 16);
  });
});

describe('roundToTotal', () => {
  it('fixes the case that ordinary rounding gets wrong', () => {
    const thirds = [100 / 3, 100 / 3, 100 / 3];
    expect(sum(thirds.map(Math.round))).toBe(99);
    expect(sum(roundToTotal(thirds))).toBe(100);
  });
  it('sums exactly and moves no value by a full unit, over many inputs', () => {
    for (let n = 1; n <= 200; n++) {
      const values = Array.from({ length: 1 + (n % 7) }, (_, i) => ((n * 7919 * (i + 1)) % 1009) + 0.5);
      const total = sum(values);
      const rounded = roundToTotal(values);
      expect(sum(rounded)).toBe(100);
      rounded.forEach((r, i) => expect(Math.abs(r - (100 * values[i]!) / total)).toBeLessThan(1));
    }
  });
  it('rejects values that cannot be shares', () => {
    expect(() => roundToTotal([0, 0])).toThrow();
    expect(() => roundToTotal([5, -1])).toThrow();
  });
});

describe('the body by origin', () => {
  it('shares of mass and of atoms each total 100', () => {
    expect(sum(bodyRows().map((r) => r.massPercent))).toBeCloseTo(100, 9);
    expect(sum(bodyRows().map((r) => r.atomPercent))).toBeCloseTo(100, 9);
    for (const measure of ['mass', 'atoms'] as const) {
      // The chart's own numbers are stored to 0.1, so rows may total 99.9 to 100.1.
      expect(sum(Object.values(bodyByProcess(measure)))).toBeCloseTo(100, 0);
      expect(sum(roundToTotal(Object.values(bodyByProcess(measure)), 100, 1))).toBeCloseTo(100, 9);
    }
  });
  it('hydrogen matches a calculation by hand', () => {
    // Moles from the six largest entries: H 6944.4, O 2687.7, C 1332.1, N 128.5, Ca 25.0, P 25.2
    // Hydrogen share = 6944.4 / 11142.9 = 62.3%; smaller entries lower it slightly.
    const h = bodyRows().find((r) => r.element.symbol === 'H')!;
    expect(h.atomPercent).toBeGreaterThan(62);
    expect(h.atomPercent).toBeLessThan(62.5);
  });
  it('most atoms are from the Big Bang but most mass is not', () => {
    expect(bodyByProcess('atoms').bigBang).toBeGreaterThan(50);
    expect(bodyByProcess('mass').bigBang).toBeLessThan(15);
    expect(bodyByProcess('mass').massiveStar).toBeGreaterThan(50);
  });
});
