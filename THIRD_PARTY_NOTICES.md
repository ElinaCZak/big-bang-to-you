# Third-party notices

The MIT licence in `LICENSE` covers the code in this repository. It does not cover the items below.

## Included in the site

| Item | Source | Licence |
|---|---|---|
| `src/data/origins.json`: share of each element made by each process | Measured from "Origin of the Elements in the Solar System" by Jennifer Johnson, Ohio State University ([archived page](https://web.archive.org/web/20201111203251/http://www.astronomy.ohio-state.edu/~jaj/nucleo/)). Changes: coloured areas converted to percentages. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Adaptations must carry the same licence. |
| Source Serif 4 | Google Inc. | SIL Open Font License 1.1, `public/fonts/OFL-source-serif-4.txt` |
| IBM Plex Sans and IBM Plex Mono | IBM Corp. | SIL Open Font License 1.1, `public/fonts/OFL-ibm-plex.txt` |
| three.js, which draws the 3D view | three.js authors | MIT, `public/licences/three.txt` |
| Composition of Mercury, Venus, Earth and Mars, in `src/data/planets.ts` | W. F. McDonough and T. Yoshizaki, "Terrestrial planet compositions controlled by accretion disk magnetic field", Progress in Earth and Planetary Science 8, 39 (2021), [doi.org/10.1186/s40645-021-00429-4](https://doi.org/10.1186/s40645-021-00429-4). Changes: main elements selected from tables 1 and 2, the rest grouped as "other elements". | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

## Values used as facts, with citation

| Item | Source | Status |
|---|---|---|
| Elements in a 70 kg body | [NBS Handbook 138](https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook138.pdf), table XIV.B | US government publication, generally not under copyright in the United States |
| Atomic weights | [CIAAW 2024](https://ciaaw.org/abridged-atomic-weights.htm) | © CIAAW |
| Planet masses, sizes, temperatures, tilts and atmospheres | [NASA planetary fact sheets](https://nssdc.gsfc.nasa.gov/planetary/planetfact.html) and [JPL](https://ssd.jpl.nasa.gov/planets/phys_par.html) | US government and JPL data, quoted with citation |
| Orbital elements, and test positions in `tests/fixtures/horizons.json` | [JPL approximate positions](https://ssd.jpl.nasa.gov/planets/approx_pos.html) and [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) | JPL data, quoted with citation |
| Three binding energies | [AME2020](https://www-nds.iaea.org/amdc/ame2020/mass_1.mas20.txt) | Quoted with citation |

No photograph, texture or image from NASA, ESA or anyone else is used. The colours, stripes and rings of the planets are generated in code. The full list of sources is in `src/data/sources.ts` and on the Sources page.

## Development dependencies, not shipped to visitors

These are used to build and test the site. They are installed by `npm install` and are not copied into this repository.

| Tool | Used for | Licence |
|---|---|---|
| axe-core | Accessibility tests | **MPL 2.0** |
| Lightning CSS | Shrinking the CSS; installed as part of Vite | **MPL 2.0** |
| TypeScript, Playwright | Type checking, browser tests | Apache 2.0 |
| Vite, Vitest, pngjs, type definitions for Node and three.js | Build, tests, reading the chart image | MIT |
| KaTeX | Turns equations into MathML while building; no KaTeX code or font reaches visitors | MIT |

MPL 2.0 is not on this project's list of preferred licences (MIT, BSD, Apache 2.0, ISC). It is accepted here because its terms apply to the tools' own files, which we neither change nor distribute.

One exception to "not shipped": Vite adds a small script-loading helper (MIT) to the built pages.
