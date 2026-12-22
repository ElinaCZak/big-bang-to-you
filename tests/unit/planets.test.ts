import { describe, expect, it } from 'vitest';
import { elementBySymbol } from '../../src/data/elements';
import { WORLDS, worldById, worldsWith } from '../../src/data/planets';
import { compositionRows, elementsByMass, shareByProcess } from '../../src/science/composition';

const total = (xs: readonly { percent: number }[]) => xs.reduce((s, x) => s + x.percent, 0);

describe('composition', () => {
  it('displayed percentages total exactly 100 for every world, counting "other elements"', () => {
    for (const w of WORLDS) {
      if (!w.composition) continue;
      for (const list of [w.composition.parts, w.composition.core]) {
        if (list) expect(compositionRows(list).reduce((s, r) => s + r.shown, 0), w.name).toBeCloseTo(100, 9);
      }
    }
  });
  it('named elements account for at least 98% and no more than 100% (within rounding)', () => {
    for (const w of WORLDS) {
      if (!w.composition) continue;
      expect(total(w.composition.parts), w.name).toBeGreaterThan(98);
      expect(total(w.composition.parts), w.name).toBeLessThan(100.05);
    }
  });
  it('turns molecule counts into mass: pure water is 11.19% hydrogen', () => {
    const water = elementsByMass([{ atoms: { H: 2, O: 1 }, amount: 1 }]);
    expect(water.find((p) => p.symbol === 'H')!.percent).toBeCloseTo(11.19, 2);
    expect(total(water)).toBeCloseTo(100, 9);
  });
  it('Jupiter by mass matches a calculation by hand', () => {
    // Grams per 100 mol: H 2(89.8)(1.008) + 4(0.3)(1.008) + 3(0.026)(1.008) = 182.32; He 10.2(4.0026) = 40.83;
    // C 0.3(12.011) = 3.60; N 0.026(14.007) = 0.36. Total 227.11, so hydrogen is 80.3%.
    const h = worldById('jupiter')!.composition!.parts.find((p) => p.symbol === 'H')!;
    expect(h.percent).toBeCloseTo(80.3, 1);
  });
  it('supports the statement that 1.9% of the Sun’s surface is heavier than helium', () => {
    const heavy = worldById('sun')!.composition!.parts.filter((p) => p.symbol !== 'H' && p.symbol !== 'He');
    expect(total(heavy)).toBeCloseTo(1.9, 1);
  });
  it('Earth was made mostly by exploding stars, and Jupiter’s air by the Big Bang', () => {
    const by = (id: string) => shareByProcess(worldById(id)!.composition!.parts.map((p) => ({ z: elementBySymbol(p.symbol)!.z, percent: p.percent })));
    const earth = by('earth');
    expect(earth.massiveStar + earth.whiteDwarf).toBeGreaterThan(95);
    expect(earth.whiteDwarf).toBeGreaterThan(20);
    expect(by('jupiter').bigBang).toBeGreaterThan(95);
  });
});

describe('worlds', () => {
  it('has the Sun, eight planets and two dwarf planets, with unique ids', () => {
    expect(WORLDS.filter((w) => w.orbit && w.kind !== 'Dwarf planet')).toHaveLength(8);
    expect(new Set(WORLDS.map((w) => w.id)).size).toBe(11);
  });
  it('every element named is real, and links work in both directions', () => {
    for (const w of WORLDS) {
      for (const { symbol } of [...(w.composition?.parts ?? []), ...(w.composition?.core ?? []), ...(w.present ?? [])]) {
        expect(elementBySymbol(symbol), symbol).toBeDefined();
        if (!w.composition?.core?.some((c) => c.symbol === symbol)) expect(worldsWith(symbol).some((x) => x.world.id === w.id)).toBe(true);
      }
    }
    expect(worldsWith('Au')).toEqual([]);
  });
  it('supports statements made in the text', () => {
    const w = (id: string) => worldById(id)!;
    const others = WORLDS.filter((x) => x.orbit && x.id !== 'jupiter').reduce((s, x) => s + x.massKg, 0);
    expect(w('jupiter').massKg).toBeGreaterThan(2 * others);
    const density = (id: string) => w(id).massKg / ((4 / 3) * Math.PI * (w(id).radiusKm * 1000) ** 3);
    for (const x of WORLDS) if (x.orbit) expect(density(x.id) < 1000, x.name).toBe(x.id === 'saturn');
    expect(w('mars').radiusKm / w('earth').radiusKm).toBeCloseTo(0.53, 1);
    expect(w('venus').temperatureC).toBe(Math.max(...WORLDS.filter((x) => x.orbit).map((x) => x.temperatureC ?? -300)));
  });
});
