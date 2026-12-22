import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const PAGES = { index: 'The table', about: 'About and limitations', sources: 'Sources', accessibility: 'Accessibility', privacy: 'Privacy' };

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
        return html
          .replace('<!--head-->', `<meta charset="utf-8">${csp}<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="./icon.svg" type="image/svg+xml">`)
          .replace('<!--header-->', `<a class="skip" href="#main">Skip to content</a><header class="site-head"><p class="site-name"><a href="./index.html">From the Big Bang to You</a></p><nav aria-label="Site"><ul>${nav}</ul></nav></header>`)
          .replace('<!--footer-->', `<footer class="site-foot"><p>Made by Elina, an Honours Mathematics student at the University of Waterloo. Code: MIT licence. Element origin data: adapted from Jennifer Johnson, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p></footer>`);
      },
    },
  };
}

export default defineConfig({
  base: './', // relative links, so the site works under any GitHub Pages path
  plugins: [shell()],
  build: {
    rollupOptions: { input: Object.keys(PAGES).map((p) => resolve(import.meta.dirname, `${p}.html`)) },
  },
});
