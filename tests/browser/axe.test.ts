import { readFileSync } from 'node:fs';
import type { Page } from 'playwright-core';
import { expect, it } from 'vitest';
import { PAGES, useBrowser } from './helpers';

const open = useBrowser();
const axeSource = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

async function violations(page: Page): Promise<string[]> {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (o: object) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe;
    const result = await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] });
    return result.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(' | ')}`);
  });
}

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
