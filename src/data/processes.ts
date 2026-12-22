/**
 * The ways an element can come to exist, with the colour and pattern used for each.
 *
 * The six colours were chosen by a numerical search, not by eye: every pair stays
 * distinguishable in simulated protanopia, deuteranopia and tritanopia (see
 * tests/unit/palette.test.ts). Colour is still never the only cue: each process also has
 * its own pattern and is always named in text.
 */
export const PROCESS_KEYS = ['bigBang', 'cosmicRay', 'lowMassStar', 'massiveStar', 'whiteDwarf', 'neutronStar'] as const;
export type ProcessKey = (typeof PROCESS_KEYS)[number];

/** Elements with no long-lived isotope get one of these labels instead of percentages. */
export type SpecialOrigin = 'decay' | 'humanMade';

export interface ProcessInfo {
  readonly label: string;
  /** Used inside a sentence. */
  readonly phrase: string;
  readonly fill: string;
  /** Pattern line colour. Lettering must stay readable on this too. */
  readonly mark: string;
  readonly pattern: string;
  readonly summary: string;
  readonly status: 'settled' | 'debated';
  readonly sources: readonly string[];
}

export const PROCESSES: Record<ProcessKey, ProcessInfo> = {
  bigBang: {
    label: 'Big Bang',
    phrase: 'the Big Bang',
    fill: '#4698fb',
    mark: '#83bbff',
    pattern: 'dots',
    summary:
      'Within about the first three minutes the universe was hot and dense enough to fuse protons and neutrons into helium and a trace of lithium. The protons left over are hydrogen nuclei. There are no stable nuclei with 5 or 8 particles, so the chain had no next step, and the universe was already thinning out.',
    status: 'settled',
    sources: ['pdgBbn'],
  },
  cosmicRay: {
    label: 'Cosmic ray collisions',
    phrase: 'cosmic ray collisions',
    fill: '#c970b8',
    mark: '#e3a2d7',
    pattern: 'cross-hatch',
    summary:
      'Cosmic rays are fast-moving atomic nuclei crossing space. When one hits a heavier nucleus in the gas between the stars, it can break it into smaller pieces. This is the main source of beryllium and boron.',
    status: 'settled',
    sources: ['prantzos', 'sdssBlog'],
  },
  lowMassStar: {
    label: 'Dying low-mass stars',
    phrase: 'dying low-mass stars',
    fill: '#e8d53a',
    mark: '#c2ae14',
    pattern: 'horizontal lines',
    summary:
      'Late in life, stars up to roughly ten times the mass of the Sun mix newly made carbon and nitrogen up to their surfaces. They also build heavy elements slowly, one captured neutron at a time (the s-process). Their winds then carry this material into space, without an explosion.',
    status: 'settled',
    sources: ['karakas'],
  },
  massiveStar: {
    label: 'Exploding massive stars',
    phrase: 'exploding massive stars',
    fill: '#fd6903',
    mark: '#ff9d5c',
    pattern: 'rising diagonals',
    summary:
      'A star of about eight or more solar masses fuses heavier and heavier elements until its core is essentially iron. Fusing iron gives no net energy, so the core collapses and the star explodes as a supernova, scattering what it made.',
    status: 'settled',
    sources: ['nasaSn', 'fewell'],
  },
  whiteDwarf: {
    label: 'Exploding white dwarfs',
    phrase: 'exploding white dwarfs',
    fill: '#eaf4fa',
    mark: '#b3c6d1',
    pattern: 'falling diagonals',
    summary:
      'A white dwarf is the dense core left by a low-mass star. If it gains enough matter from a companion star, its carbon and oxygen can fuse all at once and blow it apart (a Type Ia supernova). These explosions make much of the iron and its neighbours. Exactly what triggers them is still disputed.',
    status: 'settled',
    sources: ['nasaSn', 'johnson2020'],
  },
  neutronStar: {
    label: 'Merging neutron stars',
    phrase: 'merging neutron stars',
    fill: '#1ad4b1',
    mark: '#0fa88c',
    pattern: 'vertical lines',
    summary:
      'When two neutron stars collide, nuclei in the debris capture neutrons very rapidly (the r-process), building elements such as gold and platinum. A merger seen in 2017 showed this happening. Whether mergers make most of these elements, or whether rare supernovae do, is an open question.',
    status: 'debated',
    sources: ['kasen', 'siegel', 'kobayashi', 'johnson2020'],
  },
};

export const SPECIAL_ORIGINS: Record<SpecialOrigin, { label: string; summary: string; sources: readonly string[] }> = {
  decay: {
    label: 'Radioactive decay',
    summary:
      'This element has no isotope that has lasted since the solar system formed. NASA’s chart lists radioactive decay as its main source on Earth.',
    sources: ['nasaChart'],
  },
  humanMade: {
    label: 'Made by people',
    summary: 'NASA’s chart lists this element as human-made.',
    sources: ['nasaChart'],
  },
};
