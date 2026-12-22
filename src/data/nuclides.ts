/**
 * Masses of neutral atoms, in unified atomic mass units (source: ame2020). One unit, u, is a
 * twelfth of the mass of a carbon-12 atom, so carbon-12 is exactly 12.
 */
export interface Nuclide {
  readonly symbol: string;
  readonly protons: number;
  /** Protons plus neutrons. */
  readonly nucleons: number;
  readonly mass: number;
}

const n = (symbol: string, protons: number, nucleons: number, mass: number): Nuclide => ({ symbol, protons, nucleons, mass });

export const NEUTRON_MASS = 1.0086649159;

export const NUCLIDES = {
  H1: n('H', 1, 1, 1.007825031898), H2: n('H', 1, 2, 2.014101777844), He3: n('He', 2, 3, 3.01602932197), He4: n('He', 2, 4, 4.00260325413),
  Li7: n('Li', 3, 7, 7.01600343426), Be9: n('Be', 4, 9, 9.012183062), B11: n('B', 5, 11, 11.009305166), C12: n('C', 6, 12, 12),
  C13: n('C', 6, 13, 13.00335483534), N13: n('N', 7, 13, 13.005738609), N14: n('N', 7, 14, 14.00307400425), N15: n('N', 7, 15, 15.00010889827),
  O15: n('O', 8, 15, 15.003065636), O16: n('O', 8, 16, 15.99491461926), Ne20: n('Ne', 10, 20, 19.99244017525), Mg24: n('Mg', 12, 24, 23.985041689),
  Si28: n('Si', 14, 28, 27.97692653442), S32: n('S', 16, 32, 31.97207117354), Ar36: n('Ar', 18, 36, 35.967545106), Ca40: n('Ca', 20, 40, 39.96259085),
  Ti48: n('Ti', 22, 48, 47.947940677), Cr52: n('Cr', 24, 52, 51.940504714), Fe56: n('Fe', 26, 56, 55.934935537), Ni56: n('Ni', 28, 56, 55.942127761),
  Ni62: n('Ni', 28, 62, 61.928344753), Zn64: n('Zn', 30, 64, 63.929141776), Kr84: n('Kr', 36, 84, 83.91149772708), Mo98: n('Mo', 42, 98, 97.905403609),
  Sn112: n('Sn', 50, 112, 111.904824894), Sn120: n('Sn', 50, 120, 119.902202557), Ba138: n('Ba', 56, 138, 137.905247059), Sm152: n('Sm', 62, 152, 151.919738646),
  W184: n('W', 74, 184, 183.95093318), Au197: n('Au', 79, 197, 196.966570103), Pb208: n('Pb', 82, 208, 207.976652005), U238: n('U', 92, 238, 238.050786936),
} as const satisfies Record<string, Nuclide>;
export type NuclideKey = keyof typeof NUCLIDES;

/** Nuclei drawn on the binding energy curve: stable or very long-lived, spread along the range. */
export const CURVE: readonly NuclideKey[] = ['H1', 'H2', 'He3', 'He4', 'Li7', 'Be9', 'B11', 'C12', 'N14', 'O16', 'Ne20', 'Mg24', 'Si28', 'S32', 'Ar36', 'Ca40',
  'Ti48', 'Cr52', 'Fe56', 'Ni62', 'Zn64', 'Kr84', 'Mo98', 'Sn120', 'Ba138', 'Sm152', 'W184', 'Au197', 'Pb208', 'U238'];
