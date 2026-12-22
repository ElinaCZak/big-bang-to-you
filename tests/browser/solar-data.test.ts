import type { Page } from 'playwright-core';
import { expect, it } from 'vitest';
import { useBrowser } from './helpers';

const open = useBrowser();
const PAGE = 'solar-system.html';
const text = (page: Page, selector: string) => page.locator(selector).textContent();
const settle = (page: Page) => page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
/** 3D starts when the view comes on screen. */
const ready = async (page: Page) => {
  await page.locator('#stage').scrollIntoViewIfNeeded();
  await page.locator('#stage canvas').waitFor();
};

it('links each element to its origin, and each element back to its worlds', async () => {
  await open(`${PAGE}#earth`, {}, async (page) => {
    await page.locator('#panel').getByRole('link', { name: 'See where iron was made' }).click();
    await page.waitForURL(/index\.html#Fe$/);
    expect(await text(page, '#detail-title')).toBe('Iron');
    expect(await page.locator('#detail-title').evaluate((el) => { const b = el.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; })).toBe(true);
    const back = page.locator('#detail .worlds');
    expect(await back.textContent()).toContain('Earth: 32.0% of its mass, and 86% of its core');
    await back.getByRole('link', { name: 'Mercury' }).click();
    await page.waitForURL(/solar-system\.html#mercury$/);
    expect(await text(page, '#world-title')).toBe('Mercury');
    expect(await page.locator('#panel .mix').first().getByRole('link').first().getAttribute('href')).toBe('./index.html#Fe');
  });
});

it('a chosen date moves the planets, and an impossible one is explained', async () => {
  await open(PAGE, {}, async (page) => {
    const pluto = page.locator('#numbers tbody tr', { hasText: 'Pluto' });
    const neptune = page.locator('#numbers tbody tr', { hasText: 'Neptune' });
    const distance = async (row: typeof pluto) => parseFloat((await row.locator('td').nth(6).textContent())!);
    await page.locator('#date').fill('1989-09-05');
    await page.locator('#date').blur();
    await settle(page);
    expect(await distance(pluto)).toBeLessThan(await distance(neptune));
    expect(await text(page, '#description')).toContain('5 September 1989');
    await page.getByRole('button', { name: 'Step forward' }).click();
    expect(await page.locator('#date').inputValue()).toBe('1989-10-05');
    await page.locator('#date').fill('1700-01-01');
    await page.locator('#date').blur();
    expect(await text(page, '#date-error')).toContain('1800');
    expect(await page.locator('#date').getAttribute('aria-invalid')).toBe('true');
  });
});

it('nothing moves until Play is pressed, and Pause stops it', async () => {
  await open(PAGE, {}, async (page) => {
    await ready(page);
    const date = () => page.locator('#date').inputValue();
    const start = await date();
    await page.waitForTimeout(400);
    expect(await date()).toBe(start);
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await page.waitForFunction((s) => (document.getElementById('date') as HTMLInputElement).value !== s, start);
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    const paused = await date();
    await page.waitForTimeout(400);
    expect(await date()).toBe(paused);
  });
});

it('with reduced motion there is no Play, and stepping still works', async () => {
  await open(PAGE, { reducedMotion: 'reduce' }, async (page) => {
    expect(await page.locator('#play').isVisible()).toBe(false);
    expect(await text(page, '#date-note')).toContain('reduced motion');
    const before = await page.locator('#date').inputValue();
    await page.getByRole('button', { name: 'Step back' }).click();
    expect(await page.locator('#date').inputValue()).not.toBe(before);
  });
});

it('every world has a row of numbers and a panel with a history', async () => {
  await open(PAGE, {}, async (page) => {
    expect(await page.locator('#numbers tbody tr').count()).toBe(11);
    for (const input of await page.locator('#worlds input').all()) {
      await input.check();
      expect(await page.locator('#history .note').count()).toBeGreaterThan(0);
      expect(await page.locator('#panel a[href^="./index.html#"]').count()).toBeGreaterThan(2);
    }
  });
});
