/**
 * Content layer of the OEG website: reads data/*.csv and content/{es,en}/*.md.
 *
 *   data/*.csv              structured records (one row per person, project, offer…; stable `id` column)
 *   content/<lang>/<collection>/<id>.md   long text of a record (front matter: summary, extra fields)
 *   content/<lang>/pages/<id>.md          editorial pages (about, contact, join-us…)
 *
 * loadContent() reads and validates everything and returns one object that every design renders.
 * Nothing here knows about a design: templates only receive plain data and rendered HTML.
 */
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import MarkdownIt from 'markdown-it';
import { parseCsv } from './csv.mjs';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const LANGS = ['es', 'en'];

/** Columns of every CSV file: type checks, required columns and references. Used by the validator too. */
export const SCHEMA = {
  research_areas: { id: 'id', order: 'int', title_es: 'text!', title_en: 'text', image: 'image' },
  projects: { id: 'id', status: ['active', 'completed', ''], order: 'int?', start: 'date', end: 'date', reference: 'text', title_es: 'text', title_en: 'text', image: 'image', website: 'url',
    areas: 'areas', imarina: 'imarina' },
  people: { id: 'id', name: 'text!', group: 'ref:people_groups', order: 'int', role_es: 'text', role_en: 'text', email: 'email', phone: 'text',
    office_es: 'text', office_en: 'text', photo: 'image', title_note_es: 'text',
    orcid: 'orcid', scholar: 'scholar', linkedin: 'linkedin', github: 'github', imarina: 'imarina' },
  people_groups: { id: 'id', order: 'int', label_es: 'text!', label_en: 'text!' },
  // people who were in the group: only their name is shown, in People (column source: where the name was found, for the maintainers)
  former_members: { id: 'id', name: 'text!', source: 'text' },
  technologies: { id: 'id', category: ['technology', 'service', 'methodology', 'linked-data', 'legacy'], order: 'int?', title_es: 'text', title_en: 'text', image: 'image', website: 'url' },
  ontologies: { id: 'id', status: ['active', 'partially-active', 'deprecated', ''], order: 'int?', title_es: 'text', title_en: 'text', image: 'image', website: 'url', repository: 'url' },
  opportunities: { id: 'id', order: 'int?', reference: 'text', deadline: 'date', status: ['', 'open', 'closed'], contact_email: 'email', title_es: 'text', title_en: 'text' },
  news: { id: 'id', kind: ['news', 'past-news', 'press-note'], order: 'int?', date: 'date', date_source: 'text', title_es: 'text', title_en: 'text', image: 'image' },
  events: { id: 'id', order: 'int?', date: 'date', date_source: 'text', title_es: 'text', title_en: 'text', image: 'image' },
  publications: { id: 'id', year: 'year', type: 'text', title: 'text', authors: 'text', venue: 'text', keywords: 'text', doi: 'text', url: 'url', repository_url: 'url', citation: 'text', source: ['', 'oa.upm.es', 'cv-2026', 'scholar'], imarina: 'imarina' },
  theses: { id: 'id', year: 'year', month: 'int?', author: 'text!', title: 'text!', advisors: 'text', institution: 'text', mention: 'text', imarina: 'imarina' },
  software: { id: 'id', year: 'year', title: 'text!', authors: 'text', number: 'text!' },
  organization: { key: 'id', value_es: 'text', value_en: 'text' },
  links: { id: 'id', category: ['social', 'resource', 'member', 'service'], label_es: 'text!', label_en: 'text!', url: 'url!', image: 'image' },
};
/** Collections whose records have Markdown files (content/<lang>/<folder>/<id>.md). */
export const MD_FOLDER = { research_areas: 'research-areas', projects: 'projects', people: 'people', technologies: 'technologies', ontologies: 'ontologies',
  opportunities: 'opportunities', news: 'news', events: 'events' };

export function readCsv(name, root = ROOT) {
  const file = path.join(root, 'data', `${name}.csv`);
  return parseCsv(fs.readFileSync(file, 'utf8'), `data/${name}.csv`);
}
export function readMarkdown(file) {
  if (!fs.existsSync(file)) return null;
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const data = m ? yaml.load(m[1]) || {} : {};
  return { data, body: m ? m[2] : src };
}

