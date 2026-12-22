# Development log

## 21 December 2026: Stage 4, the periodic table of origins

**Built**
- Periodic table filled by origin, with element stories, process filter and data-table view.
- "Your body, by origin", which combines the body data with the origin data.
- A to-scale timeline, and About, Sources, Accessibility and Privacy pages.
- 55 tests: science, data, colour, and accessibility, keyboard and layout in Chrome.

**Learned**
- Trimming the edges of each square before counting pixels made small shares read too low, by up to 2.7 points, because small shares are drawn in the corners. Measuring the whole square cut the largest difference to 1.3.
- Two careful studies can disagree a lot. The page shows this instead of hiding it.
- Nickel-62, not iron-56, is the most tightly bound nucleus.
- axe-core found that the spoken name of each square did not begin with its visible text, which breaks voice control. Fixed.

**Decisions**
- The brief lists five origins. We show six, because exploding white dwarfs are a separate source and made most of the iron.
- KaTeX is not used yet: this stage has one short formula, which plain text shows well.
- axe-core and Lightning CSS (inside Vite) use the MPL 2.0 licence, which is not on the brief's list. Both are development tools and are not shipped.

**Checks before release**
- 55 tests pass. axe-core reports nothing on any page.
- Lighthouse, run locally on all five pages: 100 for performance, accessibility, best practices and SEO.
- The first deployment failed because Pages was not yet enabled for the repository; the tests themselves passed on GitHub.

**Next**
- Stage 1, the first elements.
