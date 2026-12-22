/**
 * The 118 elements: atomic number, symbol, name, standard atomic weight.
 *
 * Atomic weights are the CIAAW abridged values, 2024 (source: ciaaw). They are the average
 * mass of one atom in unified atomic mass units, which is also grams per mole. `null`
 * means CIAAW gives no standard value, because the element has no characteristic
 * mixture of isotopes on Earth.
 */
export interface ElementRecord {
  readonly z: number;
  readonly symbol: string;
  readonly name: string;
  readonly weight: number | null;
}

const ROWS: ReadonlyArray<readonly [number, string, string, number | null]> = [
  [1, 'H', 'Hydrogen', 1.0080],
  [2, 'He', 'Helium', 4.0026],
  [3, 'Li', 'Lithium', 6.94],
  [4, 'Be', 'Beryllium', 9.0122],
  [5, 'B', 'Boron', 10.81],
  [6, 'C', 'Carbon', 12.011],
  [7, 'N', 'Nitrogen', 14.007],
  [8, 'O', 'Oxygen', 15.999],
  [9, 'F', 'Fluorine', 18.998],
  [10, 'Ne', 'Neon', 20.180],
  [11, 'Na', 'Sodium', 22.990],
  [12, 'Mg', 'Magnesium', 24.305],
  [13, 'Al', 'Aluminium', 26.982],
  [14, 'Si', 'Silicon', 28.085],
  [15, 'P', 'Phosphorus', 30.974],
  [16, 'S', 'Sulfur', 32.06],
  [17, 'Cl', 'Chlorine', 35.45],
  [18, 'Ar', 'Argon', 39.95],
  [19, 'K', 'Potassium', 39.098],
  [20, 'Ca', 'Calcium', 40.078],
  [21, 'Sc', 'Scandium', 44.956],
  [22, 'Ti', 'Titanium', 47.867],
  [23, 'V', 'Vanadium', 50.942],
  [24, 'Cr', 'Chromium', 51.996],
  [25, 'Mn', 'Manganese', 54.938],
  [26, 'Fe', 'Iron', 55.845],
  [27, 'Co', 'Cobalt', 58.933],
  [28, 'Ni', 'Nickel', 58.693],
  [29, 'Cu', 'Copper', 63.546],
  [30, 'Zn', 'Zinc', 65.38],
  [31, 'Ga', 'Gallium', 69.723],
  [32, 'Ge', 'Germanium', 72.630],
  [33, 'As', 'Arsenic', 74.922],
  [34, 'Se', 'Selenium', 78.971],
  [35, 'Br', 'Bromine', 79.904],
  [36, 'Kr', 'Krypton', 83.798],
  [37, 'Rb', 'Rubidium', 85.468],
  [38, 'Sr', 'Strontium', 87.62],
  [39, 'Y', 'Yttrium', 88.906],
  [40, 'Zr', 'Zirconium', 91.222],
  [41, 'Nb', 'Niobium', 92.906],
  [42, 'Mo', 'Molybdenum', 95.95],
  [43, 'Tc', 'Technetium', null],
  [44, 'Ru', 'Ruthenium', 101.07],
  [45, 'Rh', 'Rhodium', 102.91],
  [46, 'Pd', 'Palladium', 106.42],
  [47, 'Ag', 'Silver', 107.87],
  [48, 'Cd', 'Cadmium', 112.41],
  [49, 'In', 'Indium', 114.82],
  [50, 'Sn', 'Tin', 118.71],
  [51, 'Sb', 'Antimony', 121.76],
  [52, 'Te', 'Tellurium', 127.60],
  [53, 'I', 'Iodine', 126.90],
  [54, 'Xe', 'Xenon', 131.29],
  [55, 'Cs', 'Caesium', 132.91],
  [56, 'Ba', 'Barium', 137.33],
  [57, 'La', 'Lanthanum', 138.91],
  [58, 'Ce', 'Cerium', 140.12],
  [59, 'Pr', 'Praseodymium', 140.91],
  [60, 'Nd', 'Neodymium', 144.24],
  [61, 'Pm', 'Promethium', null],
  [62, 'Sm', 'Samarium', 150.36],
  [63, 'Eu', 'Europium', 151.96],
  [64, 'Gd', 'Gadolinium', 157.25],
  [65, 'Tb', 'Terbium', 158.93],
  [66, 'Dy', 'Dysprosium', 162.50],
  [67, 'Ho', 'Holmium', 164.93],
  [68, 'Er', 'Erbium', 167.26],
  [69, 'Tm', 'Thulium', 168.93],
  [70, 'Yb', 'Ytterbium', 173.05],
  [71, 'Lu', 'Lutetium', 174.97],
  [72, 'Hf', 'Hafnium', 178.49],
  [73, 'Ta', 'Tantalum', 180.95],
  [74, 'W', 'Tungsten', 183.84],
  [75, 'Re', 'Rhenium', 186.21],
  [76, 'Os', 'Osmium', 190.23],
  [77, 'Ir', 'Iridium', 192.22],
  [78, 'Pt', 'Platinum', 195.08],
  [79, 'Au', 'Gold', 196.97],
  [80, 'Hg', 'Mercury', 200.59],
  [81, 'Tl', 'Thallium', 204.38],
  [82, 'Pb', 'Lead', 207.2],
  [83, 'Bi', 'Bismuth', 208.98],
  [84, 'Po', 'Polonium', null],
  [85, 'At', 'Astatine', null],
  [86, 'Rn', 'Radon', null],
  [87, 'Fr', 'Francium', null],
  [88, 'Ra', 'Radium', null],
  [89, 'Ac', 'Actinium', null],
  [90, 'Th', 'Thorium', 232.04],
  [91, 'Pa', 'Protactinium', 231.04],
  [92, 'U', 'Uranium', 238.03],
  [93, 'Np', 'Neptunium', null],
  [94, 'Pu', 'Plutonium', null],
  [95, 'Am', 'Americium', null],
  [96, 'Cm', 'Curium', null],
  [97, 'Bk', 'Berkelium', null],
  [98, 'Cf', 'Californium', null],
  [99, 'Es', 'Einsteinium', null],
  [100, 'Fm', 'Fermium', null],
  [101, 'Md', 'Mendelevium', null],
  [102, 'No', 'Nobelium', null],
  [103, 'Lr', 'Lawrencium', null],
  [104, 'Rf', 'Rutherfordium', null],
  [105, 'Db', 'Dubnium', null],
  [106, 'Sg', 'Seaborgium', null],
  [107, 'Bh', 'Bohrium', null],
  [108, 'Hs', 'Hassium', null],
  [109, 'Mt', 'Meitnerium', null],
  [110, 'Ds', 'Darmstadtium', null],
  [111, 'Rg', 'Roentgenium', null],
  [112, 'Cn', 'Copernicium', null],
  [113, 'Nh', 'Nihonium', null],
  [114, 'Fl', 'Flerovium', null],
  [115, 'Mc', 'Moscovium', null],
  [116, 'Lv', 'Livermorium', null],
  [117, 'Ts', 'Tennessine', null],
  [118, 'Og', 'Oganesson', null],
];

