import { resolve } from 'node:path';
import katex from 'katex';
import { defineConfig, type Plugin } from 'vite';

const PAGES = { index: 'Periodic table', stars: 'Stars', 'solar-system': 'Solar system', about: 'About and limitations', sources: 'Sources', accessibility: 'Accessibility', privacy: 'Privacy' };

/** Puts the same head, header and footer on every page, at build time. */
function shell(): Plugin {
  return {
    name: 'site-shell',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const current = ctx.path.replace(/^\//, '').replace(/\.html$/, '') || 'index';
        const nav = Object.entries(PAGES)
          .map(([file, label]) => `<li><a href="./${file}.html"${file === current ? ' aria-current="page"' : ''}>${label}</a></li>`)
          .join('');
        // Tells the browser to refuse anything from another server. Left out in development,
        // where Vite itself needs inline styles.
        const csp = ctx.server ? '' : `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">`;
        // Fetch the fonts used at the top of every page early, so that text does not reflow.
        const fonts = ['source-serif-4-latin-600-normal', 'source-serif-4-latin-400-normal', 'ibm-plex-sans-latin-400-normal']
          .map((f) => `<link rel="preload" href="./fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('');
        return html
          .replace('<!--head-->', `<meta charset="utf-8">${csp}<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="./icon.svg" type="image/svg+xml">${fonts}`)
          .replace('<!--header-->', `<a class="skip" href="#main">Skip to content</a><header class="site-head"><p class="site-name"><a href="./index.html">From the Big Bang to You</a></p><nav aria-label="Site"><ul>${nav}</ul></nav></header>`)
          .replace('<!--footer-->', `<footer class="site-foot"><p>Made by Elina, an Honours Mathematics student at the University of Waterloo. Code: MIT licence. Element origin data: adapted from Jennifer Johnson, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p></footer>`);
      },
    },
  };
}

/**
 * Turns \( ... \) and $$ ... $$ in the pages into MathML at build time. Browsers draw MathML
 * themselves and screen readers can read it, so visitors download no maths library or fonts.
 */
function maths(): Plugin {
  const render = (tex: string, displayMode: boolean) => katex.renderToString(tex, { output: 'mathml', displayMode, throwOnError: true });
  return {
    name: 'maths',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html
        .replace(/\$\$(.+?)\$\$/g, (_, tex: string) => `<div class="equation">${render(tex, true)}</div>`)
        .replace(/\\\((.+?)\\\)/g, (_, tex: string) => render(tex, false)),
    },
  };
}

/**
 * Asks the browser to run each page's own small script before showing the page. The script fills
 * in lists and tables, so without this the page would appear half empty and then jump.
 */
function noJump(): Plugin {
  return {
    name: 'no-jump',
    transformIndexHtml: { order: 'post', handler: (html) => html.replace('<script type="module"', '<script type="module" blocking="render"') },
  };
}

export default defineConfig({
  base: './', // relative links, so the site works under any GitHub Pages path
  plugins: [shell(), maths(), noJump()],
  build: {
    chunkSizeWarningLimit: 600, // Three.js, loaded only by the solar system page and only for the 3D view
    rollupOptions: { input: Object.keys(PAGES).map((p) => resolve(import.meta.dirname, `${p}.html`)) },
  },
});
