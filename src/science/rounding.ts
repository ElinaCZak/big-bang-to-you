/**
 * Rounds values so that the rounded numbers still add up to `total`.
 *
 * Rounding each share separately can give 99 or 101. The "largest remainder" method
 * fixes that: rescale to the total, round everything DOWN, then hand out the few
 * missing units to the values that lost the most. No value moves by a full unit.
 */
export function roundToTotal(values: readonly number[], total = 100, decimals = 0): number[] {
  const sum = values.reduce((a, b) => a + b, 0);
  if (values.length === 0) return [];
  if (!(sum > 0) || values.some((v) => v < 0)) throw new RangeError('Values must be non-negative with a positive sum');
  const unit = 10 ** decimals; // work in whole units of the last displayed digit
  const scaled = values.map((v) => (v / sum) * total * unit);
  const floors = scaled.map(Math.floor);
  let missing = Math.round(total * unit) - floors.reduce((a, b) => a + b, 0);
  const byRemainder = scaled.map((v, i) => ({ i, r: v - Math.floor(v) })).sort((a, b) => b.r - a.r);
  for (const { i } of byRemainder) {
    if (missing <= 0) break;
    floors[i] = (floors[i] ?? 0) + 1;
    missing--;
  }
  return floors.map((f) => f / unit);
}
