/**
 * Every source the site relies on. `check` records what was actually opened and read
 * on 21 December 2026, so a reader can tell a full reading from an abstract.
 */
export interface Source {
  readonly title: string;
  readonly by: string;
  readonly url: string;
  readonly usedFor: string;
  readonly licence: string;
  readonly check: string;
}

const ARXIV = 'arXiv non-exclusive licence: cited, nothing copied.';

export const SOURCES = {
  johnsonChart: {
    title: 'Origin of the Elements in the Solar System (chart, version 3)',
    by: 'Jennifer Johnson, Ohio State University',
    url: 'https://web.archive.org/web/20201111203251/http://www.astronomy.ohio-state.edu/~jaj/nucleo/',
    usedFor: 'The share of each element made by each process, measured from the coloured areas of the chart.',
    licence: 'CC BY-SA 4.0. Our measurements are an adaptation and carry the same licence.',
    check: 'Chart and licence read. The original university page is offline, so this links to the Internet Archive copy.',
  },
  sdssBlog: {
    title: 'Origin of the Elements in the Solar System',
    by: 'Jennifer Johnson, Sloan Digital Sky Survey blog, 2017',
    url: 'https://blog.sdss.org/2017/01/09/origin-of-the-elements-in-the-solar-system/',
    usedFor: 'The author’s own explanation of the chart and its uncertainties; lithium.',
    licence: 'No licence stated: cited, nothing copied.',
    check: 'Read in full.',
  },
  johnson2020: {
    title: 'The origin of the elements: a century of progress',
    by: 'J. A. Johnson, B. D. Fields and T. A. Thompson, Philosophical Transactions of the Royal Society A 378, 20190301 (2020)',
    url: 'https://doi.org/10.1098/rsta.2019.0301',
    usedFor: 'What is well established about element origins, and what is not.',
    licence: 'Publisher’s copyright: cited, nothing copied.',
    check: 'Abstract only, through the Crossref record. The publisher’s site blocks automated visits.',
  },
  kobayashi: {
    title: 'The Origin of Elements from Carbon to Uranium',
    by: 'C. Kobayashi, A. I. Karakas and M. Lugaro, The Astrophysical Journal 900, 179 (2020)',
    url: 'https://arxiv.org/abs/2008.04660',
    usedFor: 'An independent second estimate, from a computer model of the galaxy; the ages used in the timeline.',
    licence: ARXIV,
    check: 'Sections 3.4 to 3.6 and figure 39 read.',
  },
  nasaChart: {
    title: 'Periodic Table of the Elements: Origins of the Elements',
    by: 'NASA Scientific Visualization Studio, 2021',
    url: 'https://science.nasa.gov/svs/periodic-table-of-the-elements-origins-of-the-elements/',
    usedFor: 'Which elements come mainly from radioactive decay and which are human-made.',
    licence: 'NASA media are generally not under copyright in the United States. Cited only; the image is not reproduced.',
    check: 'Page and chart read.',
  },
  pdgBbn: {
    title: 'Big Bang Nucleosynthesis, in the Review of Particle Physics 2024',
    by: 'B. D. Fields, P. Molaro and S. Sarkar, Particle Data Group',
    url: 'https://pdg.lbl.gov/2024/reviews/rpp2024-rev-bbang-nucleosynthesis.pdf',
    usedFor: 'What the Big Bang made, when, and why it stopped; the lithium problem.',
    licence: 'Cited, nothing copied.',
    check: 'Theory section and lithium passages read.',
  },
  prantzos: {
    title: 'Production and evolution of Li, Be and B isotopes in the Galaxy',
    by: 'N. Prantzos, Astronomy and Astrophysics (2012)',
    url: 'https://arxiv.org/abs/1203.5662',
    usedFor: 'Lithium, beryllium and boron.',
    licence: ARXIV,
    check: 'Abstract read.',
  },
  karakas: {
    title: 'The Dawes Review 2: Nucleosynthesis and stellar yields of low and intermediate-mass single stars',
    by: 'A. I. Karakas and J. C. Lattanzio (2014)',
    url: 'https://arxiv.org/abs/1405.0062',
    usedFor: 'What low-mass stars make and how it leaves them.',
    licence: ARXIV,
    check: 'Abstract read.',
  },
  nasaSn: {
    title: 'Supernovae, Imagine the Universe!',
    by: 'NASA Goddard Space Flight Center',
    url: 'https://imagine.gsfc.nasa.gov/science/objects/supernovae1.html',
    usedFor: 'The two kinds of supernova and why an iron core collapses.',
    licence: 'Cited, nothing copied.',
    check: 'Read in full.',
  },
  nasaBlood: {
    title: 'The Dispersion of Elements, Imagine the Universe!',
    by: 'NASA Goddard Space Flight Center',
    url: 'https://imagine.gsfc.nasa.gov/educators/lessons/xray_spectra/background-elements.html',
    usedFor: 'Iron in haemoglobin.',
    licence: 'Cited, nothing copied.',
    check: 'Read. Its claim that supernovae make all elements heavier than iron is out of date and is not used here.',
  },
  fewell: {
    title: 'The atomic nuclide with the highest mean binding energy',
    by: 'M. P. Fewell, American Journal of Physics 63, 653 (1995)',
    url: 'https://doi.org/10.1119/1.17828',
    usedFor: 'Nickel-62, not iron-56, is the most tightly bound nucleus.',
    licence: 'Publisher’s copyright: cited, nothing copied.',
    check: 'Abstract only, through the Crossref record.',
  },
  ame2020: {
    title: 'Atomic Mass Evaluation 2020, mass table',
    by: 'Atomic Mass Data Center, hosted by the IAEA',
    url: 'https://www-nds.iaea.org/amdc/ame2020/mass_1.mas20.txt',
    usedFor: 'Binding energies per nucleon.',
    licence: 'Three individual values quoted as facts, with citation.',
    check: 'Values read from the table.',
  },
  kasen: {
    title: 'Origin of the heavy elements in binary neutron-star mergers from a gravitational-wave event',
    by: 'D. Kasen and others, Nature (2017)',
    url: 'https://arxiv.org/abs/1710.05463',
    usedFor: 'The 2017 neutron star merger and the heavy elements it made.',
    licence: ARXIV,
    check: 'Abstract read.',
  },
  siegel: {
    title: 'Collapsars as a major source of r-process elements',
    by: 'D. M. Siegel, J. Barnes and B. D. Metzger, Nature (2019)',
    url: 'https://arxiv.org/abs/1810.00098',
    usedFor: 'The case that rare supernovae, not mergers, make most r-process elements.',
    licence: ARXIV,
    check: 'Abstract read.',
  },
  nbs138: {
    title: 'Medical Physics Data Book, NBS Handbook 138, table XIV.B, page 17',
    by: 'T. N. Padikal and S. P. Fivozinsky, US National Bureau of Standards (issued March 1982)',
    url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook138.pdf',
    usedFor: 'Grams of each element in a 70 kg adult.',
    licence: 'US government publication, generally not under copyright in the United States. Values used as facts, with citation.',
    check: 'Table read from the page image, and compared with the reprint in the CRC Handbook: identical.',
  },
  ciaaw: {
    title: 'Abridged Standard Atomic Weights 2024',
    by: 'IUPAC Commission on Isotopic Abundances and Atomic Weights',
    url: 'https://ciaaw.org/abridged-atomic-weights.htm',
    usedFor: 'Element names and atomic weights, used to turn grams into atoms.',
    licence: '© CIAAW. Values used as facts, with citation.',
    check: 'Table read.',
  },
  avogadro: {
    title: 'Avogadro constant',
    by: 'US National Institute of Standards and Technology',
    url: 'https://physics.nist.gov/cgi-bin/cuu/Value?na',
    usedFor: 'The number of atoms in a mole.',
    licence: 'One value quoted as a fact.',
    check: 'Value read.',
  },
} satisfies Record<string, Source>;

export type SourceKey = keyof typeof SOURCES;
export const source = (key: string): Source => {
  const s = (SOURCES as Record<string, Source>)[key];
  if (!s) throw new Error(`Unknown source: ${key}`);
  return s;
};
