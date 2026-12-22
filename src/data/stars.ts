import type { NuclideKey } from './nuclides';
import type { ProcessKey } from './processes';
import type { SourceKey } from './sources';

/**
 * Brightness of main-sequence stars measured in double stars (source: eker, table 4).
 * log10(L) = slope * log10(M) + intercept, both compared with the Sun. The slope is the power
 * of M: in the last range, L grows as M^2.865. Valid from 0.179 to 31 solar masses.
 */
export const LUMINOSITY_LAW = [
  { upTo: 0.45, slope: 2.028, intercept: -0.976 },
  { upTo: 0.72, slope: 4.572, intercept: -0.102 },
  { upTo: 1.05, slope: 5.743, intercept: -0.007 },
  { upTo: 2.4, slope: 4.329, intercept: 0.01 },
  { upTo: 7, slope: 3.967, intercept: 0.093 },
  { upTo: 31, slope: 2.865, intercept: 1.105 },
] as const;
export const LUMINOSITY_RANGE = [0.179, 31] as const;

/** log10(years of core hydrogen burning) = slope * log10(M) + intercept (source: ekstrom, table 3, no rotation). */
export const LIFETIME_LAW = [
  { upTo: 3, slope: -2.926, intercept: 9.892 },
  { upTo: 7, slope: -2.405, intercept: 9.641 },
  { upTo: 15, slope: -1.765, intercept: 9.105 },
  { upTo: 60, slope: -0.808, intercept: 7.954 },
] as const;
export const LIFETIME_RANGE = [1.25, 60] as const;

/** Rough lifetime of a star of 0.1 solar masses, in years: 10^10 * 0.1^-3 (source: adams, equation 2.1a). */
export const SMALLEST_STAR = { mass: 0.1, years: 1e13 } as const;

export interface ModelStar {
  readonly mass: number;
  /** Million years burning hydrogen, then helium, in the core (source: ekstrom, table 2). Null: not modelled. */
  readonly hydrogen: number;
  readonly helium: number | null;
  /** Age at the last point of the model, in million years (source: ekstromData). */
  readonly end: number;
  /** log10 of brightness, averaged by us over the main-sequence part of the track (source: ekstromData). */
  readonly logL: number;
}

const m = (mass: number, hydrogen: number, helium: number | null, end: number, logL: number): ModelStar => ({ mass, hydrogen, helium, end, logL });

/** Computer models of single stars that do not spin, with the Sun's share of heavy elements. */
export const MODEL_STARS: readonly ModelStar[] = [
  m(0.8, 21552.716, null, 27849.8, -0.422), m(0.9, 13461.1, null, 18048.5, -0.195), m(1, 8540.32, null, 12295.1, 0.004),
  m(1.1, 5464.714, null, 8608.97, 0.182), m(1.25, 4352.893, null, 5872.47, 0.409), m(1.35, 3221.584, null, 4357.73, 0.566),
  m(1.5, 2241.796, null, 2982.24, 0.763), m(1.7, 1633.828, null, 1922.54, 1.001), m(2, 1008.831, null, 1123.09, 1.293),
  m(2.5, 537.935, 236.759, 802.826, 1.686), m(3, 320.585, 117.109, 451.715, 1.998), m(4, 152.082, 37.75, 195.532, 2.478),
  m(5, 88.193, 19.38, 110.54, 2.836), m(7, 41.721, 6.919, 49.88, 3.356), m(9, 26.261, 3.492, 30.343, 3.727),
  m(12, 15.33, 2.124, 17.765, 4.128), m(15, 11.015, 1.315, 12.524, 4.417), m(20, 7.74, 0.874, 8.731, 4.767),
  m(25, 6.31, 0.692, 7.089, 5.014), m(32, 5.207, 0.543, 5.814, 5.26), m(40, 4.439, 0.478, 4.971, 5.461),
  m(60, 3.53, 0.397, 3.969, 5.789), m(85, 3.024, 0.348, 3.406, 6.041), m(120, 2.672, 0.308, 3.008, 6.27),
];
/** Below this, helium lights in a flash and these models stop there (source: karakas, figure 1). */
export const HELIUM_FLASH_BELOW = 2.2;

