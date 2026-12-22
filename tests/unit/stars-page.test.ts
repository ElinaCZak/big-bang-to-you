import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SPEED_OF_LIGHT } from '../../src/science/fusion';
import { SOLAR_LUMINOSITY_W } from '../../src/science/stellar';
import { brightness, shareOfYear, solarMasses, years } from '../../src/ui/stars/text';

const page = readFileSync('stars.html', 'utf8');

it('puts times and brightness into words', () => {
  expect(years(8.54e9)).toBe('8.5 billion years');
  expect(years(1e13)).toBe('10 trillion years');
  expect(years(7.99e6)).toBe('8 million years');
  expect(years(18 / 365.25)).toBe('18 days');
  expect(shareOfYear(1 / 365.25)).toBe('1 day');
  expect(shareOfYear(0.5)).toBe('180 days');
  expect(brightness(0.98)).toBe('0.98 times the Sun');
  expect(solarMasses(1)).toBe('1 solar mass');
});

it('the Sun loses the mass each second that the page says (E = mc², turned around)', () => {
  const tonnes = SOLAR_LUMINOSITY_W / SPEED_OF_LIGHT ** 2 / 1000;
  expect(page).toContain(`about ${(tonnes / 1e6).toFixed(1)} million tonnes`);
});

it('the 1 kilometre star has a core of about 1 centimetre', () => {
  // Brightness and surface temperature at the end of the 15 solar mass model (ekstromData) give its
  // size: L = 4 pi R^2 sigma T^4, so R / R_sun = sqrt(L / L_sun) * (T_sun / T)^2.
  const starRadius = Math.sqrt(10 ** 4.9) * (5772 / 3573) ** 2 * 6.957e8;
  const coreCentimetres = (6.371e6 / starRadius) * 100_000;
  expect(starRadius / 6.957e8).toBeGreaterThan(700); // "hundreds of times wider than the Sun"
  expect(coreCentimetres).toBeGreaterThan(1);
  expect(coreCentimetres).toBeLessThan(1.5);
  expect(page).toContain('about 1 centimetre across');
});
