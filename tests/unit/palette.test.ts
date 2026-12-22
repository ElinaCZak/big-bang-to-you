import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PROCESS_KEYS, PROCESSES } from '../../src/data/processes';
import { SHELL_COLOURS } from '../../src/ui/stars/onion';

type Vec = [number, number, number];
const toLinear = (hex: string): Vec =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Vec;

/** WCAG contrast ratio. */
const contrast = (a: string, b: string) => {
  const lum = (hex: string) => { const [r, g, bl] = toLinear(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [hi = 0, lo = 0] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** OKLab: a colour space where straight-line distance roughly matches perceived difference. */
const oklab = ([r, g, b]: Vec): Vec => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

/** Full-strength colour blindness as 3x3 matrices on linear RGB (Machado and others, 2009). */
const VISION: Record<string, Vec[]> = {
  typical: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const see = (hex: string, matrix: Vec[]) => {
  const v = toLinear(hex);
  return oklab(matrix.map((row) => Math.min(1, Math.max(0, row[0] * v[0] + row[1] * v[1] + row[2] * v[2]))) as Vec);
};

const css = readFileSync('src/styles/site.css', 'utf8');
const token = (name: string) => new RegExp(`--${name}: (#[0-9a-f]{6})`).exec(css)![1]!;

describe('colour', () => {
  it.each(Object.keys(VISION))('every pair of origin colours stays distinct: %s', (vision) => {
    for (const a of PROCESS_KEYS) for (const b of PROCESS_KEYS) {
      if (a >= b) continue;
      const [p, q] = [see(PROCESSES[a].fill, VISION[vision]!), see(PROCESSES[b].fill, VISION[vision]!)];
      const distance = 100 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      expect(distance, `${a} / ${b}`).toBeGreaterThan(vision === 'typical' ? 15 : 8);
    }
  });
  it('lettering is readable on every fill and on its pattern lines', () => {
    for (const key of PROCESS_KEYS) {
      expect(contrast(token('ink'), PROCESSES[key].fill), key).toBeGreaterThan(4.5);
      expect(contrast(token('ink'), PROCESSES[key].mark), key).toBeGreaterThan(4.5);
    }
  });
  it('page text passes 4.5:1 and control outlines pass 3:1', () => {
    for (const background of ['ground', 'raised']) {
      for (const t of ['text', 'muted', 'link']) expect(contrast(token(t), token(background)), t).toBeGreaterThan(4.5);
      expect(contrast(token('control'), token(background))).toBeGreaterThan(3);
    }
  });
  it('no two processes share a pattern', () => {
    expect(new Set(PROCESS_KEYS.map((k) => PROCESSES[k].pattern)).size).toBe(PROCESS_KEYS.length);
  });
});

it('the numbers on the layers of a massive star are readable', () => {
  for (const [fill, number] of SHELL_COLOURS) expect(contrast(fill, number), fill).toBeGreaterThan(4.5);
});
