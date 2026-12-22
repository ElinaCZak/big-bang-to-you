/** Numbers turned into plain words. */
const rounded = (v: number) => Number(v.toPrecision(2)).toLocaleString('en-CA', { maximumSignificantDigits: 2 });

export function years(v: number): string {
  if (v >= 1e12) return `${rounded(v / 1e12)} trillion years`;
  if (v >= 1e9) return `${rounded(v / 1e9)} billion years`;
  if (v >= 1e6) return `${rounded(v / 1e6)} million years`;
  if (v >= 1) return `${rounded(v)} years`;
  return `${rounded(v * 365.25)} days`;
}

/** A share of one year, in the most readable unit. For "if its life were one year". */
export function shareOfYear(share: number): string {
  const seconds = share * 365.25 * 86_400;
  const units: [number, string][] = [[86_400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']];
  for (const [size, name] of units) {
    if (seconds >= size) { const n = rounded(seconds / size); return `${n} ${name}${n === '1' ? '' : 's'}`; }
  }
  return `${Number(seconds.toPrecision(1))} seconds`;
}

export const brightness = (v: number): string => `${v < 1 ? Number(v.toPrecision(2)) : rounded(v)} times the Sun`;
export const solarMasses = (m: number): string => `${Number(m.toPrecision(3))} solar mass${m === 1 ? '' : 'es'}`;
export const times = (v: number): string => rounded(v);
