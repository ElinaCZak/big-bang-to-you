import { elementsByMass, type MassPart } from '../science/composition';
import type { Orbit } from '../science/orbit';
import type { SourceKey } from './sources';
import type { Note } from './stories';

/** What a list of percentages describes. For giant planets nobody has sampled the inside. */
export type Basis = 'whole' | 'atmosphere' | 'photosphere';

export interface Composition {
  readonly basis: Basis;
  /** Percent of mass. Whatever is missing from 100 is shown as "other elements". */
  readonly parts: readonly MassPart[];
  readonly core?: readonly MassPart[];
  readonly caveat: Note;
  readonly sources: readonly SourceKey[];
}

export interface World {
  readonly id: string;
  readonly name: string;
  readonly kind: 'Star' | 'Rocky planet' | 'Gas giant' | 'Ice giant' | 'Dwarf planet';
  readonly massKg: number;
  /** Radius of a sphere with the same volume. */
  readonly radiusKm: number;
  /** Mean temperature: at the surface, or for giant planets where the pressure is 1 bar. */
  readonly temperatureC: number | null;
  readonly periodYears: number | null;
  readonly orbit: Orbit | null;
  /** North pole of rotation as a sky direction, degrees. */
  readonly pole: { readonly ra: number; readonly dec: number } | null;
  /** Published tilt against the orbit, degrees; used to test the pole directions. */
  readonly tiltDeg: number | null;
  /** Chosen by us in code. Illustrative, not measured. */
  readonly colour: string;
  readonly bands?: readonly string[];
  readonly rings?: readonly { readonly innerKm: number; readonly outerKm: number; readonly opacity: number }[];
  /** One sentence for lists and summaries. */
  readonly summary: string;
  readonly composition: Composition | null;
  /** For worlds without reliable percentages: elements known to be present, and in what. */
  readonly present?: readonly { readonly symbol: string; readonly where: string }[];
  readonly notes: readonly Note[];
  readonly factSheet: SourceKey;
}

/** Row order in JPL's table 1: a, e, I, L, longitude of perihelion, longitude of node. */
type Row = readonly [number, number, number, number, number, number];
const elements = ([a, e, i, L, peri, node]: Row) => ({ a, e, i, L, peri, node });
const orbit = (at2000: Row, perCentury: Row): Orbit => ({ at2000: elements(at2000), perCentury: elements(perCentury) });

/**
 * JPL's table leaves out dwarf planets. For them we take the exact ellipse from JPL Horizons
 * for 22 December 2026 (Julian date 2461396.5) and assume it never changes. The pulls of
 * the planets are ignored, so errors grow away from that date; tests/unit/orbit.test.ts
 * measures them.
 */
function fixedEllipse(a: number, e: number, i: number, node: number, argPeri: number, M: number, degPerDay: number): Orbit {
  const L = M + argPeri + node - degPerDay * (2461396.5 - 2451545);
  return orbit([a, e, i, L, argPeri + node, node], [0, 0, 0, degPerDay * 36525, 0, 0]);
}

const settled = (text: string, ...sources: SourceKey[]): Note => ({ status: 'settled', text, sources });
const debated = (text: string, ...sources: SourceKey[]): Note => ({ status: 'debated', text, sources });
const simplified = (text: string, ...sources: SourceKey[]): Note => ({ status: 'simplified', text, sources });

const parts = (list: Record<string, number>): MassPart[] =>
  Object.entries(list).map(([symbol, percent]) => ({ symbol, percent })).sort((a, b) => b.percent - a.percent);

/** Bulk Earth (source: rockyPlanets, table 1). The same paper assumes these values for Venus. */
const EARTH_BULK = parts({ O: 29.7, Mg: 15.4, Si: 16.1, Fe: 32.0, Ni: 1.82, Al: 1.59, Ca: 1.71, S: 0.64 });

const giantCaveat = (extra: string, ...sources: SourceKey[]): Note =>
  debated(`These figures describe only the upper atmosphere, the part that has been measured. ${extra}`, ...sources);

