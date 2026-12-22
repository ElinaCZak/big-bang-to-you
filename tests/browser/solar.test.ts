import type { Page } from 'playwright-core';
import { expect, it } from 'vitest';
import { useBrowser } from './helpers';

const open = useBrowser();
const PAGE = 'solar-system.html';
const radio = (page: Page, name: string) => page.getByRole('radio', { name, exact: true });
const text = (page: Page, selector: string) => page.locator(selector).textContent();
/** A fingerprint of the 3D picture, to tell whether it changed. */
const picture = async (page: Page) => (await page.locator('#stage').screenshot()).toString('base64');
const settle = (page: Page) => page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
/** 3D starts when the view comes on screen. */
const ready = async (page: Page) => {
  await page.locator('#stage').scrollIntoViewIfNeeded();
  await page.locator('#stage canvas').waitFor();
};

it('always says which scale is on, and that visible scale is not real', async () => {
  await open(PAGE, {}, async (page, problems) => {
    await ready(page);
    expect(await text(page, '#badge')).toBe('Visible scale: not real');
    expect(await text(page, '#scale-note')).toContain('Visible scale is not real');
    await radio(page, 'True scale').check();
    await settle(page);
    expect(await text(page, '#badge')).toBe('True scale');
    expect(await text(page, '#scale-note')).toMatch(/Jupiter is only about 0\.\d+ pixels wide/);
    await page.locator('#view-toggle').click();
    await settle(page);
    expect(await text(page, '#badge')).toBe('True scale');
    expect(problems).toEqual([]);
  });
});

it('arrow keys move between worlds, and turn the 3D view', async () => {
  await open(`${PAGE}#earth`, {}, async (page) => {
    await ready(page);
    await radio(page, 'Earth').focus();
    await page.keyboard.press('ArrowRight');
    expect(await text(page, '#world-title')).toBe('Mars');
    expect(new URL(page.url()).hash).toBe('#mars');
    expect(await text(page, '#announcer')).toContain('Mars');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    expect(await text(page, '#world-title')).toBe('Venus');

    await page.locator('#stage').focus();
    expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).toBe('solid');
    await settle(page);
    const before = await picture(page);
    await page.keyboard.press('ArrowRight');
    await settle(page);
    const turned = await picture(page);
    expect(turned).not.toBe(before);
    await page.keyboard.press('+');
    await settle(page);
    expect(await picture(page)).not.toBe(turned);
    expect(await text(page, '#world-title')).toBe('Venus'); // turning does not change the choice
    await page.keyboard.press('Tab'); // and the view does not trap the keyboard
    expect(await page.evaluate(() => document.activeElement!.textContent)).toBe('Turn left');
  });
});

it('buttons turn and zoom the view without dragging', async () => {
  await open(PAGE, {}, async (page) => {
    await ready(page);
    await settle(page);
    let last = await picture(page);
    for (const name of ['Turn left', 'Look from higher', 'Zoom in']) {
      await page.getByRole('button', { name, exact: true }).click();
      await page.mouse.move(0, 0);
      await settle(page);
      const now = await picture(page);
      expect(now, name).not.toBe(last);
      last = now;
    }
  });
});

it('clicking a world in either view opens its panel', async () => {
  await open(PAGE, {}, async (page) => {
    await ready(page);
    await settle(page);
    const clickWorld = async (name: string) => {
      await page.locator('#stage').scrollIntoViewIfNeeded();
      const box = (await page.locator('.map-name', { hasText: name }).boundingBox())!;
      await page.mouse.click(box.x - 10, box.y + 10); // the world is just left of its name
      expect(await text(page, '#world-title')).toBe(name);
    };
    await clickWorld('Neptune');
    await page.getByRole('button', { name: 'Show as flat 2D map' }).click();
    await settle(page);
    await clickWorld('Uranus');
  });
});

it('the flat map holds every orbit and can be switched back', async () => {
  await open(PAGE, {}, async (page) => {
    await ready(page);
    await page.getByRole('button', { name: 'Show as flat 2D map' }).click();
    await settle(page);
    expect(await page.locator('#stage svg path').count()).toBe(10);
    expect(await page.locator('#stage svg circle').count()).toBe(11);
    expect(await page.getByRole('button', { name: 'Turn left' }).isVisible()).toBe(false);
    await page.getByRole('button', { name: 'Show in 3D' }).click();
    await ready(page);
  });
});

it('shows the flat map and says why when 3D is not available', async () => {
  await open('privacy.html', {}, async (page) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(new URL(PAGE, page.url()).href);
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await page.locator('#stage svg').waitFor();
    expect(await text(page, '#view-help')).toContain('could not start the 3D view');
  });
});
