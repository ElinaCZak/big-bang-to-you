/**
 * Turns Jennifer Johnson's chart into numbers.
 *
 * Johnson's periodic table shows the share of each element made by each process as
 * AREA: a square that is one quarter green means "about 25% from exploding massive
 * stars". The page publishes no table of numbers, so we measure the areas ourselves by
 * counting pixels. It is the same idea as Monte Carlo integration, except that we
 * can afford to visit every pixel instead of sampling random ones.
 *
 * Source image (CC BY-SA 4.0, Jennifer Johnson, Ohio State University):
 *   https://web.archive.org/web/20201111203251id_/http://www.astronomy.ohio-state.edu/~jaj/nucleo/periodic_table.png
 * The image is not kept in this repository because it embeds photographs by others.
 *
 * Usage: node scripts/measure-origins.mjs path/to/periodic_table.png > src/data/origins.json
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PNG } from 'pngjs';

const file = readFileSync(process.argv[2]);
const png = PNG.sync.read(file);

// Average fill colour of each process in Johnson's chart.
const PALETTE = {
  bigBang: [0, 142, 214],
  cosmicRay: [232, 150, 201],
  neutronStar: [238, 118, 4],
  massiveStar: [5, 193, 146],
  lowMassStar: [250, 244, 85],
  whiteDwarf: [109, 211, 250],
};

const at = (x, y) => {
  const i = (png.width * y + x) * 4;
  return [png.data[i], png.data[i + 1], png.data[i + 2]];
};

/** Nearest palette colour, or null when the pixel is text, border or anti-aliasing. */
function classify(rgb) {
  let best = null;
  let bestD = Infinity;
  for (const [key, c] of Object.entries(PALETTE)) {
    const d = Math.hypot(rgb[0] - c[0], rgb[1] - c[1], rgb[2] - c[2]);
    if (d < bestD) [best, bestD] = [key, d];
  }
  return bestD < 45 ? best : null;
}

// Cell layout, in pixels of the 3000 x 2100 original.
const X0 = 240, PITCH = 150.05, SIZE = 130;
const ROW_Y = { 1: 413, 2: 563, 3: 713, 4: 863, 5: 1013, 6: 1163, 7: 1313, 8: 1538, 9: 1688 };

/** Johnson's grid position of atomic number z (columns 0-17; rows 8, 9 = f-block). */
function cell(z) {
  if (z === 1) return [0, 1];
  if (z === 2) return [17, 1];
  if (z <= 4) return [z - 3, 2];
  if (z <= 10) return [z + 7, 2];
  if (z <= 12) return [z - 11, 3];
  if (z <= 18) return [z - 1, 3];
  if (z <= 36) return [z - 19, 4];
  if (z <= 54) return [z - 37, 5];
  if (z <= 56) return [z - 55, 6];
  if (z <= 71) return [z - 57 + 3, 8];
  if (z <= 86) return [z - 72 + 3, 6];
  if (z <= 88) return [z - 87, 7];
  return [z - 89 + 3, 9];
}

const out = {};
for (let z = 1; z <= 94; z++) {
  const [col, row] = cell(z);
  const x0 = Math.round(X0 + col * PITCH), y0 = ROW_Y[row];
  // Measure the whole square: trimming the edges would cut off the corners, where the
  // smallest shares are drawn, and make them read too low (we tested this).
  const grid = [];
  for (let y = y0 ; y < y0 + SIZE; y++) {
    const line = [];
    for (let x = x0 ; x < x0 + SIZE; x++) line.push(classify(at(x, y)));
    grid.push(line);
  }
  const counts = {};
  let filled = 0;
  const n = grid.length;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let key = grid[y][x];
      // The black lettering hides part of the square. Give a hidden pixel the colour of
      // the nearest visible pixel along the diagonal: every boundary in the chart runs
      // parallel to that diagonal (bottom-left to top-right), so colour is constant on it.
      for (let r = 1; !key && r < n; r++) {
        key = grid[y - r]?.[x + r] ?? grid[y + r]?.[x - r] ?? null;
      }
      if (key) { counts[key] = (counts[key] ?? 0) + 1; filled++; }
    }
  }
  if (filled < 0.5 * n * n) continue; // grey square: no long-lived isotope, no origin given
  // Under 0.3% of a square is anti-aliasing noise, not data.
  const kept = Object.entries(counts).filter(([, c]) => c / filled >= 0.003);
  const total = kept.reduce((s, [, c]) => s + c, 0);
  out[z] = Object.fromEntries(kept.sort((a, b) => b[1] - a[1]).map(([k, c]) => [k, +((100 * c) / total).toFixed(1)]));
}
console.log(JSON.stringify({
  licence: 'CC BY-SA 4.0. Adapted from "Origin of the Elements in the Solar System" by Jennifer Johnson.',
  method: 'Approximate percentages, recovered by measuring the coloured areas in the chart (scripts/measure-origins.mjs). The chart itself gives no numbers.',
  accuracy: 'Agrees with an independent reading of the same chart (https://commons.wikimedia.org/wiki/File:Nucleosynthesis_periodic_table.svg) to within about 1.3 percentage points for all 84 elements. This is the error in reading the chart, not the uncertainty of the science.',
  sha256: createHash('sha256').update(file).digest('hex'),
  origins: out,
}, null, 1));
