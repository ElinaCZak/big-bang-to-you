const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const superscript = (n: number): string =>
  String(n).replace('-', '⁻').replace(/\d/g, (d) => SUPERSCRIPT[Number(d)] ?? d);

/** 6.022e23 -> "6.0 × 10²³". Two significant figures by default, matching the body data. */
export function scientific(value: number, decimals = 1): string {
  if (value === 0) return '0';
  const [mantissa = '', exponent = '0'] = value.toExponential(decimals).split('e');
  return `${mantissa} × 10${superscript(Number(exponent))}`;
}

/** Grams in the most readable unit. */
export function mass(grams: number): string {
  const n = (v: number) => String(Number(v.toPrecision(3)));
  if (grams >= 1000) return `${n(grams / 1000)} kg`;
  if (grams >= 1) return `${n(grams)} g`;
  if (grams >= 1e-3) return `${n(grams * 1e3)} mg`;
  if (grams >= 1e-6) return `${n(grams * 1e6)} µg`;
  return `${scientific(grams)} g`;
}

export function percent(value: number): string {
  if (value <= 0) return '0%';
  if (value >= 9.95) return `${value.toFixed(0)}%`;
  if (value >= 0.1) return `${value.toFixed(1)}%`;
  if (value >= 0.0001) return `${Number(value.toPrecision(1))}%`;
  return 'under 0.0001%';
}

/** A share already rounded to a whole percent. Tiny shares must not read as 0%, nor near-totals as 100%. */
export function wholePercent(rounded: number, exact: number): string {
  if (rounded === 0) return 'under 1%';
  if (rounded === 100 && exact < 100) return 'over 99%';
  return `${rounded}%`;
}

export const oneDecimal = (v: number): string => (v === 0 ? 'under 0.1%' : `${v.toFixed(1)}%`);
