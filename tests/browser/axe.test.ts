import { expect, it } from 'vitest';
import { PAGES, useBrowser, violations } from './helpers';

const open = useBrowser();

it.each(PAGES)('axe finds nothing on %s, and nothing loads from outside', async (name) => {
  await open(`${name}.html`, {}, async (page, problems) => {
    expect(await violations(page)).toEqual([]);
    expect(problems).toEqual([]);
  });
});

it('axe finds nothing with everything opened, filtered and shown as a table', async () => {
  await open('index.html#Li', {}, async (page) => {
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await page.getByRole('button', { name: 'Cosmic ray collisions', exact: true }).click();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Show as data table' }).click();
    expect(await violations(page)).toEqual([]);
  });
});

it('axe finds nothing on a phone-sized screen', async () => {
  await open('index.html', { viewport: { width: 375, height: 740 } }, async (page) => {
    expect(await violations(page)).toEqual([]);
  });
});