// ---------------------------------------------------------------------------
// Markdown rendering
// ---------------------------------------------------------------------------
const md = new MarkdownIt({ html: true, linkify: false, typographer: false, breaks: false });
const defaultLink = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
md.renderer.rules.link_open = (tokens, idx, opts, env, self) => {
  const href = tokens[idx].attrGet('href') || '';
  if (/^https?:\/\//.test(href)) { tokens[idx].attrSet('rel', 'noopener'); }
  return defaultLink(tokens, idx, opts, env, self);
};
/** Markdown -> HTML; site paths (/images, /files, /es/…) get the base prefix; tables can scroll; images load lazily. */
export function renderMarkdown(text, { base = '/' } = {}) {
  let html = md.render(text || '');
  const prefix = base.replace(/\/$/, '');
  if (prefix) html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${prefix}/`);
  html = html.replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"');
  html = html.replace(/<a ([^>]*href="https?:[^"]*"[^>]*)>/g, (m, a) => (/rel=/.test(a) ? m : `<a ${a} rel="noopener">`));
  html = html.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, '</table></div>');
  // every page has its own <h1> (the record's title): headings inside a text start at level 2
  html = html.replace(/<(\/?)h1\b/gi, '<$1h2');
  // inherited markup: images without a description are treated as decorative (no description is invented); empty links are dropped
  html = html.replace(/<img(?![^>]*\balt=)/gi, '<img alt=""').replace(/<a\b[^>]*>\s*<\/a>/gi, '');
  return html;
}
export const stripHtml = (s) => (s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------------------
// Dates (offers): the deadline decides whether an offer is open
// ---------------------------------------------------------------------------
/** Today in Madrid as YYYY-MM-DD (or OEG_TODAY=YYYY-MM-DD to preview another day). */
export function todayInMadrid() {
  if (process.env.OEG_TODAY) return process.env.OEG_TODAY;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
/** Last day an offer accepts applications ("2026-11" = the whole of November). */
export function lastDay(deadline) {
  if (!deadline) return '';
  if (/^\d{4}-\d{2}$/.test(deadline)) { const [y, m] = deadline.split('-').map(Number); return `${deadline}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`; }
  return deadline;
}
export function formatDate(date, lang) {
  if (!date) return '';
  const [y, m, d] = date.split('-').map(Number);
  const opts = d ? { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } : { month: 'long', year: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', opts).format(new Date(Date.UTC(y, m - 1, d || 1)));
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------
/**
 * @param {{root?: string, base?: string, today?: string}} opts
 * @returns the whole site content; every record has `t(field, lang)`, `has(lang)` and `doc[lang]` ({summary, html, data}).
 */
export function loadContent({ root = ROOT, base = '/', today = todayInMadrid() } = {}) {
  const docOf = (folder, id) => Object.fromEntries(LANGS.map((lang) => {
    const f = readMarkdown(path.join(root, 'content', lang, folder, `${id}.md`));
    return [lang, f ? { data: f.data, summary: (f.data.summary || '').trim(), html: renderMarkdown(f.body, { base }), text: stripHtml(md.render(f.body)) } : null];
  }));
  const enrich = (name, rows) => rows.map((r) => {
    const rec = { ...r };
    if (MD_FOLDER[name]) rec.doc = docOf(MD_FOLDER[name], r.id);
    rec.t = (field, lang) => r[`${field}_${lang}`] || '';
    rec.has = (lang) => (name === 'people' ? true : !!(rec.doc?.[lang] || r[`title_${lang}`]));
    if ('order' in r) rec.order = r.order === '' ? Infinity : Number(r.order);
    return rec;
  });
  const byOrder = (a, b) => a.order - b.order || String(a.id).localeCompare(String(b.id));
  const c = {};
  for (const name of Object.keys(SCHEMA)) c[name] = enrich(name, readCsv(name, root));
  for (const name of ['research_areas', 'projects', 'people', 'technologies', 'ontologies', 'opportunities', 'news', 'events']) c[name].sort(byOrder);

  // projects with an end date: current until that day (Madrid time)
  for (const p of c.projects) if (p.end) p.status = p.end >= today ? 'active' : 'completed';
  // offers: open when the deadline (Madrid time) has not passed, unless `status` overrides it
  for (const o of c.opportunities) {
    o.lastDay = lastDay(o.deadline);
    o.open = o.status === 'open' || (o.status !== 'closed' && !!o.lastDay && o.lastDay >= today);
  }
  const groups = c.people_groups.sort((a, b) => a.order - b.order);
  const org = Object.fromEntries(c.organization.map((r) => [r.key, { es: r.value_es, en: r.value_en || r.value_es }]));
  const pages = {};
  for (const lang of LANGS) {
    const dir = path.join(root, 'content', lang, 'pages');
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
      if (!f.endsWith('.md')) continue;
      const id = f.slice(0, -3);
      const p = readMarkdown(path.join(dir, f));
      (pages[id] ||= {})[lang] = { title: p.data.title || '', summary: (p.data.summary || '').trim(), html: renderMarkdown(p.body, { base }), data: p.data };
    }
  }
  return {
    today, base, langs: LANGS,
    org: (key, lang) => org[key]?.[lang] || '',
    areas: c.research_areas,
    projects: c.projects,
    people: c.people,
    groups,
    formerMembers: c.former_members.sort((a, b) => a.name.localeCompare(b.name, 'es')),
    technologies: c.technologies,
    ontologies: c.ontologies,
    opportunities: c.opportunities,
    // newest first; the date of each item and how it was found are in data/news.csv (date, date_source)
    news: c.news.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.order - b.order),
    events: c.events.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.order - b.order),
    publications: c.publications.sort((a, b) => b.year.localeCompare(a.year) || (a.title || a.citation).localeCompare(b.title || b.citation)),
    theses: c.theses.sort((a, b) => b.year.localeCompare(a.year) || (Number(b.month) || 0) - (Number(a.month) || 0)),
    software: c.software.sort((a, b) => b.year.localeCompare(a.year) || a.title.localeCompare(b.title)),
    links: c.links,
    pages,
  };
}
