/** The working for one fusion reaction, from the masses of the atoms to energy in everyday units. */
import { NEUTRON_MASS, NUCLIDES, type NuclideKey } from '../../data/nuclides';
import { REACTIONS, type Reaction } from '../../data/stars';
import { energyBalance, MEV_PER_U, mevToJoules, uToKg } from '../../science/fusion';
import { h, headerRow } from '../dom';
import { scientific } from '../format';

const minus = (text: string) => text.replace('-', '−');
const u = (v: number) => `${minus(v.toFixed(6))} u`;

/** "4 × 1.007825 + 1 × 4.002603" */
const sum = (amounts: Reaction['from'] | Reaction['to']) => Object.entries(amounts)
  .map(([key, count]) => `${count} × ${(key === 'neutron' ? NEUTRON_MASS : NUCLIDES[key as NuclideKey].mass).toFixed(6)}`).join(' + ');

export function renderReaction(r: Reaction): (HTMLElement | string)[] {
  const e = energyBalance(r.from, r.to);
  const pays = e.mev > 0;
  const lost = Math.abs(e.lost);
  const row = (step: string, working: string, result: string) =>
    h('tr', {}, h('th', { scope: 'row' }, step), h('td', { class: 'num' }, working), h('td', { class: 'num' }, result));
  return [
    h('h3', {}, r.equation), h('p', {}, r.text),
    h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Working for this reaction' }, h('table', { id: 'working' },
      h('caption', {}, 'One reaction, step by step. One u, or atomic mass unit, is a twelfth of the mass of a carbon-12 atom.'),
      headerRow(['Step', 'Working', 'Result']), h('tbody', {},
        row('Mass before', sum(r.from), u(e.before)),
        row('Mass after', sum(r.to), u(e.after)),
        row(pays ? 'Mass lost' : 'Mass gained', pays ? 'before − after' : 'after − before', u(lost)),
        row('In kilograms, m', `${lost.toFixed(6)} × ${scientific(uToKg(1), 4)}`, `${scientific(uToKg(lost), 3)} kg`),
        row('Energy, E = mc²', `${scientific(uToKg(lost), 3)} × (2.998 × 10⁸)²`, `${scientific(mevToJoules(Math.abs(e.mev)), 3)} J`),
        row('In MeV', `${lost.toFixed(6)} × ${MEV_PER_U.toFixed(3)}`, `${Math.abs(e.mev).toFixed(2)} MeV`)))),
    h('p', { class: 'trail' }, pays
      ? `Energy released: ${e.mev.toFixed(2)} MeV. That is ${(e.fraction * 100).toFixed(e.fraction > 0.001 ? 2 : 3)}% of the fuel’s mass. Turning one kilogram of this fuel into its product would release ${scientific(e.joulesPerKg)} joules.`
      : `Energy needed: ${Math.abs(e.mev).toFixed(2)} MeV. The product is heavier than the ingredients, so this would take energy out of the star instead of keeping it hot.`),
  ];
}

export function reactionTable(): HTMLElement[] {
  return [h('caption', {}, 'Energy released by each reaction. A minus sign means that energy must be put in.'),
    headerRow(['Fuel', 'Reaction', 'MeV per reaction', 'Share of mass released', 'Joules per kilogram']),
    h('tbody', {}, ...REACTIONS.map((r) => {
      const e = energyBalance(r.from, r.to);
      const signed = (text: string) => minus(text);
      return h('tr', {}, h('th', { scope: 'row' }, r.name), h('td', {}, r.equation), h('td', { class: 'num' }, signed(e.mev.toFixed(2))),
        h('td', { class: 'num' }, signed(`${(e.fraction * 100).toFixed(3)}%`)), h('td', { class: 'num' }, `${e.mev < 0 ? '−' : ''}${scientific(Math.abs(e.joulesPerKg))}`));
    }))];
}
