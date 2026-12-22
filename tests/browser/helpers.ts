import { readFileSync } from 'node:fs';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright-core';
import { afterAll, beforeAll, inject } from 'vitest';

export const PAGES = ['index', 'stars', 'solar-system', 'about', 'sources', 'accessibility', 'privacy'];

/** Uses the copy of Chrome already on the computer, so there is no browser to download. */
export function useBrowser() {
  let browser: Browser;
  beforeAll(async () => { browser = await chromium.launch({
      channel: 'chrome',
      args: ['--enable-unsafe-swiftshader'], // lets 3D be drawn in software where there is no graphics card, as on GitHub
    }); });
  afterAll(async () => { await browser?.close(); });
  const baseUrl = inject('baseUrl');

  return async (path: string, options: BrowserContextOptions, check: (page: Page, problems: string[]) => Promise<void>) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    page.on('request', (r) => { if (!r.url().startsWith(baseUrl)) problems.push(`Outside request: ${r.url()}`); });
    try {
      await page.goto(baseUrl + path); // resolves after every script and style has run
      await page.evaluate(() => document.fonts.ready);
      await check(page, problems);
    } finally {
      await context.close();
    }
  };
}

const axeSource = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

/** Every accessibility problem axe-core finds in the page as it stands. */
export async function violations(page: Page): Promise<string[]> {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (o: object) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe;
    const result = await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] });
    return result.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(' | ')}`);
  });
}