export const WORLDS: readonly World[] = [
  {
    id: 'sun', name: 'Sun', kind: 'Star', massKg: 1988400e24, radiusKm: 695700, temperatureC: 5499, periodYears: null,
    orbit: null, pole: { ra: 286.13, dec: 63.87 }, tiltDeg: null, colour: '#ffe9a8', factSheet: 'factSun',
    summary: 'The star at the centre, made mostly of hydrogen and helium.',
    composition: {
      basis: 'photosphere',
      // Counted as atoms, not molecules; parts per million turned into percent.
      parts: elementsByMass([
        { atoms: { H: 1 }, amount: 90.965 }, { atoms: { He: 1 }, amount: 8.889 }, { atoms: { O: 1 }, amount: 0.0774 },
        { atoms: { C: 1 }, amount: 0.033 }, { atoms: { Ne: 1 }, amount: 0.0112 }, { atoms: { N: 1 }, amount: 0.0102 },
        { atoms: { Fe: 1 }, amount: 0.0043 }, { atoms: { Mg: 1 }, amount: 0.0035 }, { atoms: { Si: 1 }, amount: 0.0032 },
        { atoms: { S: 1 }, amount: 0.0015 },
      ]),
      caveat: simplified('This is the Sun’s visible surface, not its core, where fusion is turning hydrogen into helium.', 'factSun', 'nasaSn'),
      sources: ['factSun', 'ciaaw'],
    },
    notes: [
      settled('The Sun formed about 4.6 billion years ago, from gas already enriched by earlier stars. The planets formed from the disc of gas and dust around it.', 'kobayashi', 'nasaVenus'),
      settled('Most of the Sun is still material from the Big Bang. The heavier elements in its surface add up to only about 1.9% of the mass in this list.', 'factSun', 'pdgBbn'),
    ],
  },
  {
    id: 'mercury', name: 'Mercury', kind: 'Rocky planet', massKg: 0.330103e24, radiusKm: 2439.4, temperatureC: 167, periodYears: 0.2408467,
    orbit: orbit([0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593], [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]),
    pole: { ra: 281.01, dec: 61.414 }, tiltDeg: 0.034, colour: '#a59c94', factSheet: 'factMercury',
    summary: 'The smallest planet and the closest to the Sun. Nearly two thirds of its mass is iron.',
    composition: {
      basis: 'whole',
      parts: parts({ O: 12.0, Mg: 7.31, Si: 8.5, Fe: 62.6, Ni: 3.6, Al: 0.76, Ca: 0.82, S: 4.42 }),
      core: parts({ Si: 4.1, Fe: 86, Ni: 4.9, S: 3.6 }),
      caveat: debated('A model, not a measurement. Its authors put the uncertainty on iron at 4.5 points either way, and on sulfur at 1.5.', 'rockyPlanets'),
      sources: ['rockyPlanets'],
    },
    notes: [
      settled('Mercury formed about 4.5 billion years ago from the disc of gas and dust around the young Sun. Its metal core reaches about 85% of the way to the surface.', 'nasaMercury'),
      debated('Nobody is sure why it holds so much iron. A giant collision may have stripped away its rock, heat may have boiled rock off, or iron may have gathered in the inner disc before the planet formed, perhaps sorted by the Sun’s magnetic field.', 'mercuryIron', 'rockyPlanets'),
      settled('It has almost no air to hold heat, so days reach about 430 °C and nights fall to about −180 °C.', 'nasaMercury'),
    ],
  },
  {
    id: 'venus', name: 'Venus', kind: 'Rocky planet', massKg: 4.86731e24, radiusKm: 6051.8, temperatureC: 464, periodYears: 0.61519726,
    orbit: orbit([0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255], [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418]),
    pole: { ra: 272.76, dec: 67.16 }, tiltDeg: 177.36, colour: '#e3c583', factSheet: 'factVenus',
    summary: 'Close to Earth in size, with the hottest surface of any planet.',
    composition: {
      basis: 'whole', parts: EARTH_BULK,
      caveat: debated('These are Earth’s numbers. Data for Venus are so limited that the source assumes the two planets have the same composition.', 'rockyPlanets'),
      sources: ['rockyPlanets'],
    },
    notes: [
      settled('Venus and Earth formed from the same disc, with similar sizes and similar insides: an iron core under hot rock. Why they turned out so differently is a central question about how planets develop.', 'nasaVenus'),
      settled('Its thick carbon dioxide air traps heat, which makes it hotter than Mercury even though it is further from the Sun.', 'nasaVenus'),
      settled('Venus spins backwards compared with Earth, and so slowly that one turn, 243 Earth days, takes longer than its year.', 'nasaVenus'),
    ],
  },
  {
    id: 'earth', name: 'Earth', kind: 'Rocky planet', massKg: 5.97217e24, radiusKm: 6371.0084, temperatureC: 15, periodYears: 1.0000174,
    orbit: orbit([1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0], [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0]),
    pole: { ra: 0, dec: 90 }, tiltDeg: 23.44, colour: '#4f8fd6', factSheet: 'factEarth',
    summary: 'The only world known to have life. About a third of its mass is iron, most of it in the core.',
    composition: {
      basis: 'whole', parts: EARTH_BULK,
      core: parts({ O: 2.0, Si: 4.0, Fe: 86, Ni: 5.1, S: 1.9 }),
      caveat: debated('Nobody has sampled the core. Its make-up is worked out from earthquakes, density and meteorites, and published estimates differ, especially for its lighter elements.', 'rockyPlanets', 'earthBulk'),
      sources: ['rockyPlanets'],
    },
    notes: [
      settled('Earth formed about 4.5 billion years ago, when gravity pulled together gas and dust circling the young Sun. Iron and nickel make up its core.', 'nasaEarth'),
      debated('The Moon most likely formed from debris after another young planet struck Earth. That is the leading idea, but no version of it yet explains everything, including why the Moon and Earth are so alike.', 'moonOrigin', 'nasaMoon'),
      settled('An ocean covers about 71% of the surface.', 'nasaEarth'),
    ],
  },
  {
    id: 'mars', name: 'Mars', kind: 'Rocky planet', massKg: 0.641691e24, radiusKm: 3389.5, temperatureC: -65, periodYears: 1.8808476,
    orbit: orbit([1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]),
    pole: { ra: 317.681, dec: 52.887 }, tiltDeg: 25.19, colour: '#c96a45', factSheet: 'factMars',
    summary: 'About half Earth’s width, and red because the iron in its dust has rusted.',
    composition: {
      basis: 'whole',
      parts: parts({ O: 36.3, Mg: 15.3, Si: 17.4, Fe: 23.7, Ni: 1.36, Al: 1.56, Ca: 1.69, S: 1.21 }),
      core: parts({ O: 5.2, Fe: 80, Ni: 7.4, S: 6.6 }),
      caveat: debated('A model based on Martian meteorites and spacecraft measurements. The size of the core, and so its contents, is still being revised.', 'rockyPlanets', 'factMars'),
      sources: ['rockyPlanets'],
    },
    notes: [
      settled('Mars formed about 4.5 billion years ago from the same disc as Earth. It has a core of iron, nickel and sulfur.', 'nasaMars'),
      settled('Its red colour is rust: iron in its rocks and dust combined with oxygen.', 'nasaMars'),
      settled('Billions of years ago it was wetter and warmer, with thicker air.', 'nasaMars'),
    ],
  },
  {
    id: 'ceres', name: 'Ceres', kind: 'Dwarf planet', massKg: 938.416e18, radiusKm: 469.7, temperatureC: null, periodYears: 4.61,
    orbit: fixedEllipse(2.766610035848807, 0.07989113788094938, 10.58624322918593, 80.24744023130874, 73.07306441825338, 316.6416777260926, 0.21418159671453),
    pole: null, tiltDeg: null, colour: '#8d8a86', factSheet: 'jplPhysical',
    summary: 'The largest object in the asteroid belt, between Mars and Jupiter.',
    composition: null,
    present: [
      { symbol: 'O', where: 'water ice, rock and salts' }, { symbol: 'H', where: 'water ice' },
      { symbol: 'Mg', where: 'salts such as magnesium sulfate' }, { symbol: 'S', where: 'salts such as magnesium sulfate' },
    ],
    notes: [
      settled('Ceres formed about 4.5 billion years ago but never grew into a full planet. Jupiter’s gravity prevented it.', 'nasaCeres'),
      debated('Water could be as much as 25% of it. If so, it holds more water than Earth does.', 'nasaCeres'),
    ],
  },
  {
    id: 'jupiter', name: 'Jupiter', kind: 'Gas giant', massKg: 1898.125e24, radiusKm: 69911, temperatureC: -110, periodYears: 11.862615,
    orbit: orbit([5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]),
    pole: { ra: 268.057, dec: 64.495 }, tiltDeg: 3.13, colour: '#cfae8a', factSheet: 'factJupiter',
    bands: ['#cdb79c', '#a97c56', '#e4d5bd', '#b58a63', '#ead9c0', '#9f6d4a', '#dcc7a8', '#b99a78'],
    summary: 'The largest planet: more than twice the mass of all the others combined.',
    composition: {
      basis: 'atmosphere',
      parts: elementsByMass([
        { atoms: { H: 2 }, amount: 89.8 }, { atoms: { He: 1 }, amount: 10.2 },
        { atoms: { C: 1, H: 4 }, amount: 0.3 }, { atoms: { N: 1, H: 3 }, amount: 0.026 },
      ]),
      caveat: giantCaveat('Deep inside, Jupiter may hold 7 to 25 Earth masses of heavier elements, and measurements from the Juno spacecraft suggest that its core is spread out rather than solid and sharp-edged.', 'factJupiter', 'jupiterCore'),
      sources: ['factJupiter', 'ciaaw'],
    },
    notes: [
      settled('Jupiter took most of the material left over after the Sun formed. It has the same main ingredients as a star but never grew massive enough to become one.', 'nasaJupiter'),
      settled('It has the shortest day of any planet, just under 10 hours. The stripes are clouds of ammonia and water.', 'nasaJupiter'),
    ],
  },
  {
    id: 'saturn', name: 'Saturn', kind: 'Gas giant', massKg: 568.317e24, radiusKm: 58232, temperatureC: -140, periodYears: 29.447498,
    orbit: orbit([9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]),
    pole: { ra: 40.589, dec: 83.537 }, tiltDeg: 26.73, colour: '#dcc590', factSheet: 'factSaturn',
    bands: ['#cbb27c', '#e0cc9a', '#d5bc86', '#e8d8ae', '#cfb57f', '#e3cf9f'],
    rings: [
      { innerKm: 74658, outerKm: 91975, opacity: 0.25 }, // C ring
      { innerKm: 91975, outerKm: 117507, opacity: 0.85 }, // B ring
      { innerKm: 122340, outerKm: 136780, opacity: 0.6 }, // A ring; the space before it is the Cassini division
    ],
    summary: 'A gas giant with bright rings, and the only planet less dense than water.',
    composition: {
      basis: 'atmosphere',
      parts: elementsByMass([
        { atoms: { H: 2 }, amount: 96.3 }, { atoms: { He: 1 }, amount: 3.25 },
        { atoms: { C: 1, H: 4 }, amount: 0.45 }, { atoms: { N: 1, H: 3 }, amount: 0.0125 },
      ]),
      caveat: giantCaveat('Even there, helium is poorly known: the source gives 3.25% of molecules, plus or minus 2.4.', 'factSaturn'),
      sources: ['factSaturn', 'ciaaw'],
    },
    notes: [
      settled('Saturn formed about 4.5 billion years ago and, like Jupiter, is mostly hydrogen and helium around a dense centre of metal and rock.', 'nasaSaturn'),
      settled('Its average density is lower than that of water.', 'nasaSaturn'),
      settled('Other planets have rings too, but none as large or as complex.', 'nasaSaturn'),
    ],
  },
  {
    id: 'uranus', name: 'Uranus', kind: 'Ice giant', massKg: 86.8099e24, radiusKm: 25362, temperatureC: -195, periodYears: 84.016846,
    orbit: orbit([19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503], [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]),
    pole: { ra: 257.311, dec: -15.175 }, tiltDeg: 97.77, colour: '#a5d8dc', factSheet: 'factUranus',
    summary: 'An ice giant tipped over so far that it orbits on its side.',
    composition: {
      basis: 'atmosphere',
      parts: elementsByMass([{ atoms: { H: 2 }, amount: 82.5 }, { atoms: { He: 1 }, amount: 15.2 }, { atoms: { C: 1, H: 4 }, amount: 2.3 }]),
      caveat: giantCaveat('Most of the planet is thought to be a hot, dense fluid of water, methane and ammonia, which would add much more oxygen, carbon and nitrogen. How much is an open question.', 'factUranus', 'nasaUranus', 'iceGiants'),
      sources: ['factUranus', 'ciaaw'],
    },
    notes: [
      debated('Uranus probably formed closer to the Sun and moved outwards about 4 billion years ago.', 'nasaUranus'),
      debated('Something tipped it over by about 98 degrees. The usual explanation is a collision with an Earth-sized body, but simulations show that it could also have tilted slowly, without one.', 'nasaUranus', 'uranusTilt'),
      settled('Methane in its air absorbs red light, which leaves it blue-green.', 'nasaUranus'),
    ],
  },
  {
    id: 'neptune', name: 'Neptune', kind: 'Ice giant', massKg: 102.4092e24, radiusKm: 24622, temperatureC: -200, periodYears: 164.79132,
    orbit: orbit([30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574], [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]),
    pole: { ra: 299.36, dec: 43.46 }, tiltDeg: 28.32, colour: '#86b8dd', factSheet: 'factNeptune',
    summary: 'The furthest planet, found by calculation before anyone recognised it through a telescope.',
    composition: {
      basis: 'atmosphere',
      parts: elementsByMass([{ atoms: { H: 2 }, amount: 80 }, { atoms: { He: 1 }, amount: 19 }, { atoms: { C: 1, H: 4 }, amount: 1.5 }]),
      caveat: giantCaveat('As with Uranus, most of the planet is thought to be a hot, dense fluid of water, methane and ammonia, in amounts that are still uncertain.', 'factNeptune', 'nasaNeptune', 'iceGiants'),
      sources: ['factNeptune', 'ciaaw'],
    },
    notes: [
      debated('Like Uranus, Neptune probably formed closer to the Sun and moved outwards about 4 billion years ago.', 'nasaNeptune'),
      settled('Uranus was straying from its predicted path. Urbain Le Verrier calculated where an unseen planet must be to cause that, and Johann Galle found Neptune on his first night of looking, in 1846.', 'nasaNeptune'),
    ],
  },
  {
    id: 'pluto', name: 'Pluto', kind: 'Dwarf planet', massKg: 13024.6e18, radiusKm: 1188.3, temperatureC: -225, periodYears: 247.92065,
    orbit: fixedEllipse(39.34791482359739, 0.2482350142113031, 17.1741835382741, 110.3347759254867, 113.0341421123228, 54.6882643367688, 0.003993203945897117),
    pole: { ra: 132.99, dec: -6.16 }, tiltDeg: 119.51, colour: '#cbb8a3', factSheet: 'factPluto',
    summary: 'A dwarf planet of rock and ice, on a long, tilted orbit that crosses inside Neptune’s.',
    composition: null,
    present: [
      { symbol: 'N', where: 'nitrogen ice and air' }, { symbol: 'O', where: 'water ice, carbon monoxide and, probably, a rocky core' },
      { symbol: 'C', where: 'methane and carbon monoxide' }, { symbol: 'H', where: 'water ice and methane' },
    ],
    notes: [
      settled('Pluto is one of thousands of small icy worlds in the Kuiper Belt, beyond Neptune. They formed early in the history of the solar system.', 'nasaPluto'),
      settled('From 1979 to 1999 it was closer to the Sun than Neptune. The two never collide: Neptune completes three orbits for every two of Pluto’s. Set the date to 1989 to see it.', 'nasaPluto', 'nasaNeptune'),
      settled('It was called a planet until 2006, when it was reclassified as a dwarf planet.', 'nasaPluto'),
    ],
  },
];

export function worldById(id: string): World | undefined {
  return WORLDS.find((w) => w.id === id);
}

export const BASIS_LABEL: Record<Basis, string> = {
  whole: 'the whole planet, from models',
  atmosphere: 'the upper atmosphere only',
  photosphere: 'the visible surface only',
};

/** Every world in which an element appears, for the links from the periodic table. */
export function worldsWith(symbol: string): { world: World; text: string }[] {
  return WORLDS.flatMap((world) => {
    const share = world.composition?.parts.find((p) => p.symbol === symbol);
    if (share && world.composition) {
      const amount = share.percent < 0.1 ? 'under 0.1' : share.percent.toFixed(1);
      const of = { whole: 'its mass', atmosphere: 'its upper atmosphere', photosphere: 'its visible surface' }[world.composition.basis];
      const core = world.composition.core?.find((p) => p.symbol === symbol);
      return [{ world, text: `${amount}% of ${of}${core ? `, and ${core.percent.toFixed(0)}% of its core` : ''}` }];
    }
    const present = world.present?.find((p) => p.symbol === symbol);
    return present ? [{ world, text: `in ${present.where}` }] : [];
  });
}
