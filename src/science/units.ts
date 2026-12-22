/** Avogadro constant, atoms per mole. Exact by definition since 2019 (source: avogadro). */
export const AVOGADRO = 6.02214076e23;

/**
 * Number of atoms in a mass of one element.
 *
 *   N = (m / M) * N_A
 *
 * m is the mass in grams; M is the atomic weight in grams per mole. m / M counts moles
 * (a mole is just a fixed number of things, like a dozen), and N_A is how many a mole is.
 */
export function gramsToAtoms(grams: number, atomicWeight: number): number {
  if (!(atomicWeight > 0)) throw new RangeError('Atomic weight must be positive');
  return (grams / atomicWeight) * AVOGADRO;
}

export function atomsToGrams(atoms: number, atomicWeight: number): number {
  return (atoms / AVOGADRO) * atomicWeight;
}

/** Julian year (365.25 days of 86,400 s), the year astronomers use. */
export const SECONDS_PER_YEAR = 365.25 * 86_400;
export const yearsToSeconds = (years: number): number => years * SECONDS_PER_YEAR;
export const secondsToYears = (seconds: number): number => seconds / SECONDS_PER_YEAR;

/** Kilometres in one astronomical unit. Exact by definition since 2012 (source: jplAu). */
export const KM_PER_AU = 149_597_870.7;
export const auToKm = (au: number): number => au * KM_PER_AU;
export const kmToAu = (km: number): number => km / KM_PER_AU;

export const celsiusToKelvin = (c: number): number => c + 273.15;
export const kelvinToCelsius = (k: number): number => k - 273.15;
