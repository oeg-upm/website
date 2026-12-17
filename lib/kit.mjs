/**
 * Markup pieces that behave the same in every design (their look comes from each design's CSS):
 * document head, language link, "not translated" notice, filters, publication list, offer facts.
 */
import { UI, esc, route, withBase, other } from './site.mjs';
import { formatDate } from './content.mjs';

/** A site-relative URL with the build's base prefix. */
export const u = (base, p) => (/^(https?:|mailto:|#)/.test(p) ? p : withBase(base, p));

/**
 * <head> contents. `design` = { name, css: ['/assets/site.css'], fonts: ['inter'], social: '/images/generated/x/social-preview.png', theme: '#fff' }
 */
export function head(page, { base, design, siteUrl = 'https://oeg.fi.upm.es' }) {
  const lang = page.lang;
  const name = 'Ontology Engineering Group';
  const title = page.type === 'home' ? `${name} (OEG) · UPM` : `${page.title} · OEG`;
  const desc = page.description || UI[lang].tagline;
  const alt = page.alternate;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="${design.theme}">
${page.type === '404' ? '<meta name="robots" content="noindex">' : `<link rel="alternate" hreflang="${lang}" href="${u(base, page.path)}">
<link rel="alternate" hreflang="${other(lang)}" href="${u(base, alt)}">`}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === 'es' ? 'es_ES' : 'en_GB'}">
<meta property="og:image" content="${u(base, design.social)}">
<link rel="icon" href="${u(base, '/images/brand/favicon.png')}" type="image/png">
<link rel="apple-touch-icon" href="${u(base, '/images/brand/apple-touch-icon.png')}">
${design.fonts.map((f) => `<link rel="stylesheet" href="${u(base, `/fonts/${f}/font.css`)}">`).join('\n')}
${design.css.map((c) => `<link rel="stylesheet" href="${u(base, c)}">`).join('\n')}
<script src="${u(base, '/assets/oeg.js')}" defer></script>
${page.type === 'home' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ResearchOrganization', name, alternateName: 'OEG', url: siteUrl,
    parentOrganization: { '@type': 'CollegeOrUniversity', name: 'Universidad Politécnica de Madrid' },
    address: { '@type': 'PostalAddress', streetAddress: 'Avda. Montepríncipe, s/n', addressLocality: 'Boadilla del Monte', postalCode: '28660', addressCountry: 'ES' } })}</script>` : ''}`;
}

/** Link to the same page in the other language. */
export function langLink(page, base, cls = 'lang-switch') {
  const o = other(page.lang);
  return `<a class="${cls}" href="${u(base, page.alternate)}" hreflang="${o}" lang="${o}"><span aria-hidden="true">${o.toUpperCase()}</span><span class="visually-hidden">${UI[page.lang].switchLang}</span></a>`;
}

/** Notice for records whose text only exists in the other language; the text is then marked with its language. */
export function untranslated(page, base, cls = 'notice') {
  if (page.translated !== false) return '';
  const t = UI[page.lang];
  return `<p class="${cls}" role="note">${t.notTranslated} <a href="${u(base, page.alternate)}" hreflang="${other(page.lang)}">${t.readInOther}</a></p>`;
}
/** Wrap content HTML with lang when it is shown in the other language. */
export const prose = (page, cls = 'prose') => `<div class="${cls}"${page.contentLang && page.contentLang !== page.lang ? ` lang="${page.contentLang}"` : ''}>${page.html || ''}</div>`;

