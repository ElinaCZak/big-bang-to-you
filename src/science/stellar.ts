/**
 * How bright a star is, how long it lasts and how it ends, from its mass alone.
 *
 * These are scaling relations: power laws fitted to observed stars or to full computer models.
 * A real model solves four linked differential equations for pressure, mass, temperature and
 * energy at every depth. That is beyond this project, so we use published results.
 *
 * On a graph with logarithmic axes, a power law y = k x^p is a straight line of slope p, because
 * log y = p log x + log k. The slope changes with mass because the physics inside does.
 */
import {
  DREDGE_UP_FROM, FATES, FUELS_FROM, HELIUM_FLASH_BELOW, LIFETIME_LAW, LIFETIME_RANGE, LUMINOSITY_LAW, LUMINOSITY_RANGE, MODEL_STARS,
  SLOW_CAPTURE, SMALLEST_STAR, type Fate, type Fuel, type ModelStar,
} from '../data/stars';
import { roundToTotal } from './rounding';

export const MIN_MASS = 0.1;
export const MAX_MASS = 100;

/** Kilograms in one solar mass (source: factSun). */
export const SOLAR_MASS_KG = 1.9884e30;
/** Watts given out by the Sun, the agreed nominal value (source: iauSun). */
export const SOLAR_LUMINOSITY_W = 3.828e26;
export const solarMassesToKg = (m: number): number => m * SOLAR_MASS_KG;
export const kgToSolarMasses = (kg: number): number => kg / SOLAR_MASS_KG;

/** The straight line, on logarithmic axes, through two points. */
function powerLawBetween(x: number, x1: number, y1: number, x2: number, y2: number): number {
  const slope = Math.log(y2 / y1) / Math.log(x2 / x1);
  return y1 * (x / x1) ** slope;
}

type Law = readonly { readonly upTo: number; readonly slope: number; readonly intercept: number }[];
function fromLaw(law: Law, mass: number): number {
  const piece = law.find((p) => mass <= p.upTo) ?? law.at(-1)!;
  return 10 ** (piece.slope * Math.log10(mass) + piece.intercept);
}

/** Reads a quantity off the model stars, with a power law between neighbours. */
function fromModels(mass: number, value: (star: ModelStar) => number): number {
  const i = Math.max(1, MODEL_STARS.findIndex((s) => s.mass >= mass));
  const [a, b] = [MODEL_STARS[i - 1]!, MODEL_STARS[i]!];
  return powerLawBetween(mass, a.mass, value(a), b.mass, value(b));
}

function check(mass: number): void {
  if (!(mass >= MIN_MASS && mass <= MAX_MASS)) throw new RangeError(`Mass must be from ${MIN_MASS} to ${MAX_MASS} solar masses`);
}

/**
 * Typical brightness while burning hydrogen, compared with the Sun.
 *
 * 0.179 to 31 solar masses: Eker and others, from real stars. Below: their lowest line, extended.
 * Above: their value at 31, continued with the slope of the Geneva models. Extending their last
 * line instead would make a star of 100 solar masses about four times too bright.
 */
export function luminosity(mass: number): number {
  check(mass);
  const top = LUMINOSITY_RANGE[1];
  if (mass <= top) return fromLaw(LUMINOSITY_LAW, mass);
  const model = (m: number) => fromModels(m, (s) => 10 ** s.logL);
  return (fromLaw(LUMINOSITY_LAW, top) * model(mass)) / model(top);
}

/**
 * Years spent burning hydrogen in the core, by far the longest part of a star's life.
 *
 * 1.25 to 60 solar masses: the published fit to the Geneva models. 0.8 to 1.25: those models
 * directly. Above 60: the fit, continued with their slope. Below 0.8: a straight line on
 * logarithmic axes to a rough published figure for 0.1 solar masses.
 */
