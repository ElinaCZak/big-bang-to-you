import { describe, expect, it } from 'vitest';
import { BODY, REFERENCE_BODY_GRAMS } from '../../src/data/body';
import { ELEMENTS, elementBySymbol, gridPosition } from '../../src/data/elements';
import { FATES } from '../../src/data/stars';
import { WORLDS } from '../../src/data/planets';
import { mainProcess, originShares, specialOrigin } from '../../src/data/origins';
import { PROCESS_KEYS, PROCESSES, SPECIAL_ORIGINS } from '../../src/data/processes';
import { SOURCES } from '../../src/data/sources';
import { NOTES, R_PROCESS_NOTE } from '../../src/data/stories';
import { mass, percent, scientific, wholePercent } from '../../src/ui/format';
import { neighbour } from '../../src/ui/table';

const z = (symbol: string) => elementBySymbol(symbol)!.z;
const share = (symbol: string, process: string) =>
  originShares(z(symbol)).find((s) => s.process === process)?.exact ?? 0;

describe('elements', () => {
  it('has 118, in order, with unique symbols and names', () => {
    expect(ELEMENTS.map((e) => e.z)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
    expect(new Set(ELEMENTS.map((e) => e.name)).size).toBe(118);
  });
  it('gives every element its own square', () => {
    expect(new Set(ELEMENTS.map((e) => JSON.stringify(gridPosition(e.z)))).size).toBe(118);
  });
  it('places known elements in the right group and period', () => {
    expect(gridPosition(z('C'))).toEqual({ col: 14, row: 2 });
    expect(gridPosition(z('Fe'))).toEqual({ col: 8, row: 4 });
    expect(gridPosition(z('Au'))).toEqual({ col: 11, row: 6 });
    expect(gridPosition(z('Og'))).toEqual({ col: 18, row: 7 });
  });
});

describe('origins', () => {
  it('every element has either shares or a special label, never both', () => {
    for (const e of ELEMENTS) expect(originShares(e.z).length > 0, e.name).toBe(specialOrigin(e.z) === null);
  });
  it('displayed percentages total exactly 100 for every element', () => {
    for (const e of ELEMENTS) {
      const shares = originShares(e.z);
      if (shares.length) expect(shares.reduce((s, x) => s + x.percent, 0), e.name).toBe(100);
    }
  });
  it('matches what the sources say in words', () => {
    expect(mainProcess(z('H'))).toBe('bigBang');
    expect(mainProcess(z('Be'))).toBe('cosmicRay');
    expect(mainProcess(z('C'))).toBe('lowMassStar');
    expect(mainProcess(z('O'))).toBe('massiveStar');
    expect(mainProcess(z('Fe'))).toBe('whiteDwarf');
    expect(mainProcess(z('Au'))).toBe('neutronStar');
    expect(specialOrigin(z('Tc'))).toBe('decay');
    expect(specialOrigin(z('Am'))).toBe('humanMade');
  });
  it('agrees with Kobayashi et al. 2020 where the two studies are known to agree', () => {
    expect(Math.abs(share('N', 'lowMassStar') - 74)).toBeLessThan(5);
    expect(Math.abs(share('Fe', 'whiteDwarf') - 60)).toBeLessThan(6);
    expect(Math.abs(share('Si', 'whiteDwarf') - 22)).toBeLessThan(10);
  });
  it('supports each comparison made in the notes', () => {
    expect(share('C', 'lowMassStar')).toBeCloseTo(76, -0.5);
    expect(share('F', 'massiveStar')).toBe(100);
    expect(share('S', 'whiteDwarf')).toBeGreaterThan(29);
    expect(share('Ar', 'whiteDwarf')).toBeGreaterThan(34);
    expect(share('Ca', 'whiteDwarf')).toBeGreaterThan(39);
    expect(share('Cu', 'whiteDwarf')).toBeGreaterThan(50);
    expect(share('Zn', 'whiteDwarf')).toBeGreaterThan(50);
    expect(share('Sr', 'massiveStar')).toBeLessThan(32);
    expect(share('Y', 'massiveStar')).toBeLessThan(22);
    expect(share('Zr', 'massiveStar')).toBeLessThan(44);
  });
});

describe('body data', () => {
  it('uses real symbols and adds up to 70 kg within 0.5%', () => {
    let total = 0;
    for (const [symbol, amount] of Object.entries(BODY)) {
      expect(elementBySymbol(symbol), symbol).toBeDefined();
      if (!amount.upperLimit) total += amount.grams;
    }
    expect(Math.abs(total / REFERENCE_BODY_GRAMS - 1)).toBeLessThan(0.005);
  });
  it('matches the percentages printed beside the grams in the source', () => {
    const printed = { O: 61, C: 23, H: 10, N: 2.6, Ca: 1.4, P: 1.1, K: 0.2, Fe: 0.006, Zn: 0.0033, Cu: 0.0001 };
    for (const [symbol, p] of Object.entries(printed)) {
      const ours = (100 * BODY[symbol]!.grams) / REFERENCE_BODY_GRAMS;
      expect(Math.abs(ours / p - 1), symbol).toBeLessThan(0.05);
    }
  });
});

describe('sources', () => {
  it('every citation points to a listed source, and every source is used', () => {
    const cited = new Set<string>([
      ...PROCESS_KEYS.flatMap((k) => PROCESSES[k].sources),
      ...Object.values(SPECIAL_ORIGINS).flatMap((s) => s.sources),
      ...Object.values(NOTES).flat().flatMap((n) => n.sources),
      ...R_PROCESS_NOTE.sources,
      ...WORLDS.flatMap((w) => [w.factSheet, ...w.notes.flatMap((n) => n.sources), ...(w.composition?.sources ?? []), ...(w.composition?.caveat.sources ?? [])]),
      'jplApprox', 'jplHorizons', 'jplPhysical', 'jplAu', 'factSheets', 'factRings', // cited on the solar system page
      ...FATES.flatMap((f) => f.sources),
      'eker', 'ekstrom', 'ekstromData', 'ray', 'adelberger', 'iauSun', 'nistC', 'nistU', 'nistE', // cited on the stars page
      'nbs138', 'ciaaw', 'avogadro', 'johnsonChart',
    ]);
    expect([...cited].sort()).toEqual(Object.keys(SOURCES).sort());
  });
  it('notes belong to real elements', () => {
    for (const symbol of Object.keys(NOTES)) expect(elementBySymbol(symbol), symbol).toBeDefined();
  });
});

describe('number formatting', () => {
  it('chooses readable units', () => {
    expect(mass(43_000)).toBe('43 kg');
    expect(mass(4.2)).toBe('4.2 g');
    expect(mass(0.0093)).toBe('9.3 mg');
    expect(mass(0.00009)).toBe('90 µg');
    expect(mass(3.1e-11)).toBe('3.1 × 10⁻¹¹ g');
    expect(scientific(6.022e23)).toBe('6.0 × 10²³');
  });
  it('never shows a real share as zero', () => {
    expect(wholePercent(0, 0.4)).toBe('under 1%');
    expect(wholePercent(100, 99.7)).toBe('over 99%');
    expect(wholePercent(100, 100)).toBe('100%');
    expect(percent(0.00000005)).toBe('under 0.0001%');
  });
});

describe('arrow keys', () => {
  it('move to neighbours, across gaps, and stop at edges', () => {
    expect(neighbour(z('H'), 'ArrowRight')).toBe(z('He'));
    expect(neighbour(z('Be'), 'ArrowRight')).toBe(z('B'));
    expect(neighbour(z('H'), 'ArrowUp')).toBe(z('H'));
    expect(neighbour(z('Fe'), 'ArrowDown')).toBe(z('Ru'));
    expect(neighbour(z('Fe'), 'a')).toBeNull();
  });
  it('can reach every element from hydrogen', () => {
    const seen = new Set([1]);
    const queue = [1];
    for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
        const next = neighbour(at, key)!;
        if (!seen.has(next)) { seen.add(next); queue.push(next); }
      }
    }
    expect(seen.size).toBe(118);
  });
});
