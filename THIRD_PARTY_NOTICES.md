# Third-party notices

The MIT licence in `LICENSE` covers the code in this repository. It does not cover the items below.

## Included in the site

| Item | Source | Licence |
|---|---|---|
| `src/data/origins.json`: share of each element made by each process | Measured from "Origin of the Elements in the Solar System" by Jennifer Johnson, Ohio State University ([archived page](https://web.archive.org/web/20201111203251/http://www.astronomy.ohio-state.edu/~jaj/nucleo/)). Changes: coloured areas converted to percentages. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Adaptations must carry the same licence. |
| Source Serif 4 | Google Inc. | SIL Open Font License 1.1, `public/fonts/OFL-source-serif-4.txt` |
| IBM Plex Sans and IBM Plex Mono | IBM Corp. | SIL Open Font License 1.1, `public/fonts/OFL-ibm-plex.txt` |

## Values used as facts, with citation

| Item | Source | Status |
|---|---|---|
| Elements in a 70 kg body | [NBS Handbook 138](https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook138.pdf), table XIV.B | US government publication, generally not under copyright in the United States |
| Atomic weights | [CIAAW 2024](https://ciaaw.org/abridged-atomic-weights.htm) | © CIAAW |
| Three binding energies | [AME2020](https://www-nds.iaea.org/amdc/ame2020/mass_1.mas20.txt) | Quoted with citation |

No image from NASA, ESA or anyone else is used. The full list of sources is in `src/data/sources.ts` and on the Sources page.

## Development dependencies, not shipped to visitors

These are used to build and test the site. They are installed by `npm install` and are not copied into this repository.

| Tool | Used for | Licence |
|---|---|---|
| axe-core | Accessibility tests | **MPL 2.0** |
| Lightning CSS | Shrinking the CSS; installed as part of Vite | **MPL 2.0** |
| TypeScript, Playwright | Type checking, browser tests | Apache 2.0 |
| Vite, Vitest, pngjs, Node type definitions | Build, tests, reading the chart image | MIT |

MPL 2.0 is not on this project's list of preferred licences (MIT, BSD, Apache 2.0, ISC). It is accepted here because its terms apply to the tools' own files, which we neither change nor distribute.

One exception to "not shipped": Vite adds a small script-loading helper (MIT) to the built pages.
