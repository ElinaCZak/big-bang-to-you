import './ui/shell';
import { CONTACT_EMAIL } from './site-config';
import { byId, h } from './ui/dom';

byId('contact').replaceChildren(
  CONTACT_EMAIL
    ? h('a', { href: `mailto:${CONTACT_EMAIL}` }, CONTACT_EMAIL)
    : 'a contact address will be added here before this site is published',
);
