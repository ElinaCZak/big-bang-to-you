import { expect, it } from 'vitest';
import { useBrowser, violations } from './helpers';

const open = useBrowser();

it.each([1280, 375])('axe finds nothing on the solar system page in any view, at %i pixels wide', async (width) => {
  await open('solar-system.html#mercury', { viewport: { width, height: 800 } }, async (page) => {
    await page.locator('#stage').scrollIntoViewIfNeeded(); // 3D starts when the view comes on screen
    await page.locator('#stage canvas').waitFor();
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await page.getByRole('radio', { name: 'True scale' }).check();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Show as flat 2D map' }).click();
    await page.getByRole('radio', { name: 'Pluto' }).check(); // a world without percentages
    await page.locator('#date').fill('1700-01-01'); // shows the error message
    await page.locator('#date').blur();
    expect(await violations(page)).toEqual([]);
  });
});
