/** Combines two datasets: what a body contains, and where each element was made. */
import { BODY } from '../data/body';
import { ELEMENTS, type ElementRecord } from '../data/elements';
import { originShares } from '../data/origins';
import { PROCESS_KEYS, type ProcessKey } from '../data/processes';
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
 * Share of the body made by each process, as a weighted average:
 *
 *   share(process) = sum over elements of [ share of body in element * share of element from process ]
 *
 * As linear algebra, this is a matrix (elements by processes, rows adding to 1) applied
 * to the vector of body fractions. Rows that add to 1 keep the total at 1.
 *
 * Assumption: the atoms in a body are a fair sample of the solar system's supply of each
 * element, so Johnson's solar-system shares apply to them.
 */
export function bodyByProcess(measure: 'mass' | 'atoms'): Record<ProcessKey, number> {
  const out = Object.fromEntries(PROCESS_KEYS.map((k) => [k, 0])) as Record<ProcessKey, number>;
  for (const row of bodyRows()) {
    const bodyShare = measure === 'mass' ? row.massPercent : row.atomPercent;
    for (const s of originShares(row.element.z)) out[s.process] += (bodyShare * s.exact) / 100;
  }
  return out;
}
