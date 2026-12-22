# Development log

## 22 December 2026: Stage 2 released

- Stages 2, 4 and 5 are live together.
- All checks were repeated before release: 168 tests, axe-core on all seven pages, and Lighthouse on all seven. Accessibility, best practices and SEO are 100 everywhere.
- Lighthouse performance varies between runs: 93 to 98 on the stars page, 94 to 98 on the solar system page, and 100 on the other five.
- The archived copy of Johnson's chart still refuses the automated link check (HTTP 429). The other 68 links opened.

**Next**
- Stage 1, the first elements. After that: Stage 3, the scattering; the rest of Stage 5; and Stage 6, are we alone.

## 22 December 2026: Stage 2, stars as furnaces

**Built**
- A page that compares two stars of any mass from 0.1 to 100 solar masses: lifetime, brightness, fuels, ending and the elements they make.
- Fusion in plain language, a worked E = mc² calculation for eight reactions, the binding energy curve, and a cross-section of a massive star.
- Links both ways between stars and the periodic table.

**Learned**
- A star of 20 solar masses runs out of hydrogen about a thousand times sooner than the Sun, because brightness rises much faster than mass.
- Of all the energy between hydrogen and iron, 80% comes from the first step. That is one reason why the later stages are so short. The other is that neutrinos carry most of the energy away.
- The textbook estimate, mass divided by brightness, is about three times too short at 20 solar masses. Heavy stars have stirred centres and can use more of their hydrogen.
- There is no single mass above which stars become black holes. In recent models, stars that explode and stars that fail are mixed together.
- The iron core becomes the neutron star. Most of the iron a supernova throws out is made by the explosion, as nickel-56.

**Decisions**
- Built before Stage 1 at the owner's request. Nothing here depends on Stage 1.
- The layers are a flat cross-section, not 3D: a solid ball would hide them.
- Above 31 solar masses the brightness formula continues with the slope of the computer models. Extending it unchanged would make a star of 100 solar masses about four times too bright.
- D3 (ISC licence) provides the scales and lines of the charts. They are drawn as our own SVG.

**Checks**
- 168 tests pass. axe-core reports nothing on the new page, including with a very light star and with an error showing, at desktop and phone widths.
- Lighthouse, run locally on all seven pages: 100 for accessibility, best practices and SEO everywhere. Performance was 98 on the stars and solar system pages in the best run and 100 on the others.
- Every source link opened except the archived copy of Johnson's chart, which again refused the automated check (HTTP 429).

## 21 December 2026: Stage 5 released

- The README now documents the Kepler solver tests and the comparison with JPL Horizons, with the measured error for each world. The largest error for a planet is Saturn's, 0.16 degrees.
- All checks were repeated before release: 112 tests, axe-core on every page, and Lighthouse on all six pages, with the same results as below.
- The solar system is released as Stage 5. The parts of the brief's Stage 5 that it leaves out are listed in the next entry.

## 21 December 2026: Stage 5 begins, the solar system

**Built**
- A 3D solar system with real positions for any date from 1800 to 2049, a true and a visible scale, and a flat 2D map with the same information.
- A panel for each world: numbers, composition, where that mix was made, and history with sources.
- Links both ways between planets and the periodic table.
- An explanation of Kepler's equation with a worked example that follows the chosen world and date.

**Learned**
- Kepler's equation cannot be rearranged for E, but Newton's method solves it in at most 5 steps for every orbit here.
- An overlap test caught Venus and Earth touching at visible scale. Planets are now drawn smaller.
- Long straight pieces of an orbit vanished in close-ups, because one end was behind the camera. Packing the points closely around the planet fixed it.
- From close by, the visible edge of a ball is wider than radius / distance. The labels now use radius / √(distance² − radius²).
- Heavier elements are about 1.9% of the Sun's surface by mass. My first note said 1.4%, and a test now checks it.

**Decisions**
- Built out of order at the owner's request: the brief puts Stage 1 next.
- Dwarf planets are included with a fixed orbit, and the page states their error.
- Ceres and Pluto get no percentages, because no reliable ones were found.
- KaTeX runs only while building and produces MathML, so no KaTeX fonts or inline styles are needed.

**Checks**
- 112 tests pass. axe-core reports nothing on any page, in either view, at desktop and phone widths.
- Lighthouse, run locally on all six pages: 100 for accessibility, best practices and SEO everywhere. Performance is 97 on the solar system page and 100 on the others. It was 69 at first: 3D now starts only when the view is on screen, and pages no longer jump as they load.
- Playing runs at 60 frames a second on the development computer.
- The archived copy of Johnson's chart refused the automated link check (HTTP 429, too many requests). Every other link opened.

**Not done from the brief's Stage 5**
- How dust gathers into worlds, habitable zones, the chemistry relevant to life, and the origin of life as an open question.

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
- Finish Stage 5 (dust to planets, habitable zones, life as an open question), or Stage 1, the first elements.