export type Fuel = 'hydrogen' | 'helium' | 'carbon' | 'neon' | 'oxygen' | 'silicon';
export type Remnant = 'white dwarf' | 'neutron star' | 'black hole';

export interface Fate {
  /** Applies to stars born lighter than this, in solar masses. */
  readonly below: number;
  readonly remnant: Remnant;
  readonly title: string;
  readonly text: string;
  readonly status: 'settled' | 'debated';
  readonly sources: readonly SourceKey[];
}

/** Borders: 0.5 and 8 from karakas (figure 1); 9, 25 and 40 from heger. All are approximate. */
export const FATES: readonly Fate[] = [
  { below: 0.5, remnant: 'white dwarf', title: 'A white dwarf made of helium', status: 'settled', sources: ['adams', 'karakas', 'nasaStars'],
    text: 'It never gets hot enough to burn helium, so it fades away as a helium white dwarf. No star this small has done so yet: the universe is far too young.' },
  { below: 8, remnant: 'white dwarf', title: 'A white dwarf made of carbon and oxygen', status: 'settled', sources: ['karakas', 'nasaStars'],
    text: 'After burning helium, it sheds its outer layers in winds. The core stays behind as a white dwarf, about the size of Earth, and slowly cools.' },
  { below: 9, remnant: 'white dwarf', title: 'A white dwarf made of oxygen and neon', status: 'debated', sources: ['karakas', 'heger'],
    text: 'It is just heavy enough to burn carbon, but probably sheds its outer layers before its core can collapse. The borders of this narrow range are uncertain.' },
  { below: 25, remnant: 'neutron star', title: 'A supernova, then a neutron star', status: 'debated', sources: ['heger', 'sukhbold', 'woosleyJanka'],
    text: 'When the fuel runs out, the core collapses in about a second. The rest of the star is usually thrown off in a supernova, and the core becomes a neutron star. Some stars in this range may fail to explode and become black holes instead.' },
  { below: 40, remnant: 'black hole', title: 'Probably a black hole, after a weak supernova', status: 'debated', sources: ['heger', 'sukhbold'],
    text: 'The explosion is probably too weak to throw everything off. Material falls back onto the neutron star and turns it into a black hole within about a day.' },
  { below: Infinity, remnant: 'black hole', title: 'Probably a black hole', status: 'debated', sources: ['heger', 'sukhbold'],
    text: 'If the star kept most of its mass, its core would collapse straight to a black hole. But stars this heavy with the Sun’s share of heavy elements lose much of their mass in winds first. Some models then give a smaller black hole, or even a neutron star.' },
];

/** The mass from which each fuel burns in the core. Hydrogen needs 0.08, below our range (source: karakas). */
export const FUELS_FROM: Record<Fuel, number> = { hydrogen: 0, helium: 0.5, carbon: 8, neon: 10, oxygen: 10, silicon: 10 };

export interface Shell {
  readonly id: Fuel | 'envelope' | 'iron';
  readonly name: string;
  readonly makes: readonly string[];
  /** Million kelvin at the centre while this fuel burns there. */
  readonly temperature: number | null;
  /** Years this fuel lasts in the centre. */
  readonly years: number | null;
  readonly time: string;
  readonly text: string;
}

