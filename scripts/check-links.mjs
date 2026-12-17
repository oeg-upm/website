/**
 * Check every internal link and asset of the built site:  npm run check-links [-- --base=/sub/]
 * --base: the prefix the site was built with (npm run build -- --base=/sub/); links must start with it.
 * Reads all HTML and CSS in dist/, resolves each href/src/srcset and url() to a file, and fails on any that is missing.
 * Files that were already missing on the original website (data/sources/extraction-report.json) are reported, not counted.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(ROOT, 'dist');
const base = ((process.argv.find((a) => a.startsWith('--base=')) || '').split('=')[1] || '/').replace(/\/?$/, '/');
if (!fs.existsSync(dist)) { console.error('dist/ not found: run npm run build first'); process.exit(1); }
const reportFile = path.join(ROOT, 'data/sources/extraction-report.json');
const report = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : {};
const legacy = [...(report.missingFiles || []), ...(report.missingImages || [])].filter((x) => x.startsWith('/')).map((x) => x.replace(/\\/g, ''));
const isLegacy = (url) => legacy.some((x) => decodeURI(url).replace(base, '/').startsWith(x));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(dist);
const exists = (url, from) => {
  let p = url.split('#')[0].split('?')[0];
  if (!p) return true;
  try { p = decodeURIComponent(p); } catch { return false; }
  if (p.startsWith('/')) { if (!p.startsWith(base)) return false; p = '/' + p.slice(base.length); }
  const abs = p.startsWith('/') ? path.join(dist, p) : path.join(path.dirname(from), p);
  return (fs.existsSync(abs) && fs.statSync(abs).isFile()) || fs.existsSync(path.join(abs, 'index.html'));
};
const missing = new Map(); const old = new Set(); let checked = 0;
for (const f of files.filter((x) => /\.(html|css)$/.test(x))) {
  const text = fs.readFileSync(f, 'utf8');
  const urls = [];
  if (f.endsWith('.html')) {
    for (const m of text.matchAll(/\s(?:href|src)="([^"]*)"/g)) urls.push(m[1].replace(/&amp;/g, '&'));
    for (const m of text.matchAll(/\ssrcset="([^"]*)"/g)) urls.push(...m[1].split(',').map((x) => x.trim().split(/\s+/)[0]));
  }
  for (const m of text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) if (!m[1].startsWith('data:')) urls.push(m[1]);
  for (const url of urls) {
    if (/^(https?:)?\/\//.test(url) || /^(mailto|tel|data|javascript):/.test(url) || url.startsWith('#')) continue;
    checked++;
    if (exists(url, f)) continue;
    if (isLegacy(url)) { old.add(url); continue; }
    if (!missing.has(url)) missing.set(url, []);
    missing.get(url).push(path.relative(dist, f));
  }
}
console.log(`${files.filter((x) => x.endsWith('.html')).length} pages, ${checked} internal references checked, ${missing.size} missing; ${old.size} already missing on the original site.`);
for (const [url, from] of [...missing].slice(0, 30)) console.log(`  missing ${url}  (in ${from.length} file(s), e.g. ${from[0]})`);
process.exit(missing.size ? 1 : 0);
