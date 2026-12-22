import { expect, it } from 'vitest';
import { useBrowser } from './helpers';

const open = useBrowser();

it('clicking an element shows its story and makes a shareable address', async () => {
  await open('index.html', {}, async (page) => {
    await page.getByRole('button', { name: / Au Gold/ }).click();
    const panel = page.locator('#detail');
    expect(await panel.getByRole('heading', { level: 2 }).textContent()).toBe('Gold');
    const text = await page.locator('.explorer').textContent();
    expect(text).toContain('94%');
    expect(text).toContain('less than 10 mg');
    expect(text).toContain('Debated');
    expect(new URL(page.url()).hash).toBe('#Au');
    expect(await page.locator('#announcer').textContent()).toContain('Gold selected');
  });
});

it('the table works by keyboard alone, with a visible focus outline', async () => {
  await open('index.html#H', {}, async (page) => {
    await page.getByRole('button', { name: 'Made by people', exact: true }).focus();
    await page.keyboard.press('Tab'); // one Tab enters the table
    const focused = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset['z']);
    expect(await focused()).toBe('1');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toBe('4');
    expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).toBe('solid');
    await page.keyboard.press('Enter');
    expect(await page.locator('#detail-title').textContent()).toBe('Beryllium');
    await page.keyboard.press('Tab'); // the next Tab leaves it for the story
    expect(await page.evaluate(() => document.activeElement!.closest('#detail') !== null)).toBe(true);
  });
});

it('a process filter mutes the other elements and can be cleared', async () => {
  await open('index.html', {}, async (page) => {
    const button = page.getByRole('button', { name: 'Cosmic ray collisions', exact: true });
    await button.click();
    expect(await page.locator('.cell:not(.is-muted)').count()).toBe(3); // Li, Be, B
    expect(await page.locator('#filter-status').textContent()).toContain('3 elements');
    expect(await button.getAttribute('aria-pressed')).toBe('true');
    await button.click();
    expect(await page.locator('.is-muted').count()).toBe(0);
  });
});

it('the data table holds all 118 elements', async () => {
  await open('index.html', {}, async (page) => {
    await page.getByRole('button', { name: 'Show as data table' }).click();
    expect(await page.locator('#list-view tbody tr').count()).toBe(118);
    expect(await page.locator('#chart-view').isVisible()).toBe(false);
    await page.getByRole('button', { name: 'Show as periodic table' }).click();
    expect(await page.locator('#chart-view').isVisible()).toBe(true);
  });
});

it('says how the percentages were recovered, in both views', async () => {
  await open('index.html', {}, async (page) => {
    const note = page.locator('#data-note');
    for (const words of ['approximate', 'measuring those areas', '1.3 percentage points']) expect(await note.textContent()).toContain(words);
    expect(await note.isVisible()).toBe(true);
    await page.getByRole('button', { name: 'Show as data table' }).click();
    expect(await note.isVisible()).toBe(true);
  });
});

it('the accessibility statement gives a contact address', async () => {
  await open('accessibility.html', {}, async (page) => {
    expect(await page.locator('#contact a').getAttribute('href')).toMatch(/^mailto:.+@.+/);
  });
});

it('nothing is animated', async () => {
  await open('index.html', {}, async (page) => {
    await page.getByRole('button', { name: / C Carbon/ }).click();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});
