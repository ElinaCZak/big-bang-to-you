import type { SourceKey } from './sources';

export type Status = 'settled' | 'debated' | 'simplified';

export const STATUS_LABEL: Record<Status, string> = {
  settled: 'Well established',
  debated: 'Debated',
  simplified: 'Simplified here',
};

export interface Note {
  readonly status: Status;
  readonly text: string;
  readonly sources: readonly SourceKey[];
}

/**
 * Element-specific notes. Elements not listed still get a story, assembled from the
 * processes that made them (see ui/detail.ts). Nothing is written here without a source.
 */
export const NOTES: Readonly<Record<string, readonly Note[]>> = {
  H: [{
    status: 'settled',
    text: 'A hydrogen nucleus is a single proton, so nothing had to fuse to make it. The hydrogen in your body dates from the first minutes of the universe. Stars use hydrogen up; they do not add to it.',
    sources: ['pdgBbn', 'johnsonChart'],
  }],
  He: [{
    status: 'settled',
    text: 'When fusion began there was about one neutron for every seven protons. Nearly all the neutrons ended up in helium, two to a nucleus, which fixes helium at about a quarter of ordinary matter by mass: 2(1/7) / (1 + 1/7) = 0.25. Stars have added a little since.',
    sources: ['pdgBbn'],
  }],
  Li: [
    {
      status: 'debated',
      text: 'Big Bang theory predicts more lithium than old stars appear to contain. This is called the lithium problem, and it is unsolved.',
      sources: ['pdgBbn'],
    },
    {
      status: 'debated',
      text: 'One study finds that at least half of the solar system’s lithium must come from low-mass stars, but that current models of those stars do not make enough of it.',
      sources: ['prantzos'],
    },
  ],
  Be: [{
    status: 'settled',
    text: 'Beryllium is made when cosmic rays break up heavier nuclei in the gas between the stars.',
    sources: ['prantzos', 'johnsonChart'],
  }],
  B: [{
    status: 'debated',
    text: 'The chart gives cosmic rays all the credit. A detailed model suggests some boron-11, the heavier isotope, is made by neutrinos during the explosions of massive stars.',
    sources: ['prantzos'],
  }],
  C: [{
    status: 'debated',
    text: 'Stars of both kinds make carbon, and the split is uncertain. Johnson’s chart gives low-mass stars about three quarters; Kobayashi’s model gives them 49%.',
    sources: ['johnsonChart', 'kobayashi'],
  }],
  N: [{
    status: 'settled',
    text: 'Two independent estimates agree closely here: low-mass stars made about three quarters of the nitrogen (74% in Kobayashi’s model).',
    sources: ['johnsonChart', 'kobayashi'],
  }],
  O: [{
    status: 'settled',
    text: 'Oxygen is the largest part of a human body by mass. Massive stars make it, and scatter it when they explode.',
    sources: ['nbs138', 'kobayashi'],
  }],
  F: [{
    status: 'debated',
    text: 'The sources disagree. Johnson’s chart credits massive stars with all of it; Kobayashi’s model credits low-mass stars with 51%.',
    sources: ['johnsonChart', 'kobayashi'],
  }],
  Si: [{ status: 'settled', text: 'Kobayashi’s model gives exploding white dwarfs 22%, a little less than Johnson’s chart.', sources: ['kobayashi'] }],
  S: [{ status: 'debated', text: 'Kobayashi’s model gives exploding white dwarfs 29%, clearly less than Johnson’s chart.', sources: ['kobayashi'] }],
  Ar: [{ status: 'debated', text: 'Kobayashi’s model gives exploding white dwarfs 34%, less than Johnson’s chart.', sources: ['kobayashi'] }],
  Ca: [{ status: 'debated', text: 'Kobayashi’s model gives exploding white dwarfs 39%, less than Johnson’s chart.', sources: ['kobayashi'] }],
  Fe: [
    {
      status: 'settled',
      text: 'Fusion releases energy only while the product is more tightly bound than its ingredients. Binding energy per particle climbs steeply from helium-4 (7.07 MeV) to iron-56 (8.79 MeV) and then falls, so a star that reaches iron has run out of fuel.',
      sources: ['ame2020', 'nasaSn'],
    },
    {
      status: 'settled',
      text: 'Iron-56 is often called the most tightly bound nucleus. It is not quite: nickel-62 is, at 8.795 MeV per particle against 8.790.',
      sources: ['fewell', 'ame2020'],
    },
    {
      status: 'settled',
      text: 'In your blood, iron is part of haemoglobin. Kobayashi’s model agrees that exploding white dwarfs made most iron, at about 60%.',
      sources: ['nasaBlood', 'kobayashi'],
    },
  ],
  Ni: [{
    status: 'settled',
    text: 'Nickel-62 is the most tightly bound nucleus of all, at 8.795 MeV per particle.',
    sources: ['fewell', 'ame2020'],
  }],
  Cu: [{ status: 'debated', text: 'The sources disagree. Johnson’s chart gives exploding white dwarfs more than half; in Kobayashi’s model most copper comes from massive stars that explode with unusual energy.', sources: ['johnsonChart', 'kobayashi'] }],
  Zn: [{ status: 'debated', text: 'The sources disagree. Johnson’s chart gives exploding white dwarfs more than half; in Kobayashi’s model most zinc comes from massive stars that explode with unusual energy.', sources: ['johnsonChart', 'kobayashi'] }],
  Sr: [{ status: 'debated', text: 'Kobayashi’s model gives one type of supernova, from stars at the low end of the massive range, 32% of strontium: more than Johnson’s chart gives all massive stars.', sources: ['kobayashi'] }],
  Y: [{ status: 'debated', text: 'Kobayashi’s model gives one type of supernova, from stars at the low end of the massive range, 22% of yttrium: more than Johnson’s chart gives all massive stars.', sources: ['kobayashi'] }],
  Zr: [{ status: 'debated', text: 'Kobayashi’s model gives one type of supernova, from stars at the low end of the massive range, 44% of zirconium: more than Johnson’s chart gives all massive stars.', sources: ['kobayashi'] }],
  Tc: [{ status: 'settled', text: 'Technetium has no stable isotope, but it is made, and has been observed, in dying low-mass stars.', sources: ['sdssBlog'] }],
  Ag: [{ status: 'debated', text: 'Silver shows how far models still have to go: Kobayashi’s produces about six times as much as is observed.', sources: ['kobayashi'] }],
  Ba: [{ status: 'settled', text: 'Barium is a signature of slow neutron capture in low-mass stars; both estimates agree they are its main source.', sources: ['kobayashi', 'johnsonChart'] }],
  Eu: [{ status: 'settled', text: 'Europium is a signature of rapid neutron capture. Astronomers measure it in stars to trace that process.', sources: ['kobayashi'] }],
  Pt: [{ status: 'settled', text: 'Models of the 2017 neutron star merger show that the ejected matter can assemble into platinum and gold.', sources: ['kasen'] }],
  Au: [{ status: 'debated', text: 'Models of the 2017 neutron star merger show that the ejected matter can assemble into gold. But no model yet accounts for all of it: Kobayashi’s makes about a fifth of the gold that is observed.', sources: ['kasen', 'kobayashi'] }],
  Pb: [{ status: 'debated', text: 'Kobayashi’s model makes low-mass stars the main source of lead; Johnson’s chart splits it about evenly.', sources: ['kobayashi', 'johnsonChart'] }],
};

/** Added to every element with a share from rapid neutron capture. */
export const R_PROCESS_NOTE: Note = {
  status: 'debated',
  text: 'The rapid neutron capture is not in doubt, but where it happens is. Johnson marks neutron star mergers with a question mark. One study argues that rare collapsing stars could supply more than 80% of these elements, and Kobayashi’s model also needs rare supernovae.',
  sources: ['sdssBlog', 'siegel', 'kobayashi'],
};
