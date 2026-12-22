/** Combines two kinds of data: what something is made of, and where each element was made. */
import { BODY } from '../data/body';
import { ELEMENTS, elementBySymbol, type ElementRecord } from '../data/elements';
import { originShares } from '../data/origins';
import { PROCESS_KEYS, type ProcessKey } from '../data/processes';
import { roundToTotal } from './rounding';
import { gramsToAtoms } from './units';

export interface BodyRow {
  readonly element: ElementRecord;
  readonly grams: number;
  readonly atoms: number;
  readonly massPercent: number;
  readonly atomPercent: number;
}

/** Measured elements (no "less than" entries) with a standard atomic weight, heaviest total first. */
export function bodyRows(): BodyRow[] {
  const base = ELEMENTS.flatMap((element) => {
    const amount = BODY[element.symbol];
    if (!amount || amount.upperLimit || element.weight === null) return [];
    return [{ element, grams: amount.grams, atoms: gramsToAtoms(amount.grams, element.weight) }];
  });
  const totalGrams = base.reduce((s, r) => s + r.grams, 0);
  const totalAtoms = base.reduce((s, r) => s + r.atoms, 0);
  return base
    .map((r) => ({ ...r, massPercent: (100 * r.grams) / totalGrams, atomPercent: (100 * r.atoms) / totalAtoms }))
    .sort((a, b) => b.grams - a.grams);
}

/**
 * Share of anything (a body, a planet) made by each process, as a weighted average:
 *
 *   share(process) = sum over elements of [ share of the thing in element * share of element from process ]
 *
 * As linear algebra, this is a matrix (elements by processes, rows adding to 1) applied
 * to the vector of fractions. Rows that add to 1 keep the total unchanged.
 *
 * Assumption: its atoms are a fair sample of the solar system's supply of each element,
 * so Johnson's solar-system shares apply to them.
 */
export function shareByProcess(parts: readonly { z: number; percent: number }[]): Record<ProcessKey, number> {
  const out = Object.fromEntries(PROCESS_KEYS.map((k) => [k, 0])) as Record<ProcessKey, number>;
  for (const { z, percent } of parts) {
    for (const s of originShares(z)) out[s.process] += (percent * s.exact) / 100;
  }
  return out;
}

export function bodyByProcess(measure: 'mass' | 'atoms'): Record<ProcessKey, number> {
  return shareByProcess(bodyRows().map((r) => ({ z: r.element.z, percent: measure === 'mass' ? r.massPercent : r.atomPercent })));
}

export interface MassPart {
  readonly symbol: string;
  readonly percent: number;
}

/**
 * Element shares by mass, from a gas mixture given as numbers of molecules.
 *
 * Fact sheets describe an atmosphere by counting molecules (percent by volume). To get mass,
 * weigh the atoms: each molecule adds (atoms of the element) x (atomic weight). Then divide by
 * the total. Hydrogen's share falls and helium's rises, because a helium atom weighs more.
 */
export function elementsByMass(mixture: readonly { atoms: Readonly<Record<string, number>>; amount: number }[]): MassPart[] {
  const totals = new Map<string, number>();
  for (const { atoms, amount } of mixture) {
    for (const [symbol, count] of Object.entries(atoms)) {
      const weight = elementBySymbol(symbol)?.weight;
      if (!weight) throw new Error(`No atomic weight for ${symbol}`);
      totals.set(symbol, (totals.get(symbol) ?? 0) + amount * count * weight);
    }
  }
  const sum = [...totals.values()].reduce((a, b) => a + b, 0);
  return [...totals].map(([symbol, m]) => ({ symbol, percent: (100 * m) / sum })).sort((a, b) => b.percent - a.percent);
}

export interface CompositionRow {
  /** Null for the row "other elements": whatever the source leaves unlisted. */
  readonly symbol: string | null;
  readonly percent: number;
  /** One decimal place, rounded so that all rows total exactly 100. */
  readonly shown: number;
}

export function compositionRows(parts: readonly MassPart[]): CompositionRow[] {
  const listed = parts.reduce((s, p) => s + p.percent, 0);
  const rows: { symbol: string | null; percent: number }[] = [...parts];
  if (listed < 99.95) rows.push({ symbol: null, percent: 100 - listed });
  const shown = roundToTotal(rows.map((r) => r.percent), 100, 1);
  return rows.map((r, i) => ({ ...r, shown: shown[i] ?? 0 }));
}