export const ELEMENTS: readonly ElementRecord[] = ROWS.map(([z, symbol, name, weight]) => ({ z, symbol, name, weight }));

export function elementByNumber(z: number): ElementRecord {
  const e = ELEMENTS[z - 1];
  if (!e) throw new RangeError(`No element with atomic number ${z}`);
  return e;
}

export function elementBySymbol(symbol: string): ElementRecord | undefined {
  return ELEMENTS.find((e) => e.symbol.toLowerCase() === symbol.toLowerCase());
}

/**
 * Where an element sits in the standard 18-column table (1-based column and row).
 * Rows 9 and 10 hold the lanthanides and actinides, drawn below the main table to save
 * width; row 8 is the gap between them.
 */
export function gridPosition(z: number): { col: number; row: number } {
  if (z === 1) return { col: 1, row: 1 };
  if (z === 2) return { col: 18, row: 1 };
  if (z <= 4) return { col: z - 2, row: 2 };
  if (z <= 10) return { col: z + 8, row: 2 };
  if (z <= 12) return { col: z - 10, row: 3 };
  if (z <= 18) return { col: z, row: 3 };
  if (z <= 36) return { col: z - 18, row: 4 };
  if (z <= 54) return { col: z - 36, row: 5 };
  if (z <= 56) return { col: z - 54, row: 6 };
  if (z <= 71) return { col: z - 57 + 4, row: 9 }; // lanthanum to lutetium
  if (z <= 86) return { col: z - 72 + 4, row: 6 };
  if (z <= 88) return { col: z - 86, row: 7 };
  if (z <= 103) return { col: z - 89 + 4, row: 10 }; // actinium to lawrencium
  return { col: z - 104 + 4, row: 7 };
}
