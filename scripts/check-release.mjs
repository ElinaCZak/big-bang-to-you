/** Stops a deployment while the Accessibility Statement has no contact address. */
import { readFileSync } from 'node:fs';

const email = /CONTACT_EMAIL = '([^']*)'/.exec(readFileSync('src/site-config.ts', 'utf8'))?.[1] ?? '';
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Not ready to publish: set CONTACT_EMAIL in src/site-config.ts (it will be public).');
  process.exitCode = 1;
}
