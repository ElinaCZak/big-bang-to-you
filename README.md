# From the Big Bang to You

**Live site: https://elinaczak.github.io/big-bang-to-you/**

Where the atoms in a human body were made. This repository holds the first finished part: **the periodic table of origins**.

- Each of the 118 elements is filled in proportion to the processes that made it: the Big Bang, cosmic ray collisions, dying low-mass stars, exploding massive stars, exploding white dwarfs and merging neutron stars.
- Choosing an element shows its story, how firmly it is known, how much of it is in a 70 kg body, and the source of each claim.
- A second chart combines the two datasets. About 62% of the atoms in a body date from the Big Bang, but only about 10% of its mass.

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

**Percentages that add to 100.** Rounding shares separately can give 99 or 101. `src/science/rounding.ts` uses the largest-remainder method.

**Reading a chart as data.** Johnson's chart shows shares as areas and gives no numbers. `scripts/measure-origins.mjs` counts pixels of each colour. The result matches an independent reading by the Wikimedia user Cmglee to within 1.3 percentage points for all 84 elements.

## Accessibility

The target is WCAG 2.2 AA. Every process has a colour, a pattern and a name. The table has full arrow-key control, a data-table view and a description in words. Nothing is animated. The colours were chosen by numerical search so that every pair stays distinct in simulated protanopia, deuteranopia and tritanopia. Tests run axe-core in Chrome on every page, and check keyboard use and layout down to 320 pixels wide. It has not yet been tested by daily screen reader users.

## Data and licences

| Data | Source | Licence |
|---|---|---|
| Element origins | Jennifer Johnson, Ohio State University | CC BY-SA 4.0, including our adaptation in `src/data/origins.json` |
| Body composition | NBS Handbook 138 (issued 1982) | US government publication |
| Atomic weights | CIAAW 2024 | Facts, cited |

Code is under the MIT licence. Fonts are under the SIL Open Font License. See `THIRD_PARTY_NOTICES.md` for details and `src/data/sources.ts` for all sources.

## Limitations

- Origin shares are estimates. For carbon, the chart gives low-mass stars about 76%; a 2020 model by Kobayashi, Karakas and Lugaro gives 49%.
- Where rapid neutron capture happens is an open question. The chart credits merging neutron stars with all of it.
- The body data describe one 70 kg "Reference Man" from 1975 and omit some elements, including selenium.
- How much of each element a star makes is taken from published work, not calculated here.
