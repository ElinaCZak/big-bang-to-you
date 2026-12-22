/** Opens every source link and every outside link in the pages. Usage: npm run check:links */
import { readFileSync, readdirSync } from 'node:fs';

const files = ['src/data/sources.ts', 'vite.config.ts', ...readdirSync('.').filter((f) => f.endsWith('.html'))];
const urls = new Set(files.flatMap((f) => readFileSync(f, 'utf8').match(/https:\/\/[^\s'"`<>]+/g) ?? []));

// These publishers refuse automated visits (HTTP 403), so confirm that the DOI is
// registered with the expected title instead.
const viaCrossref = { '10.1098/rsta.2019.0301': 'a century of progress', '10.1119/1.17828': 'highest mean binding energy' };

async function check(url) {
  const doi = Object.keys(viaCrossref).find((d) => url.endsWith(d));
  const target = doi ? `https://api.crossref.org/works/${doi}` : url;
  try {
    const r = await fetch(target, { headers: { 'user-agent': 'Mozilla/5.0 (link check)' }, signal: AbortSignal.timeout(40_000) });
    const ok = r.ok && (!doi || (await r.text()).includes(viaCrossref[doi]));
    return { url, ok, note: doi ? 'DOI record' : String(r.status) };
  } catch (e) {
    return { url, ok: false, note: String(e.cause?.code ?? e.name) };
  }
}

const results = await Promise.all([...urls].map(check));
for (const r of results) console.log(r.ok ? 'ok  ' : 'FAIL', r.note.padEnd(10), r.url);
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
