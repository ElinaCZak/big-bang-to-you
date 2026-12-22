/**
 * Elements in a 70 kg adult ("Reference Man"), in grams.
 *
 * Source: nbs138, table XIV.B, page 17, which takes its values from the 1975 ICRP
 * report on Reference Man. `upperLimit` marks entries printed with a "<" sign: the true
 * amount is somewhere below the number, so those are shown but never added up.
 */
export interface BodyAmount {
  readonly grams: number;
  readonly upperLimit?: true;
}

export const REFERENCE_BODY_GRAMS = 70_000;

export const BODY: Readonly<Record<string, BodyAmount>> = {
  O: { grams: 43_000 }, C: { grams: 16_000 }, H: { grams: 7_000 }, N: { grams: 1_800 },
  Ca: { grams: 1_000 }, P: { grams: 780 }, S: { grams: 140 }, K: { grams: 140 },
  Na: { grams: 100 }, Cl: { grams: 95 }, Mg: { grams: 19 }, Si: { grams: 18 },
  Fe: { grams: 4.2 }, F: { grams: 2.6 }, Zn: { grams: 2.3 }, Rb: { grams: 0.32 },
  Sr: { grams: 0.32 }, Br: { grams: 0.2 }, Pb: { grams: 0.12 }, Cu: { grams: 0.072 },
  Al: { grams: 0.061 }, Cd: { grams: 0.05 }, B: { grams: 0.048, upperLimit: true },
  Ba: { grams: 0.022 }, Sn: { grams: 0.017, upperLimit: true }, Mn: { grams: 0.012 },
  I: { grams: 0.013 }, Ni: { grams: 0.01 }, Au: { grams: 0.01, upperLimit: true },
  Mo: { grams: 0.0093, upperLimit: true }, Cr: { grams: 0.0018, upperLimit: true },
  Cs: { grams: 0.0015 }, Co: { grams: 0.0015 }, U: { grams: 0.00009 },
  Be: { grams: 0.000036 }, Ra: { grams: 3.1e-11 },
};
