/**
 * Energy from mass. When nuclei fuse, the product weighs slightly less than the ingredients.
 * The missing mass m leaves as energy: E = m c^2.
 */
import { NEUTRON_MASS, NUCLIDES, type Nuclide, type NuclideKey } from '../data/nuclides';

/** Metres per second. Exact, because the metre is defined by it (source: nistC). */
export const SPEED_OF_LIGHT = 299_792_458;
/** Kilograms in one atomic mass unit (source: nistU). */
export const KG_PER_U = 1.66053906892e-27;
/** Joules in one electron volt. Exact by definition (source: nistE). */
export const JOULES_PER_EV = 1.602176634e-19;

export const uToKg = (u: number): number => u * KG_PER_U;
export const kgToU = (kg: number): number => kg / KG_PER_U;
export const mevToJoules = (mev: number): number => mev * 1e6 * JOULES_PER_EV;
export const joulesToMev = (joules: number): number => joules / JOULES_PER_EV / 1e6;

/** E = m c^2 for one atomic mass unit, in MeV. Comes to about 931.494. */
export const MEV_PER_U = joulesToMev(uToKg(1) * SPEED_OF_LIGHT ** 2);

export type Amounts = Partial<Record<NuclideKey | 'neutron', number>>;

export const massOf = (amounts: Amounts): number =>
  Object.entries(amounts).reduce((sum, [key, count]) => sum + count * (key === 'neutron' ? NEUTRON_MASS : NUCLIDES[key as NuclideKey].mass), 0);

export interface EnergyBalance {
  readonly before: number;
  readonly after: number;
  /** Mass that disappears, in u. Negative if the products are heavier. */
  readonly lost: number;
  /** Energy released per reaction, in MeV. Negative if energy must be put in. */
  readonly mev: number;
  /** Fraction of the fuel's mass that becomes energy. */
  readonly fraction: number;
  /** Energy from one kilogram of fuel, in joules. */
  readonly joulesPerKg: number;
}

/**
 * Uses the masses of whole atoms, electrons included. That works because the electrons balance:
 * where a reaction turns a proton into a neutron it gives out a positron, which soon meets an
 * electron and turns it, and itself, into light. That energy is then counted too.
 */
export function energyBalance(from: Amounts, to: Amounts): EnergyBalance {
  const before = massOf(from);
  const after = massOf(to);
  const lost = before - after;
  const fraction = lost / before;
  return { before, after, lost, mev: lost * MEV_PER_U, fraction, joulesPerKg: fraction * SPEED_OF_LIGHT ** 2 };
}

/**
 * Binding energy per nucleon, in MeV: the energy needed to pull a nucleus apart completely,
 * shared among its particles. Computed from the mass that is missing compared with the same
 * number of separate hydrogen atoms and neutrons.
 */
export function bindingPerNucleon({ protons, nucleons, mass }: Nuclide): number {
  const separate = protons * NUCLIDES.H1.mass + (nucleons - protons) * NEUTRON_MASS;
  return ((separate - mass) * MEV_PER_U) / nucleons;
}

/** Energy per nucleon released on the way from hydrogen to iron-56, split into three steps. */
export function hydrogenToIron(): { toHelium: number; toCarbon: number; toIron: number; total: number } {
  const perNucleon = (from: NuclideKey, to: NuclideKey) =>
    (NUCLIDES[from].mass / NUCLIDES[from].nucleons - NUCLIDES[to].mass / NUCLIDES[to].nucleons) * MEV_PER_U;
  return { toHelium: perNucleon('H1', 'He4'), toCarbon: perNucleon('He4', 'C12'), toIron: perNucleon('C12', 'Fe56'), total: perNucleon('H1', 'Fe56') };
}
