import { describe, expect, it } from 'vitest';
import { elementBySymbol } from '../../src/data/elements';
import { CURVE, NUCLIDES, type NuclideKey } from '../../src/data/nuclides';
import { REACTIONS } from '../../src/data/stars';
import {
  bindingPerNucleon, energyBalance, hydrogenToIron, joulesToMev, kgToU, MEV_PER_U, mevToJoules, uToKg, type Amounts,
} from '../../src/science/fusion';

const mev = (from: Amounts, to: Amounts) => energyBalance(from, to).mev;

describe('E = mc²', () => {
  it('turns one atomic mass unit into the published 931.49410372 MeV', () => expect(MEV_PER_U).toBeCloseTo(931.49410372, 5));
  it('units round-trip', () => {
    expect(joulesToMev(mevToJoules(26.73))).toBeCloseTo(26.73, 10);
    expect(kgToU(uToKg(4))).toBeCloseTo(4, 12);
  });
});

describe('energy released, against published values', () => {
  it.each<[string, Amounts, Amounts, number, number]>([
    // Published values: Ray 2004 (astro-ph/0405568).
    ['four hydrogen to helium', { H1: 4 }, { He4: 1 }, 26.73, 0.005],
    ['two protons to deuterium', { H1: 2 }, { H2: 1 }, 1.442, 0.001],
    ['deuterium and a proton to helium-3', { H2: 1, H1: 1 }, { He3: 1 }, 5.497, 0.005],
    ['two helium-3 to helium-4', { He3: 2 }, { He4: 1, H1: 2 }, 12.86, 0.005],
    ['carbon to neon', { C12: 2 }, { Ne20: 1, He4: 1 }, 4.62, 0.005],
    ['neon to oxygen and magnesium', { Ne20: 2 }, { O16: 1, Mg24: 1 }, 4.58, 0.01],
    ['oxygen to silicon', { O16: 2 }, { Si28: 1, He4: 1 }, 9.593, 0.002],
  ])('%s', (_, from, to, published, tolerance) => expect(Math.abs(mev(from, to) - published)).toBeLessThan(tolerance));

  it('triple alpha agrees with the published binding energies', () => {
    expect(mev({ He4: 3 }, { C12: 1 })).toBeCloseTo(12 * (7.6801446 - 7.0739156), 3);
  });
  it('the steps of the proton-proton chain add up to the whole', () => {
    const steps = 2 * mev({ H1: 2 }, { H2: 1 }) + 2 * mev({ H2: 1, H1: 1 }, { He3: 1 }) + mev({ He3: 2 }, { He4: 1, H1: 2 });
    expect(steps).toBeCloseTo(mev({ H1: 4 }, { He4: 1 }), 9);
  });
  it('the CNO cycle releases exactly the same energy, and gives its carbon back', () => {
    const steps = mev({ C12: 1, H1: 1 }, { N13: 1 }) + mev({ N13: 1 }, { C13: 1 }) + mev({ C13: 1, H1: 1 }, { N14: 1 })
      + mev({ N14: 1, H1: 1 }, { O15: 1 }) + mev({ O15: 1 }, { N15: 1 }) + mev({ N15: 1, H1: 1 }, { C12: 1, He4: 1 });
    expect(steps).toBeCloseTo(mev({ H1: 4 }, { He4: 1 }), 9);
  });
  it('every reaction on the page conserves nucleons; all pay except iron', () => {
    const nucleons = (a: Amounts) => Object.entries(a).reduce((s, [k, c]) => s + c * (k === 'neutron' ? 1 : NUCLIDES[k as NuclideKey].nucleons), 0);
    for (const r of REACTIONS) {
      expect(nucleons(r.from), r.id).toBe(nucleons(r.to));
      expect(mev(r.from, r.to) > 0, r.id).toBe(r.id !== 'iron');
    }
  });
  it('about 0.7% of hydrogen’s mass becomes energy', () => expect(energyBalance({ H1: 4 }, { He4: 1 }).fraction).toBeCloseTo(0.00712, 5));
});

describe('binding energy per nucleon', () => {
  it.each<[NuclideKey, number]>([
    ['H2', 1.1122831], ['He4', 7.0739156], ['C12', 7.6801446], ['O16', 7.9762072], ['Si28', 8.4477445], ['Fe56', 8.7903563], ['Ni62', 8.7945555], ['U238', 7.5701262],
  ])('%s matches the 2020 mass table', (key, published) => expect(bindingPerNucleon(NUCLIDES[key])).toBeCloseTo(published, 4));
  it('peaks at nickel-62, with iron-56 just behind, as the periodic table page says', () => {
    const sorted = [...CURVE].sort((a, b) => bindingPerNucleon(NUCLIDES[b]) - bindingPerNucleon(NUCLIDES[a]));
    expect(sorted.slice(0, 2)).toEqual(['Ni62', 'Fe56']);
  });
  it('most of the energy between hydrogen and iron comes from the first step', () => {
    const e = hydrogenToIron();
    expect(e.toHelium + e.toCarbon + e.toIron).toBeCloseTo(e.total, 9);
    expect(e.toHelium / e.total).toBeCloseTo(0.8, 1);
  });
  it('proton numbers match the symbols', () => { for (const n of Object.values(NUCLIDES)) expect(elementBySymbol(n.symbol)!.z).toBe(n.protons); });
});
