import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright-core';
import { afterAll, beforeAll, inject } from 'vitest';

export const PAGES = ['index', 'about', 'sources', 'accessibility', 'privacy'];

/** Uses the copy of Chrome already on the computer, so there is no browser to download. */
export function useBrowser() {
  let browser: Browser;
  beforeAll(async () => { browser = await chromium.launch({ channel: 'chrome' }); });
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
