/**
 * Checks the shared content before any design is built:
 *  - every CSV file parses (quotes, commas, line breaks) and has exactly the expected columns;
 *  - values have the right type (ids, numbers, dates, e-mails, URLs, allowed values) and ids are unique;
 *  - references exist (people.group -> people_groups.csv, image paths -> images/, documents -> documents/);
 *  - every Markdown file belongs to a record, its front matter parses, and its internal links point to real pages.
 *
 *   node scripts/validate.mjs  (npm run validate)          (exit code 1 when there are errors)
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SCHEMA, MD_FOLDER, LANGS, readCsv, readMarkdown } from '../lib/content.mjs';
import { pageList } from '../lib/site.mjs';
import { loadContent } from '../lib/content.mjs';

export function validate(root = ROOT) {
  const errors = []; const warnings = [];
  const err = (file, line, msg) => errors.push(`${file}${line ? ':' + line : ''}  ${msg}`);
  const warn = (file, line, msg) => warnings.push(`${file}${line ? ':' + line : ''}  ${msg}`);
  const tables = {};
  for (const [name, cols] of Object.entries(SCHEMA)) {
    const file = `data/${name}.csv`;
    if (!fs.existsSync(path.join(root, file))) { err(file, 0, 'file is missing'); continue; }
    const raw = fs.readFileSync(path.join(root, file));
    if (raw.toString('utf8').includes('�')) err(file, 0, 'is not valid UTF-8 (save it as "CSV UTF-8")');
    let rows;
    try { rows = readCsv(name, root); } catch (e) { err(file, 0, e.message); continue; }
    tables[name] = rows;
    const expected = Object.keys(cols);
    const missing = expected.filter((c) => !rows.header.includes(c));
    const extra = rows.header.filter((c) => !expected.includes(c));
    if (missing.length) err(file, 1, `missing column(s): ${missing.join(', ')}`);
    if (extra.length) err(file, 1, `unknown column(s): ${extra.join(', ')} (expected: ${expected.join(', ')})`);
    const seen = new Map();
    for (const r of rows) {
      for (const [col, type] of Object.entries(cols)) {
        const v = r[col] ?? '';
        const bad = (msg) => err(file, r.__line, `${col} = "${v}": ${msg}`);
        if (Array.isArray(type)) { if (!type.includes(v)) bad(`must be one of: ${type.map((t) => t || '(empty)').join(', ')}`); continue; }
        const required = type.endsWith('!') || type === 'id' || type === 'int';
        const t = type.replace(/[!?]$/, '');
        if (!v) { if (required) bad('is required'); continue; }
        if (t === 'id' && !/^[a-z0-9][a-z0-9_-]*$/.test(v)) bad('use lower-case letters, digits and "-" only');
        if (t === 'int' && !/^-?\d+$/.test(v)) bad('must be a whole number');
        if (t === 'year' && !/^\d{4}$/.test(v)) bad('must be a year (YYYY)');
        if (t === 'date' && !/^\d{4}-\d{2}(-\d{2})?$/.test(v)) bad('must be a date YYYY-MM-DD (or YYYY-MM when the day is unknown)');
        if (t === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) bad('is not an e-mail address');
        if (t === 'url' && !/^(https?:\/\/|\/files\/)/.test(v)) bad('must start with http://, https:// or /files/');
        // personal profiles (people.csv): the ORCID iD alone, and the full addresses of the Google Scholar and LinkedIn profiles
        if (t === 'orcid' && !/^(https:\/\/orcid\.org\/)?\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(v)) bad('must be an ORCID iD such as 0000-0002-1825-0097');
        if (t === 'scholar' && !/^https:\/\/scholar\.google\.[a-z.]+\/citations\?(.*&)?user=[\w-]+/.test(v)) bad('must be the address of a Google Scholar profile (https://scholar.google.com/citations?user=…)');
        if (t === 'linkedin' && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^/?#\s]+\/?$/.test(v)) bad('must be the address of a LinkedIn profile (https://www.linkedin.com/in/…)');
        if (t === 'github' && !/^(https:\/\/github\.com\/)?[A-Za-z0-9][A-Za-z0-9-]{0,38}\/?$/.test(v)) bad('must be a GitHub user name, or the address of the profile (https://github.com/name)');
        // the iMarina ID is the number at the end of the item's address in the UPM Portal Científico (…/ipublic/researcher/310706)
        if (t === 'imarina' && !/^\d+$/.test(v)) bad('must be the iMarina ID (only digits), as in the address of the UPM Portal Científico');
        if (t === 'areas' && !/^[a-z0-9-]+(;[a-z0-9-]+)*$/.test(v)) bad('must be research-area ids from research_areas.csv separated by ";" (e.g. semantic-web;ontological-engineering)');
        if (t === 'image') {
          if (!/^\/images\//.test(v)) bad('must start with /images/ (files in images/)');
          else if (!fs.existsSync(path.join(root, 'images', v.slice(8)))) bad('file not found in images/');
        }
      }
      const key = r.id ?? r.key;
      if (seen.has(key)) err(file, r.__line, `id "${key}" is used twice (also line ${seen.get(key)})`);
      seen.set(key, r.__line);
      if (/^\/files\//.test(r.url || '') && !fs.existsSync(path.join(root, 'documents', r.url.slice(7)))) err(file, r.__line, `url ${r.url}: file not found in documents/`);
    }
  }
  // references
  const groups = new Set((tables.people_groups || []).map((g) => g.id));
  // a former member cannot also be a current one: compared by name, without accents, case or hyphens
  const plain = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  const current = new Map((tables.people || []).map((p) => [plain(p.name), p.id]));
  for (const f of tables.former_members || []) if (current.has(plain(f.name))) err('data/former_members.csv', f.__line, `${f.name} is in data/people.csv (${current.get(plain(f.name))}): remove one of the two`);
  const areaIds = new Set((tables.research_areas || []).map((a) => a.id));
  for (const p of tables.projects || []) for (const a of (p.areas || '').split(';').filter(Boolean)) if (!areaIds.has(a)) err('data/projects.csv', p.__line, `areas: "${a}" is not in research_areas.csv (${[...areaIds].join(', ')})`);
  for (const p of tables.people || []) if (!groups.has(p.group)) err('data/people.csv', p.__line, `group "${p.group}" is not in people_groups.csv`);
  for (const [name, folder] of Object.entries(MD_FOLDER)) {
    const ids = new Set((tables[name] || []).map((r) => r.id));
    for (const lang of LANGS) {
      const dir = path.join(root, 'content', lang, folder);
      for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
        if (!f.endsWith('.md')) continue;
        if (!ids.has(f.slice(0, -3))) err(`content/${lang}/${folder}/${f}`, 0, `no row with id "${f.slice(0, -3)}" in data/${name}.csv (rename the file or add the row)`);
      }
    }
    for (const r of tables[name] || []) {
      if (name === 'people') continue; // a profile text is optional
      if (!LANGS.some((l) => fs.existsSync(path.join(root, 'content', l, folder, `${r.id}.md`)))) warn(`data/${name}.csv`, r.__line, `"${r.id}" has no text in content/es/${folder}/ or content/en/${folder}/`);
    }
  }
  // Markdown: front matter, files and internal links
  let pages = null;
  try { pages = new Set(pageList(loadContent({ root })).map((p) => p.path)); } catch (e) { err('content', 0, `cannot be loaded: ${e.message}`); }
  for (const lang of LANGS) {
    const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
    for (const file of walk(path.join(root, 'content', lang)).filter((f) => f.endsWith('.md'))) {
      const rel = path.relative(root, file);
      let doc;
      try { doc = readMarkdown(file); } catch (e) { err(rel, 0, `front matter: ${e.message.split('\n')[0]}`); continue; }
      if (doc.data.summary !== undefined && typeof doc.data.summary !== 'string') err(rel, 0, 'summary must be text');
      if (doc.data.requirements !== undefined && !Array.isArray(doc.data.requirements)) err(rel, 0, 'requirements must be a list ("- item" lines)');
      for (const m of doc.body.matchAll(/(?:\]\(|href="|src=")(\/[^)"#\s]*)/g)) {
        const u = decodeURI(m[1]);
        const line = doc.body.slice(0, m.index).split('\n').length;
        if (u.startsWith('/images/')) { if (!fs.existsSync(path.join(root, 'images', u.slice(8)))) warn(rel, line, `image not found: ${u}`); }
        else if (u.startsWith('/files/')) { if (!fs.existsSync(path.join(root, 'documents', u.slice(7)))) warn(rel, line, `document not found: ${u}`); }
        else if (/^\/(es|en)(\/|$)/.test(u) && pages && !pages.has(u.endsWith('/') ? u : u + '/')) err(rel, line, `link to a page that does not exist: ${u}`);
      }
    }
  }
  return { errors, warnings, tables };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { errors, warnings, tables } = validate();
  const rows = Object.values(tables).reduce((n, t) => n + t.length, 0);
  if (warnings.length) {
    console.log(`Warnings (${warnings.length}):`);
    warnings.slice(0, process.argv.includes('--all') ? Infinity : 15).forEach((w) => console.log('  ' + w));
    if (warnings.length > 15 && !process.argv.includes('--all')) console.log(`  … ${warnings.length - 15} more (--all)`);
  }
  if (errors.length) { console.error(`\nErrors (${errors.length}):`); errors.forEach((e) => console.error('  ' + e)); console.error(`\nValidation failed.`); process.exit(1); }
  console.log(`Content is valid: ${Object.keys(tables).length} CSV files (${rows} rows) and their Markdown files.`);
}