/** A star of 15 solar masses near its end, from the outside in (source: woosleyJanka, table 1 and text). */
export const SHELLS: readonly Shell[] = [
  { id: 'envelope', name: 'Outer layers, burning nothing', makes: [], temperature: null, years: null, time: '',
    text: 'Mostly hydrogen and helium that never got hot enough to fuse. This is by far the largest layer.' },
  { id: 'hydrogen', name: 'Hydrogen burning', makes: ['He'], temperature: 35, years: 11e6, time: '11 million years', text: 'Hydrogen becomes helium, by the CNO cycle in a star this heavy.' },
  { id: 'helium', name: 'Helium burning', makes: ['C', 'O'], temperature: 180, years: 2e6, time: '2 million years', text: 'Three helium nuclei make carbon. Some of the carbon takes in a fourth to make oxygen.' },
  { id: 'carbon', name: 'Carbon burning', makes: ['Ne', 'Mg'], temperature: 810, years: 2000, time: '2,000 years', text: 'Pairs of carbon nuclei fuse. From here on, most of the energy escapes as neutrinos, so each fuel runs out faster.' },
  { id: 'neon', name: 'Neon burning', makes: ['O', 'Mg'], temperature: 1600, years: 0.7, time: '0.7 years', text: 'Light inside the star is now energetic enough to break neon apart. The helium that comes off joins other neon nuclei to make magnesium.' },
  { id: 'oxygen', name: 'Oxygen burning', makes: ['Si', 'S', 'Ar', 'Ca'], temperature: 1900, years: 2.6, time: '2.6 years', text: 'Pairs of oxygen nuclei fuse.' },
  { id: 'silicon', name: 'Silicon burning', makes: ['Fe', 'Ni', 'Cr', 'Ti'], temperature: 3300, years: 18 / 365.25, time: '18 days', text: 'Nuclei are broken up and rebuilt, piece by piece, into the most tightly bound ones: iron and its neighbours.' },
  { id: 'iron', name: 'Iron core, burning nothing', makes: [], temperature: 7100, years: null, time: 'collapses in about 1 second', text: 'No fusion here can release energy. At about 1.5 solar masses the core collapses.' },
];

export interface Reaction {
  readonly id: string;
  readonly name: string;
  readonly from: Partial<Record<NuclideKey, number>>;
  readonly to: Partial<Record<NuclideKey | 'neutron', number>>;
  readonly equation: string;
  readonly text: string;
}

export const REACTIONS: readonly Reaction[] = [
  { id: 'hydrogen', name: 'Hydrogen to helium', from: { H1: 4 }, to: { He4: 1 }, equation: '4 hydrogen-1 → helium-4',
    text: 'The overall result of both the proton-proton chain and the CNO cycle. A small part of this energy leaves at once with neutrinos.' },
  { id: 'helium', name: 'Helium to carbon', from: { He4: 3 }, to: { C12: 1 }, equation: '3 helium-4 → carbon-12', text: 'The triple alpha reaction.' },
  { id: 'carbonOxygen', name: 'Carbon to oxygen', from: { C12: 1, He4: 1 }, to: { O16: 1 }, equation: 'carbon-12 + helium-4 → oxygen-16', text: 'Happens alongside the triple alpha reaction.' },
  { id: 'carbon', name: 'Carbon to neon', from: { C12: 2 }, to: { Ne20: 1, He4: 1 }, equation: '2 carbon-12 → neon-20 + helium-4', text: 'One of two main outcomes. The other makes sodium and a proton.' },
  { id: 'neon', name: 'Neon to oxygen and magnesium', from: { Ne20: 2 }, to: { O16: 1, Mg24: 1 }, equation: '2 neon-20 → oxygen-16 + magnesium-24', text: 'The net result of breaking one neon nucleus apart and adding the pieces to others.' },
  { id: 'oxygen', name: 'Oxygen to silicon', from: { O16: 2 }, to: { Si28: 1, He4: 1 }, equation: '2 oxygen-16 → silicon-28 + helium-4', text: 'One of two main outcomes. The other makes sulfur.' },
  { id: 'silicon', name: 'Silicon to the iron group', from: { Si28: 2 }, to: { Ni56: 1 }, equation: '2 silicon-28 → nickel-56', text: 'Only the net result. In the star, silicon is taken apart and rebuilt in many small steps.' },
  { id: 'iron', name: 'Iron to something heavier', from: { Fe56: 2 }, to: { Sn112: 1 }, equation: '2 iron-56 → tin-112', text: 'A comparison of masses, not a reaction that stars run on. The product is heavier than the ingredients, so energy would have to be put in.' },
];

/** Elements a star builds up slowly by capturing neutrons: the clearest examples in Johnson's chart. */
export const SLOW_CAPTURE = ['Sr', 'Y', 'Zr', 'Ba', 'La', 'Ce'] as const;
/** Observed lower limit for stars that mix new carbon up to their surface; models disagree (source: karakas). */
export const DREDGE_UP_FROM = 1.5;
export const STAR_PROCESS: Record<'low' | 'massive', ProcessKey> = { low: 'lowMassStar', massive: 'massiveStar' };
