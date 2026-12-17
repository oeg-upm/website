/**
 * Builds one design into <design>/dist (or --out=…), with --base=/prefix/ when it is served from a sub-folder.
 * A design's build.mjs only calls buildDesign() with its templates module.
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadContent, ROOT } from './content.mjs';
import { pageList, writeSite } from './site.mjs';

export function buildDesign({ dir, name, render, fonts, theme }) {
  const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1];
  const base = arg('base') || '/';
  const out = path.resolve(arg('out') || path.join(dir, 'dist'));
  const t0 = Date.now();
  const content = loadContent({ base });
  const pages = pageList(content);
  const design = { name, theme, fonts, css: ['/assets/site.css'], social: `/images/generated/${name}/social-preview.png` };
  const assets = [[path.join(dir, 'src/styles.css'), 'assets/site.css'], [path.join(ROOT, 'client/oeg.js'), 'assets/oeg.js']];
  if (fs.existsSync(path.join(dir, 'src/main.js'))) assets.push([path.join(dir, 'src/main.js'), 'assets/main.js']);
  if (fs.existsSync(path.join(dir, 'assets'))) assets.push([path.join(dir, 'assets'), 'assets']);
  const n = writeSite({ root: ROOT, out, base, pages, assets, fonts, render: (page) => render(page, content, { base, design }) });
  console.log(`${name}: ${n} pages written to ${path.relative(process.cwd(), out) || '.'} in ${Date.now() - t0} ms (offers open on ${content.today}: ${content.opportunities.filter((o) => o.open).length}).`);
  return { out, pages: n };
}
