import './ui/shell';
import { SOURCES, type Source } from './data/sources';
import { byId, h } from './ui/dom';

const list = byId('source-list');
for (const s of Object.values(SOURCES) as Source[]) {
  list.append(h('li', {},
    h('h2', {}, h('a', { href: s.url }, s.title)),
    h('p', {}, s.by),
    h('dl', { class: 'facts facts-long' },
      h('div', {}, h('dt', {}, 'Used for'), h('dd', {}, s.usedFor)),
      h('div', {}, h('dt', {}, 'Licence'), h('dd', {}, s.licence)),
      h('div', {}, h('dt', {}, 'What we checked'), h('dd', {}, s.check)))));
}
