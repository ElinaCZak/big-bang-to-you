import raw from './origins.json';
import { PROCESS_KEYS, type ProcessKey, type SpecialOrigin } from './processes';
import { roundToTotal } from '../science/rounding';

/** Share of an element made by one process, in percent. */
export interface OriginShare {
  readonly process: ProcessKey;
  /** As measured from the chart; used in calculations. */
  readonly exact: number;
  /** Whole percent, rounded so that the element's shares total exactly 100; used for display. */
  readonly percent: number;
}

const measured = raw.origins as Record<string, Partial<Record<ProcessKey, number>>>;

/** Where element z came from, in a fixed process order. Empty if Johnson's chart gives no origin. */
export function originShares(z: number): OriginShare[] {
  const entry = measured[String(z)];
  if (!entry) return [];
  const keys = PROCESS_KEYS.filter((k) => entry[k] !== undefined);
  const exact = keys.map((k) => entry[k] ?? 0);
  const rounded = roundToTotal(exact, 100, 0);
  return keys.map((process, i) => ({ process, exact: exact[i] ?? 0, percent: rounded[i] ?? 0 }));
}

/** Read from NASA's "Origins of the Elements" chart (source: nasaChart). */
export function specialOrigin(z: number): SpecialOrigin | null {
  if (measured[String(z)]) return null;
  return z >= 95 ? 'humanMade' : 'decay';
}

/** The process that made the largest share, or null for elements without shares. */
export function mainProcess(z: number): ProcessKey | null {
  const shares = originShares(z);
  if (shares.length === 0) return null;
  return shares.reduce((a, b) => (b.exact > a.exact ? b : a)).process;
}