/** Text filter (+ optional facets) for a list with id `listId`. */
export function filterBar(lang, listId, { facets = [], placeholder, cls = 'filter', total } = {}) {
  const t = UI[lang];
  const id = `f-${listId}`;
  return `<form class="${cls}" role="search" data-filter-form>
  <label class="visually-hidden" for="${id}">${t.filter}</label>
  <input id="${id}" type="search" data-filter="${listId}" placeholder="${esc(placeholder || t.filterPlaceholder)}" autocomplete="off">
  ${facets.map((f) => `<label class="visually-hidden" for="${id}-${f.name}">${esc(f.label)}</label><select id="${id}-${f.name}" data-facet="${f.name}"><option value="">${esc(f.label)}: ${t.all}</option>${f.options.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>`).join('\n  ')}
  <output class="${cls}__count" data-filter-count data-template="${esc(t.results(0).replace('0', '{n}'))}" aria-live="polite">${total !== undefined ? esc(t.results(total)) : ''}</output>
</form>`;
}

/** One publication per <li>. */
const pubItems = (items, t, cls) => items.map((p) => `<li class="${cls}__item" data-filter-item data-year="${esc(p.year)}" data-type="${esc(p.type)}">
  <span class="${cls}__meta"><span class="${cls}__year">${esc(p.year)}</span> · <span class="${cls}__type">${esc(t.pubTypes[p.type] || p.type)}</span></span>
  ${p.title ? `<span class="${cls}__title">${p.url ? `<a href="${esc(p.url)}" rel="noopener">${esc(p.title)}</a>` : esc(p.title)}</span>`
    : `<span class="${cls}__citation">${esc(p.citation)}${p.url ? ` <a href="${esc(p.url)}" rel="noopener">${t.website}</a>` : ''}</span>`}
  ${p.authors ? `<span class="${cls}__authors">${esc(p.authors)}</span>` : ''}
  ${p.venue ? `<span class="${cls}__venue">${esc(p.venue)}</span>` : ''}
  <span class="${cls}__links">${p.doi ? `<a href="https://doi.org/${esc(p.doi)}" rel="noopener">${t.doi} ${esc(p.doi)}</a>` : ''}${p.repository_url ? `<a href="${esc(p.repository_url)}" rel="noopener">${t.repository}</a>` : ''}</span>
</li>`).join('\n');

const pubSourceNote = (t, cls) => `<p class="${cls}__source">${t.pubSource}</p>`;

/** Grid of years, each with its number of publications, linking to the page of that year. */
export function pubYearIndex(page, base, { current, cls = 'pubs' } = {}) {
  const es = page.lang === 'es';
  return `<nav class="${cls}-years" aria-label="${es ? 'Publicaciones por año' : 'Publications by year'}"><ol>${page.years.map((y) => `<li><a href="${u(base, y.url)}"${y.year === current ? ' aria-current="page"' : ''}><b>${esc(y.year)}</b><span>${y.n}</span></a></li>`).join('')}</ol></nav>`;
}

/** Main publications page: a search over every publication (results appear only while searching) and the index of years. */
export function publicationIndex(page, base, { cls = 'pubs' } = {}) {
  const t = UI[page.lang];
  const es = page.lang === 'es';
  const types = [...new Set(page.items.map((p) => p.type).filter(Boolean))];
  return `<h2 class="${cls}-heading">${es ? 'Por año' : 'By year'}</h2>
${pubYearIndex(page, base, { cls })}
<h2 class="${cls}-heading">${es ? 'Buscar en todas las publicaciones' : 'Search all publications'}</h2>
${filterBar(page.lang, 'publication-list', { placeholder: t.pubSearch, cls: `${cls}-filter`,
    facets: [{ name: 'year', label: t.year, options: page.years.map((y) => ({ value: y.year, label: y.year })) }, { name: 'type', label: t.type, options: types.map((ty) => ({ value: ty, label: t.pubTypes[ty] || ty })) }] })}
<ol class="${cls}" id="publication-list" data-search-only>${pubItems(page.items, t, cls)}</ol>
<p class="${cls}__empty" data-filter-empty hidden>${t.noResults}</p>
${pubSourceNote(t, cls)}`;
}

/** Page of one year: the other years, then the publications of that year with a search and a type filter. */
export function publicationYear(page, base, { cls = 'pubs' } = {}) {
  const t = UI[page.lang];
  const types = [...new Set(page.items.map((p) => p.type).filter(Boolean))];
  return `${pubYearIndex(page, base, { current: page.year, cls })}
${filterBar(page.lang, 'publication-list', { placeholder: t.pubSearch, total: page.items.length, cls: `${cls}-filter`,
    facets: types.length > 1 ? [{ name: 'type', label: t.type, options: types.map((ty) => ({ value: ty, label: t.pubTypes[ty] || ty })) }] : [] })}
<ol class="${cls}" id="publication-list">${pubItems(page.items, t, cls)}</ol>
<p class="${cls}__empty" data-filter-empty hidden>${t.noResults}</p>
${pubSourceNote(t, cls)}`;
}

/** Publications with search, year and type filters, as one list (used by the designs that keep a single page). */
export function publications(page, base, { cls = 'pubs', limitNote = true } = {}) {
  const t = UI[page.lang];
  const items = page.items;
  const years = [...new Set(items.map((p) => p.year).filter(Boolean))].sort().reverse();
  const types = [...new Set(items.map((p) => p.type).filter(Boolean))];
  const list = pubItems(items, t, cls);
  return `${filterBar(page.lang, 'publication-list', { placeholder: t.pubSearch, total: items.length, cls: `${cls}-filter`,
    facets: [{ name: 'year', label: t.year, options: years.map((y) => ({ value: y, label: y })) }, { name: 'type', label: t.type, options: types.map((ty) => ({ value: ty, label: t.pubTypes[ty] || ty })) }] })}
<ol class="${cls}" id="publication-list">${list}</ol>
<p class="${cls}__empty" data-filter-empty hidden>${t.noResults}</p>
${limitNote ? pubSourceNote(t, cls) : ''}`;
}

/** Deadline label of an offer. */
export const deadlineLabel = (o, lang) => (o.deadline ? `${UI[lang].deadline}: ${formatDate(o.deadline, lang)}` : '');
/** Attributes that let the client script close an offer whose deadline passes after the build. */
export const offerAttrs = (o) => (o.lastDay ? ` data-deadline="${o.lastDay}"` : '');

/** Address lines from organization.csv. */
export function address(c, lang) {
  return ['name', 'lab', 'school', 'university', 'street', 'city'].map((k) => c.org(k, lang)).filter(Boolean);
}
/** OpenStreetMap search for the address (the address itself comes from the original contact page). */
export const mapUrl = (c) => `https://www.openstreetmap.org/search?query=${encodeURIComponent('Escuela Técnica Superior de Ingenieros Informáticos, Boadilla del Monte')}`;
export { route, esc, UI };
