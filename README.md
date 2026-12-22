# From the Big Bang to You

**Live site: https://elinaczak.github.io/big-bang-to-you/**

Where the atoms in a human body were made, and where else those elements ended up. Three parts are finished.

**[The periodic table of origins](https://elinaczak.github.io/big-bang-to-you/)**

- Each of the 118 elements is filled in proportion to the processes that made it: the Big Bang, cosmic ray collisions, dying low-mass stars, exploding massive stars, exploding white dwarfs and merging neutron stars.
- Choosing an element shows its story, how firmly it is known, how much of it is in a 70 kg body, and the source of each claim.
- A second chart combines the two datasets. About 62% of the atoms in a body date from the Big Bang, but only about 10% of its mass.

**[Stars as furnaces](https://elinaczak.github.io/big-bang-to-you/stars.html)**

- Choose the masses of two stars, from 0.1 to 100 solar masses, and compare how long they live, how bright they are, what they make and how they end. If the Sun's hydrogen lasted one year, that of a star of 20 solar masses would be gone in about 8 hours.
- The fusion steps in plain language, then the energy of eight reactions worked out step by step with E = mc².
- Why fusion stops paying at iron, from binding energies calculated from atomic masses.
- A labelled cross-section of a massive star just before its core collapses.
- Every element a star makes links to its origin on the periodic table.

**[The solar system](https://elinaczak.github.io/big-bang-to-you/solar-system.html)**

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

**Energy from fusion.** E = mc², where m is the mass of the ingredients minus the mass of the product. `src/science/fusion.ts` does this with measured atomic masses. Four hydrogen atoms lose 0.71% of their mass on becoming helium, which is 26.73 MeV.

**Why iron.** Binding energy per nucleon = (mass of the separate parts − mass of the atom) × c² / number of particles. It peaks at nickel-62 (8.795 MeV), with iron-56 just behind (8.790). Of the energy between hydrogen and iron, 80% comes from the first step, to helium.

**A star from its mass.** Brightness L = 10^b × M^a, and lifetime t = 10^d × M^c. These are power laws in pieces, so they are straight lines on logarithmic axes. `src/science/stellar.ts` uses published fits: Eker and others 2018 for brightness, Ekström and others 2012 for lifetime. The quick estimate t ∝ M / L gives a third of the modelled lifetime at 20 solar masses.

**Where a planet is.** An orbit is an ellipse with the Sun at a focus. The mean anomaly M grows evenly with time; the eccentric anomaly E gives the place on the ellipse. Kepler's equation, M = E − e sin E, has no closed solution for E, so `src/science/orbit.ts` uses Newton's method: E ← E − (E − e sin E − M) / (1 − e cos E). Three rotations, Rz(Ω) Rx(i) Rz(ω), then place the orbit in space. The next section shows how well this works.

**Drawing across a huge range.** At true scale a planet is up to a million times smaller than the view that holds its orbit, more than a graphics card's 7 digits can manage. The view subtracts the position at its centre in 16-digit arithmetic first, and stores depth as a logarithm. See `src/ui/solar/view3d.ts`.

**Atmospheres by mass.** Fact sheets count molecules. `elementsByMass` weighs the atoms in each to get shares by mass.

**Percentages that add to 100.** Rounding shares separately can give 99 or 101. `src/science/rounding.ts` uses the largest-remainder method.

**Reading a chart as data.** Johnson's chart shows shares as areas and gives no numbers. `scripts/measure-origins.mjs` counts pixels of each colour. The result matches an independent reading by the Wikimedia user Cmglee to within 1.3 percentage points for all 84 elements.

## Checking the orbits

These checks run on every push, in `tests/unit/orbit.test.ts`.

**The Kepler solver**
- For ten ellipses, from a circle (e = 0) to e = 0.999, and 629 values of M around each, the answer put back into M = E − e sin E matches to within 10⁻¹⁰ radians.
- For the orbits shown on the site it needs at most 5 steps, counting the last one, which only confirms the answer.
- A circle gives E = M, and values of e that do not describe an ellipse are refused.

**Positions compared with NASA JPL**

[JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) is the Jet Propulsion Laboratory's precise system for positions in the solar system. The tests compare our Sun-centred positions with its answers on six dates: 2 January 1801, 1 January 1900, 21 July 1969, 1 January 2000, 22 December 2026 and 1 January 2049. The Horizons values are saved in `tests/fixtures/horizons.json`, so the tests need no network.

| World | Largest error in direction | Largest error in distance | Test limit for direction |
|---|---|---|---|
| Mercury | 0.004° | 0.003% | 0.01° |
| Venus | 0.007° | 0.004% | 0.01° |
| Earth (Earth–Moon balance point) | 0.003° | 0.002% | 0.01° |
| Mars | 0.011° | 0.011% | 0.03° |
| Jupiter | 0.11° | 0.05% | 0.15° |
| Saturn | 0.16° | 0.13% | 0.25° |
| Uranus | 0.02° | 0.06% | 0.05° |
| Neptune | 0.015° | 0.02% | 0.02° |
| Ceres | 8.0° in 1801; 1.4° from 1969 on | 1.7% | 9°; 2° from 1969 on |
| Pluto | 1.5° in 1801; 0.2° from 1969 on | 0.6% | 9°; 2° from 1969 on |

The planets use [JPL's approximate elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html), which are valid from 1800 to 2050. Ceres and Pluto use one fixed ellipse taken from Horizons for 22 December 2026, so they match on that date by construction and drift away from it.

**Orbital periods.** The planets' periods, worked out from their orbital elements, match JPL's published periods to within 0.01%. Ceres is within 0.2% and Pluto within 0.5%. Kepler's third law, P² = a³, gives every period to within 0.5%.

## Checking the stars

These checks run on every push, in `tests/unit/fusion.test.ts` and `tests/unit/stellar.test.ts`.

| What | Compared with | Agreement |
|---|---|---|
| Energy of seven fusion reactions | Ray 2004 | within 0.01 MeV |
| Binding energy of eight nuclei | Atomic Mass Evaluation 2020 | to 4 decimal places |
| One atomic mass unit as energy | the published 931.494 MeV | to 5 decimal places |
| Brightness, up to 31 solar masses measured from real stars | 23 computer models from 0.8 to 85 solar masses | within 0.15 in log₁₀ (about 40%) up to 25 solar masses, and 0.17 (just under 50%) above |
| Lifetime | the same 23 models, which it was fitted to | within 9% |
| Borders between endings, and which fuels burn | the cited papers | exact |

The tests also check that life stages and burning stages total exactly 100%, and that the CNO cycle releases the same energy as the proton-proton chain.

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
| Atomic masses | Atomic Mass Evaluation 2020 | Facts, cited |
| Brightness and lifetime of stars | Eker and others 2018; Ekström and others 2012 | Facts, cited |
| Burning stages, and how stars end | Woosley and Janka 2005; Heger and others 2003; Karakas and Lattanzio 2014 | Facts, cited |
| Rocky planet compositions | McDonough and Yoshizaki 2021 | CC BY 4.0 |

No photographs or textures are used. Planet colours are made in code and are illustrative.

Code is under the MIT licence. Fonts are under the SIL Open Font License. See `THIRD_PARTY_NOTICES.md` for details and `src/data/sources.ts` for all sources.

## Limitations

- Origin shares are estimates. For carbon, the chart gives low-mass stars about 76%; a 2020 model by Kobayashi, Karakas and Lugaro gives 49%.
- Where rapid neutron capture happens is an open question. The chart credits merging neutron stars with all of it.
- The body data describe one 70 kg "Reference Man" from 1975 and omit some elements, including selenium.
- How much of each element a star makes is taken from published work, not calculated here.
- Stars are described by formulas fitted to measurements and models, not by a model of our own. Only mass can be changed: spin, companions and composition are ignored.
- Lifetimes below 0.8 solar masses join a model to one rough published figure, and are the least certain.
- Which massive stars become black holes is debated. The borders at 9, 25 and 40 solar masses are sharper than reality.
- Planet compositions are models for rocky planets, and cover only the outer layers of giant planets. Venus is assumed to match Earth.
- Ceres and Pluto use one fixed ellipse each. Both were within 2 degrees of JPL from 1969 to 2049 in tests, but Ceres was 8 degrees off in 1801.
- Planet formation and the origin of life are not modelled.
