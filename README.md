# From the Big Bang to You

**Live site: https://elinaczak.github.io/big-bang-to-you/**

Where the atoms in a human body were made, and where else those elements ended up. Two parts are finished.

**The periodic table of origins**

- Each of the 118 elements is filled in proportion to the processes that made it: the Big Bang, cosmic ray collisions, dying low-mass stars, exploding massive stars, exploding white dwarfs and merging neutron stars.
- Choosing an element shows its story, how firmly it is known, how much of it is in a 70 kg body, and the source of each claim.
- A second chart combines the two datasets. About 62% of the atoms in a body date from the Big Bang, but only about 10% of its mass.

**The solar system**

- The Sun, eight planets, Ceres and Pluto in 3D, where they really are on any date from 1800 to 2049.
- A switch between true scale, where the planets nearly vanish, and visible scale, which is labelled as not real.
- For each world: what it is made of, its numbers, how it formed, and how firmly each claim is known.
- Every element in a planet links to its origin on the periodic table, and every element there links to the worlds that hold it. About 64% of the solar system's iron came from exploding white dwarfs, and iron makes up about 86% of Earth's core.

It is a static site with no server, tracking, cookies or outside requests.

## Run it

Needs Node 22.12 or later. The browser tests also need Google Chrome.

```
npm install
npm run dev            # work on it
npm test               # type check, build, and run every test
npm run check:links    # open every source link
npm run check:release  # is it ready to publish?
```

## Deployment

Every push to `main` runs `.github/workflows/site.yml`: type check, build, all tests in Chrome, then publication to GitHub Pages. If any test fails, nothing is published.

## The mathematics

**Grams to atoms.** N = (m / M) × N_A, where m is mass, M the atomic weight and N_A the Avogadro constant.

**The body by origin.** For each process, sum over elements (share of the body in that element) × (share of that element from that process). This is a matrix whose rows each add to 1, applied to a vector of body fractions. The code is in `src/science/composition.ts`.

**Where a planet is.** An orbit is an ellipse with the Sun at a focus. The mean anomaly M grows evenly with time; the eccentric anomaly E gives the place on the ellipse. Kepler's equation, M = E − e sin E, has no closed solution for E, so `src/science/orbit.ts` uses Newton's method: E ← E − (E − e sin E − M) / (1 − e cos E). Three rotations, Rz(Ω) Rx(i) Rz(ω), then place the orbit in space. Tests compare every planet with JPL Horizons on six dates from 1801 to 2049; the largest error allowed is a quarter of a degree.

**Drawing across a huge range.** At true scale a planet is up to a million times smaller than the view that holds its orbit, more than a graphics card's 7 digits can manage. The view subtracts the position at its centre in 16-digit arithmetic first, and stores depth as a logarithm. See `src/ui/solar/view3d.ts`.

**Atmospheres by mass.** Fact sheets count molecules. `elementsByMass` weighs the atoms in each to get shares by mass.

**Percentages that add to 100.** Rounding shares separately can give 99 or 101. `src/science/rounding.ts` uses the largest-remainder method.

**Reading a chart as data.** Johnson's chart shows shares as areas and gives no numbers. `scripts/measure-origins.mjs` counts pixels of each colour. The result matches an independent reading by the Wikimedia user Cmglee to within 1.3 percentage points for all 84 elements.

## Accessibility

The target is WCAG 2.2 AA. Every process has a colour, a pattern and a name. The table has full arrow-key control, a data-table view and a description in words. The 3D view can be switched to a flat map, turned with arrow keys or buttons, and read as a description or a table. Nothing moves until Play is pressed, and Play is replaced by step buttons under reduced motion. Equations are MathML. The colours were chosen by numerical search so that every pair stays distinct in simulated protanopia, deuteranopia and tritanopia. Tests run axe-core in Chrome on every page, and check keyboard use and layout down to 320 pixels wide. It has not yet been tested by daily screen reader users.

## Data and licences

| Data | Source | Licence |
|---|---|---|
| Element origins | Jennifer Johnson, Ohio State University | CC BY-SA 4.0, including our adaptation in `src/data/origins.json` |
| Body composition | NBS Handbook 138 (issued 1982) | US government publication |
| Atomic weights | CIAAW 2024 | Facts, cited |
| Orbits and positions | JPL approximate positions; JPL Horizons | Facts, cited |
| Planet sizes, masses, temperatures, atmospheres | NASA planetary fact sheets; JPL | Facts, cited |
| Rocky planet compositions | McDonough and Yoshizaki 2021 | CC BY 4.0 |

No photographs or textures are used. Planet colours are made in code and are illustrative.

Code is under the MIT licence. Fonts are under the SIL Open Font License. See `THIRD_PARTY_NOTICES.md` for details and `src/data/sources.ts` for all sources.

## Limitations

- Origin shares are estimates. For carbon, the chart gives low-mass stars about 76%; a 2020 model by Kobayashi, Karakas and Lugaro gives 49%.
- Where rapid neutron capture happens is an open question. The chart credits merging neutron stars with all of it.
- The body data describe one 70 kg "Reference Man" from 1975 and omit some elements, including selenium.
- How much of each element a star makes is taken from published work, not calculated here.
- Planet compositions are models for rocky planets, and cover only the outer layers of giant planets. Venus is assumed to match Earth.
- Ceres and Pluto use one fixed ellipse each. Both were within 2 degrees of JPL from 1969 to 2049 in tests, but Ceres was 8 degrees off in 1801.
- Planet formation and the origin of life are not modelled.
