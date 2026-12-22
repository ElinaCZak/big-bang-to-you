import { expect, it } from 'vitest';
import { PAGES, useBrowser } from './helpers';

const open = useBrowser();
// 640 px is what a 1280 px window becomes at 200% zoom; 320 px is 400% (WCAG 1.4.10).
const WIDTHS = [320, 375, 640, 1280];

it.each(PAGES)('%s never makes the whole page scroll sideways', async (name) => {
  await open(`${name}.html`, {}, async (page) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, `${name} at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
});

it('element squares are at least 44 pixels wide on a phone', async () => {
  await open('index.html', { viewport: { width: 375, height: 740 } }, async (page) => {
    const box = await page.locator('.cell').first().boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });
});

it('uses the fonts served by this site', async () => {
  await open('index.html', {}, async (page) => {
    const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replaceAll('"', '')));
    expect(new Set(loaded)).toEqual(new Set(['Source Serif 4', 'IBM Plex Sans', 'IBM Plex Mono']));
  });
});