export function hydrogenYears(mass: number): number {
  check(mass);
  const [low, high] = LIFETIME_RANGE;
  const model = (m: number) => fromModels(m, (s) => s.hydrogen * 1e6);
  const first = MODEL_STARS[0]!;
  if (mass < first.mass) return powerLawBetween(mass, SMALLEST_STAR.mass, SMALLEST_STAR.years, first.mass, first.hydrogen * 1e6);
  if (mass < low) return model(mass);
  if (mass <= high) return fromLaw(LIFETIME_LAW, mass);
  return (fromLaw(LIFETIME_LAW, high) * model(mass)) / model(high);
}

export interface LifeStage {
  readonly key: 'hydrogen' | 'helium' | 'rest';
  readonly years: number;
  /** Share of the life covered here, rounded to one decimal place so that stages total 100. */
  readonly percent: number;
}

/** The stages of a life. Null below 0.8 solar masses, where we have only the hydrogen stage. */
export function lifeStages(mass: number): LifeStage[] | null {
  check(mass);
  if (mass < MODEL_STARS[0]!.mass) return null;
  // Helium burning is not modelled below the flash limit, so never blend the two groups.
  const group = MODEL_STARS.filter((s) => (s.helium === null) === mass < HELIUM_FLASH_BELOW);
  const clamped = Math.min(Math.max(mass, group[0]!.mass), group.at(-1)!.mass);
  const i = Math.max(1, group.findIndex((s) => s.mass >= clamped));
  const [a, b] = [group[i - 1]!, group[i]!];
  const t = Math.log(clamped / a.mass) / Math.log(b.mass / a.mass);
  const blend = (f: (s: ModelStar) => number) => f(a) * (1 - t) + f(b) * t;
  const hydrogen = blend((s) => s.hydrogen / s.end);
  const helium = blend((s) => (s.helium ?? 0) / s.end);
  const shares = [hydrogen, helium, 1 - hydrogen - helium];
  // The models give the shares; the scaling relation gives the hydrogen stage in years.
  const total = hydrogenYears(mass) / hydrogen;
  const rounded = roundToTotal(shares, 100, 1);
  return (['hydrogen', 'helium', 'rest'] as const)
    .map((key, k) => ({ key, years: shares[k]! * total, percent: rounded[k]! }))
    .filter((s) => s.years > 0);
}

/** Total years covered by the stages above; only the hydrogen stage below 0.8 solar masses. */
export const lifeYears = (mass: number): number => lifeStages(mass)?.reduce((s, x) => s + x.years, 0) ?? hydrogenYears(mass);

export const fateOf = (mass: number): Fate => { check(mass); return FATES.find((f) => mass < f.below)!; };

export const fuelsOf = (mass: number): Fuel[] => (Object.keys(FUELS_FROM) as Fuel[]).filter((f) => mass >= FUELS_FROM[f]);

/**
 * The textbook estimate: a star has fuel in proportion to its mass M and spends it in proportion
 * to its brightness L, so its lifetime should go as M / L. Scaled to match the Sun's model.
 */
export const simpleLifetime = (mass: number): number => (hydrogenYears(1) * mass * luminosity(1)) / luminosity(mass);

export interface MadeElement { readonly symbol: string; readonly how: string }

/** Elements the star makes, with the burning that makes them. */
export function elementsMade(mass: number): MadeElement[] {
  const fuels = fuelsOf(mass);
  const made: [string, string][] = [['He', 'hydrogen burning']];
  if (fuels.includes('helium')) made.push(['C', 'helium burning'], ['O', 'helium burning'], ['N', 'the CNO cycle']);
  if (fuels.includes('carbon')) made.push(['Ne', 'carbon burning'], ['Mg', 'carbon burning']);
  if (fuels.includes('silicon')) {
    made.push(['Si', 'oxygen burning'], ['S', 'oxygen burning'], ['Ar', 'oxygen burning'], ['Ca', 'oxygen burning'],
      ['Ti', 'silicon burning'], ['Cr', 'silicon burning'], ['Fe', 'silicon burning'], ['Ni', 'silicon burning']);
  } else if (mass >= DREDGE_UP_FROM) made.push(...SLOW_CAPTURE.map((s): [string, string] => [s, 'slow neutron capture']));
  return made.map(([symbol, how]) => ({ symbol, how }));
}
