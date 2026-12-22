import type { Page } from 'playwright-core';
import { expect, it } from 'vitest';
import { useBrowser, violations } from './helpers';

const open = useBrowser();
const PAGE = 'stars.html';
const text = (page: Page, selector: string) => page.locator(selector).textContent();

it('compares the Sun with a star of 20 solar masses from the start', async () => {
  await open(PAGE, {}, async (page, problems) => {
    expect(await text(page, '#card-a')).toContain('A white dwarf made of carbon and oxygen');
    expect(await text(page, '#card-b')).toContain('A supernova, then a neutron star');
    expect(await text(page, '#lifetime-words')).toContain('Star B would run out after 8.2 hours');
    const widths = await page.locator('.true-bar').evaluateAll((bars) => bars.map((b) => b.getBoundingClientRect().width));
    expect(widths[1]! / widths[0]!).toBeLessThan(0.002); // the bars are honest: B is about a thousandth of A
    expect(problems).toEqual([]);
  });
});

it('sliders and number boxes stay in step, by keyboard, and the choice can be shared', async () => {
  await open(PAGE, {}, async (page) => {
    const slider = page.getByRole('slider').nth(1);
    const box = page.getByRole('spinbutton').nth(1);
    await slider.focus();
    await page.keyboard.press('End');
    expect(await box.inputValue()).toBe('100');
    expect(await slider.getAttribute('aria-valuetext')).toBe('100 solar masses');
    expect(await text(page, '#card-b')).toContain('Probably a black hole');
    expect(await text(page, '#announcer')).toContain('Star B: 100 solar masses');
    await page.keyboard.press('ArrowLeft');
    expect(Number(await box.inputValue())).toBeCloseTo(97.7, 1);
    await box.fill('0.1');
    await box.press('Tab');
    expect(await slider.inputValue()).toBe('-1');
    expect(await text(page, '#lifetime-words')).toContain('If Star B burned its hydrogen for exactly one year, Star A');
    expect(page.url()).toMatch(/#1,0\.1$/);
  });
  await open(`${PAGE}#5,9`, {}, async (page) => {
    expect(await text(page, '#card-a h3')).toBe('Star A: 5 solar masses');
    expect(await text(page, '#card-b h3')).toBe('Star B: 9 solar masses');
  });
});

it('refuses an impossible mass, says why, and keeps the last good one', async () => {
  await open(PAGE, {}, async (page) => {
    const box = page.getByRole('spinbutton').first();
    for (const wrong of ['500', '-3', '']) {
      await box.fill(wrong);
      await box.press('Tab');
      expect(await text(page, '#error-a'), wrong).toContain('from 0.1 to 100');
      expect(await box.getAttribute('aria-invalid')).toBe('true');
      expect(await text(page, '#card-a h3')).toBe('Star A: 1 solar mass');
      await box.fill('1');
      await box.press('Tab');
      expect(await text(page, '#error-a')).toBe('');
    }
  });
});

it('links each element to its origin, and origins back to the stars', async () => {
  await open(PAGE, {}, async (page) => {
    const links = await page.locator('#card-b tbody a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
    expect(links).toHaveLength(14);
    expect(links).toContain('./index.html#Fe');
    await page.locator('#card-b').getByRole('link', { name: 'Iron' }).click();
    await page.waitForURL(/index\.html#Fe$/);
    expect(await text(page, '#detail-title')).toBe('Iron');
    await page.getByRole('link', { name: 'See how massive stars live' }).click();
    await page.waitForURL(/stars\.html#1,20$/);
    expect(await text(page, '#card-b h3')).toBe('Star B: 20 solar masses');
  });
});

it('shows the working for a reaction, and that iron costs energy', async () => {
  await open(PAGE, {}, async (page) => {
    expect(await text(page, '#reaction')).toContain('26.73 MeV');
    await page.getByRole('radio', { name: 'Hydrogen to helium' }).focus();
    await page.keyboard.press('ArrowDown');
    expect(await text(page, '#reaction h3')).toBe('3 helium-4 → carbon-12');
    expect(await text(page, '#reaction-announcer')).toContain('7.27 MeV');
    await page.getByRole('radio', { name: 'Iron to something heavier' }).check();
    expect(await text(page, '#reaction')).toContain('Energy needed');
  });
});

it('layers can be chosen from the list or the picture', async () => {
  await open(PAGE, {}, async (page) => {
    await page.getByRole('radio', { name: '8. Iron core' }).check();
    expect(await text(page, '#shell')).toContain('collapses in about 1 second');
    await page.locator('#onion g').nth(1).click({ position: { x: 5, y: 215 } }); // the left edge of ring 2
    expect(await text(page, '#shell h3')).toBe('2. Hydrogen burning');
    expect(await page.getByRole('radio', { name: '2. Hydrogen burning' }).isChecked()).toBe(true);
    expect(await text(page, '#onion-chosen')).toContain('only Star B');
  });
});

it.each([1280, 375])('axe finds nothing on the stars page in any state, at %i pixels wide', async (width) => {
  await open(PAGE, { viewport: { width, height: 800 } }, async (page) => {
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    expect(await violations(page)).toEqual([]);
    await page.getByRole('spinbutton').first().fill('0.2'); // no star like this has died yet
    await page.getByRole('spinbutton').nth(1).fill('900'); // shows the error message
    await page.getByRole('spinbutton').nth(1).press('Tab');
    await page.getByRole('radio', { name: 'Iron to something heavier' }).check();
    await page.getByRole('radio', { name: '8. Iron core' }).check();
    expect(await violations(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
});
