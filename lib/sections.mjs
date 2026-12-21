/**
 * Composition of the inner pages from a design's components.
 * A design passes an object C with its own markup functions:
 *   C.header(page, {kicker, lead})          page title block
 *   C.detailHeader(page, {kicker, image, meta, art})
 *   C.section(title, html, {id, more})      titled block
 *   C.cards(cards, {variant})               list of record cards (cards from site.card())
 *   C.areas(cards)                          research areas
 *   C.people(persons)                       grid/list of people (site.person())
 *   C.profile(person)                       profile header of a person
 *   C.offer(offer, {featured})              an open offer;  C.offerRow(offer) archived offer
 *   C.noOffers()                            message when nothing is open
 *   C.facts(rows)                           definition list [[label, html], …]
 *   C.contact(info)                         address / e-mail / map block
 *   C.tiles(tiles)                          links to sub-sections [{title, text, url, count}]
 *   C.wrap(page, body)                      optional: wraps the composed body (e.g. two-column article)
 * Any page type can be replaced entirely by C.pages[type](page).
 */
import { UI, esc, route, other, card } from './site.mjs';
import { u, untranslated, prose, filterBar, publications, publicationIndex, publicationYear, pubYearIndex, address, mapUrl } from './kit.mjs';
import { formatDate } from './content.mjs';

export const areaArt = (design, id) => `/images/generated/${design?.name || design}/area-${id}.svg`;

/** Professors are listed by position, from their Spanish job title (role_es in data/people.csv). */
const RANKS = [
  { id: 'catedraticos', re: /^Catedr/i, es: 'Catedráticos de universidad', en: 'Full professors' },
  { id: 'titulares', re: /^Titular/i, es: 'Titulares de universidad', en: 'Tenured associate professors' },
  { id: 'permanentes-laborales', re: /Permanente Laboral/i, es: 'Profesores permanentes laborales', en: 'Permanent associate professors' },
  { id: 'ayudantes-doctores', re: /Ayudante Doctor/i, es: 'Profesores ayudantes doctores', en: 'Assistant professors' },
];

export function composePage(page, c, C, { base, design }) {
  if (C.pages?.[page.type]) return C.pages[page.type](page);
  const t = UI[page.lang];
  const L = page.lang;
  const P = (html) => (html ? `<div class="prose">${html}</div>` : '');
  const wrap = C.wrap || ((p, b) => b);
  const search = (id, n) => filterBar(L, id, { total: n });
  // professors in subgroups by position; anyone whose title matches none goes in a last subgroup with no heading
  const byRank = (list) => {
    const rank = (p) => RANKS.findIndex((r) => r.re.test(p.rec.role_es || ''));
    const parts = [...RANKS.map((r, i) => ({ ...r, people: list.filter((p) => rank(p) === i) })), { people: list.filter((p) => rank(p) < 0) }];
    return parts.filter((r) => r.people.length).map((r) => `<div data-filter-group>${r.id ? `<h3 class="block__sub" id="${r.id}">${esc(r[L])}</h3>` : ''}${C.people(r.people)}</div>`).join('');
  };
  // research areas of a project (column areas of data/projects.csv), as links to the area pages
  const areasOf = (r) => (r.areas || '').split(';').filter(Boolean).map((id) => c.areas.find((a) => a.id === id)).filter(Boolean);
  const projectAreas = (r) => { const as = areasOf(r); return as.length ? [[t.researchAreas, as.map((a) => `<a class="tag tag--area" href="${u(base, route(L, 'research', a.id))}">${esc(a.t('title', L) || a.t('title', other(L)))}</a>`).join(' ')]] : []; };
  // projects tagged with an area: current ones first, then the rest by date
  const areaProjects = (id) => {
    const ps = c.projects.filter((p) => p.has(L) && areasOf(p).some((a) => a.id === id));
    if (!ps.length) return '';
    const now = ps.filter((p) => p.status === 'active'); const rest = ps.filter((p) => p.status !== 'active');
    return C.section(t.titles.projects, `${now.length ? C.cards(now.map((r) => card(c, r, 'projects', L)), { variant: 'compact' }) : ''}${rest.length ? C.cards(rest.map((r) => card(c, r, 'projects', L)), { variant: 'compact' }) : ''}`, { id: 'projects' });
  };
  const listWithFilter = (id, cards, opts) => `${search(id, cards.length)}<div id="${id}">${C.cards(cards, opts)}</div><p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>`;

  switch (page.type) {
    case 'about': {
      const p = page.page;
      return wrap(page, `${C.header(page, { kicker: t.upm })}
${p ? P(p.html) : ''}
${page.awards ? C.section(page.awards.title || t.awards, P(page.awards.html), { id: 'awards' }) : ''}
${page.standardization ? C.section(page.standardization.title || t.standardization, P(page.standardization.html), { id: 'standardization' }) : ''}`);
    }
    case 'research':
      return wrap(page, `${C.header(page, { kicker: t.whatWeDo })}${C.areas(page.items)}`);
    case 'area': {
      const others = c.areas.filter((a) => a.id !== page.record.id);
      return wrap(page, `${C.detailHeader(page, { kicker: t.titles.research, art: areaArt(design, page.record.id), image: page.record.image })}
${untranslated(page, base)}${prose(page)}
${areaProjects(page.record.id)}
${C.section(t.researchAreas, C.tiles(others.map((a) => ({ title: a.t('title', L) || a.t('title', other(L)), url: route(L, 'research', a.id), art: areaArt(design, a.id) }))), { id: 'other-areas' })}`);
    }
    case 'projects':
      return wrap(page, `${C.header(page, { kicker: t.activity })}
${C.section(t.currentProjects, C.cards(page.active, { variant: 'feature' }), { id: 'current' })}
${page.other?.length ? C.section(t.otherProjects, C.cards(page.other, { variant: 'compact' }), { id: 'other' }) : ''}
${C.section(t.completedProjects, listWithFilter('completed-list', page.completed, { variant: 'compact' }), { id: 'completed' })}`);
    case 'project': {
      const r = page.record;
      return wrap(page, `${C.detailHeader(page, { kicker: r.status ? `${t.titles.projects} · ${t.status[r.status]}` : t.titles.projects, image: r.image, meta: [...(r.website ? [[t.website, `<a href="${esc(r.website)}" rel="noopener">${esc(r.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`]] : []), ...projectAreas(r)] })}
${untranslated(page, base)}${prose(page)}`);
    }
    case 'people': {
      // former members: those of the "antiguos-miembros" group (they keep their page) and the names in data/former_members.csv
      const FORMER = 'antiguos-miembros';
      const current = c.people.filter((p) => p.group !== FORMER);
      const former = [...page.groups.filter((g) => g.id === FORMER).flatMap((g) => g.people.map((p) => ({ name: p.name, url: p.url }))), ...c.formerMembers.map((f) => ({ name: f.name }))]
        .sort((a, b) => a.name.localeCompare(b.name, 'es'));
      return wrap(page, `${C.header(page, { kicker: t.team, lead: t.peopleCount(current.length) })}
${filterBar(L, 'people-list', { total: current.length })}
<div id="people-list">${page.groups.filter((g) => g.id !== FORMER).map((g) => `<div data-filter-group>${C.section(g.label, g.id === 'profesores' ? byRank(g.people) : C.people(g.people), { id: g.id })}</div>`).join('\n')}
${former.length ? `<div data-filter-group>${C.section(t.formerMembers, `<ul class="former">${former.map((f) => `<li data-filter-item>${f.url ? `<a href="${u(base, f.url)}">${esc(f.name)}</a>` : esc(f.name)}</li>`).join('')}</ul>`, { id: 'former-members' })}</div>` : ''}</div>
<p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>`);
    }
    case 'person':
      return wrap(page, `${C.profile(page.person)}${page.html ? `${untranslated(page, base)}${prose(page)}` : ''}`);
    case 'results': {
      const es = L === 'es';
      const techs = c.technologies.filter((x) => x.has(L));
      const onts = c.ontologies.filter((x) => x.has(L));
      const cats = Object.entries(t.categories).map(([id, label]) => ({ id, label, n: techs.filter((x) => x.category === id).length })).filter((g) => g.n);
      const years = [...new Set(c.publications.map((p) => p.year).filter(Boolean))].sort();
      const perYear = years.map((y) => ({ y, n: c.publications.filter((p) => p.year === y).length }));
      const max = Math.max(...perYear.map((x) => x.n));
      const more = (href, label) => `<p class="showcase__more"><a href="${u(base, href)}">${label} →</a></p>`;
      const head = (title, href) => `<h2 class="showcase__title"><a href="${u(base, href)}">${esc(title)}</a></h2>`;
      return wrap(page, `${C.header(page, { kicker: t.activity })}
<div class="showcase">
  <section class="showcase__card showcase__card--tech">
    ${head(t.titles.technologies, route(L, 'technologies'))}
    <p class="showcase__text">${es ? 'Herramientas, servicios, metodologías y conjuntos de datos enlazados desarrollados por el grupo.' : 'Tools, services, methodologies and linked datasets developed by the group.'}</p>
    <ul class="showcase__chips">${cats.map((g) => `<li><a href="${u(base, route(L, 'technologies'))}#${g.id}">${esc(g.label)}</a></li>`).join('')}</ul>
    ${more(route(L, 'technologies'), es ? 'Ver todas' : 'See all')}
  </section>
  <section class="showcase__card showcase__card--onto">
    ${head(t.titles.ontologies, route(L, 'ontologies'))}
    <p class="showcase__text">${es ? 'Ontologías y vocabularios publicados por el grupo.' : 'Ontologies and vocabularies published by the group.'}</p>
    <ul class="showcase__names">${onts.slice(0, 6).map((x) => `<li><a href="${u(base, route(L, 'ontologies', x.id))}">${esc(x.t('title', L))}</a></li>`).join('')}</ul>
    ${more(route(L, 'ontologies'), es ? 'Ver todas' : 'See all')}
  </section>
  <section class="showcase__card showcase__card--pubs">
    ${head(t.titles.publications, route(L, 'publications'))}
    <p class="showcase__text">${es ? `Artículos, congresos y capítulos del grupo, de ${years[0]} a ${years[years.length - 1]}. Cada barra es un año.` : `Articles, conference papers and chapters by the group, from ${years[0]} to ${years[years.length - 1]}. Each bar is a year.`}</p>
    <ol class="showcase__bars" aria-label="${es ? 'Publicaciones por año' : 'Publications by year'}">${perYear.map((x) => `<li style="--h:${Math.max(4, Math.round((x.n / max) * 100))}%"><a href="${u(base, route(L, 'publications', x.y))}" title="${x.y}: ${x.n}"><span class="visually-hidden">${x.y}: ${x.n}</span></a></li>`).join('')}</ol>
    <p class="showcase__axis"><span>${years[0]}</span><span>${years[years.length - 1]}</span></p>
    ${more(route(L, 'publications'), es ? 'Ver por año' : 'Browse by year')}
  </section>
</div>
<ul class="showcase__also">
  <li><a href="${u(base, route(L, 'results', 'theses'))}"><b>${esc(t.titles.theses)}</b><span>${es ? 'Tesis defendidas en el grupo desde 2012' : 'Theses defended in the group since 2012'}</span></a></li>
  <li><a href="${u(base, route(L, 'results', 'software'))}"><b>${esc(t.titles.software)}</b><span>${es ? 'Software registrado en la propiedad intelectual' : 'Software in the intellectual property register'}</span></a></li>
  <li><a href="${u(base, route(L, 'about'))}#standardization"><b>${esc(t.standardization)}</b><span>${es ? 'Comités y grupos de trabajo (W3C, ISO, AENOR…)' : 'Committees and working groups (W3C, ISO, AENOR…)'}</span></a></li>
</ul>`);
    }
    case 'theses': {
      const es = L === 'es';
      const M = es ? ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const mention = (m) => [m.includes('international') ? (es ? 'Mención internacional' : 'International mention') : '', m.includes('european') ? (es ? 'Mención europea' : 'European mention') : '', m.includes('award') ? (es ? 'Premio extraordinario' : 'Outstanding thesis award') : ''].filter(Boolean);
      return wrap(page, `${C.header(page, { kicker: t.titles.results, lead: es ? 'Tesis doctorales dirigidas o codirigidas por miembros del OEG, de la más reciente a la más antigua.' : 'Doctoral theses supervised or co-supervised by OEG members, newest first.' })}
${filterBar(L, 'theses-list', { total: page.items.length })}
<ol class="theses" id="theses-list">${page.items.map((x) => `<li class="theses__item" data-filter-item>
  <span class="theses__date">${x.month ? `${M[x.month - 1]} ` : ''}${esc(x.year)}</span>
  <span class="theses__title" lang="${/[áéíóúñ]|\b(de|la|el|para|del|los|las|y)\b/i.test(x.title) ? 'es' : 'en'}">${esc(x.title)}</span>
  <span class="theses__author">${esc(x.author)}</span>
  <span class="theses__meta">${x.advisors ? `${es ? 'Dirección' : 'Supervised by'}: ${esc(x.advisors)}` : ''}${x.institution ? `${x.advisors ? ' · ' : ''}${esc(x.institution)}` : ''}</span>
  ${mention(x.mention).map((m) => `<span class="tag">${m}</span>`).join(' ')}
</li>`).join('\n')}</ol>
<p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>`);
    }
    case 'software': {
      const es = L === 'es';
      // the registered program links to its technology page when the names match ("OOPS! Ontology Pitfall Scanner" → OOPS!, "MARiMba v2.0" → Marimba)
      const tech = (title) => {
        const k = title.toLowerCase().split(/[:(]/)[0].replace(/\s+v?\d[\d.]*$/, '').trim();
        return c.technologies.find((x) => [x.t('title', 'es'), x.t('title', 'en'), x.id].some((v) => { const n = (v || '').toLowerCase().split(/[:(–]| - /)[0].trim(); return n.length > 3 && (n === k || k.startsWith(`${n} `)); }));
      };
      return wrap(page, `${C.header(page, { kicker: t.titles.results, lead: es ? 'Programas desarrollados por el grupo e inscritos en el Registro de la Propiedad Intelectual, del más reciente al más antiguo.' : 'Software developed by the group and entered in the Intellectual Property Register, newest first.' })}
${filterBar(L, 'software-list', { total: page.items.length })}
<ol class="theses" id="software-list">${page.items.map((x) => { const tk = tech(x.title); return `<li class="theses__item" data-filter-item>
  <span class="theses__date">${esc(x.year)}</span>
  <span class="theses__title">${tk ? `<a href="${u(base, route(L, 'technologies', tk.id))}">${esc(x.title)}</a>` : esc(x.title)}</span>
  <span class="theses__author">${esc(x.authors)}</span>
  <span class="theses__meta">${es ? 'Nº de solicitud' : 'Application no.'} ${esc(x.number)}</span>
</li>`; }).join('\n')}</ol>
<p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>`);
    }
    case 'technologies':
      return wrap(page, `${C.header(page, { kicker: t.titles.results })}
${filterBar(L, 'tech-list', { total: page.categories.reduce((n, g) => n + g.items.length, 0) })}
<div id="tech-list">${page.categories.map((g) => `<div data-filter-group>${C.section(g.label, C.cards(g.items, { variant: g.id === 'legacy' ? 'compact' : 'default' }), { id: g.id })}</div>`).join('\n')}</div>
<p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>`);
    case 'ontologies':
      return wrap(page, `${C.header(page, { kicker: t.titles.results })}
${filterBar(L, 'ontology-list', { total: page.groups.reduce((n, g) => n + g.items.length, 0) })}
<div id="ontology-list">${page.groups.map((g) => `<div data-filter-group>${C.section(g.label, C.cards(g.items, { variant: g.id === 'deprecated' ? 'compact' : 'default' }), { id: g.id })}</div>`).join('\n')}</div>
<p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>`);
    case 'technology': case 'ontology': {
      const r = page.record;
      const isOnt = page.type === 'ontology';
      const kicker = isOnt ? (r.status && t.ontologyStatus[r.status] ? `${t.titles.ontologies} · ${t.ontologyStatus[r.status]}` : t.titles.ontologies) : t.categories[r.category] || t.titles.technologies;
      const link = (href) => `<a href="${esc(href)}" rel="noopener">${esc(href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`;
      const meta = [...(r.website ? [[t.website, link(r.website)]] : []), ...(isOnt && r.repository ? [[t.sourceRepository, link(r.repository)]] : [])];
      return wrap(page, `${C.detailHeader(page, { kicker, image: r.image, meta })}
${untranslated(page, base)}${prose(page)}`);
    }
    case 'publications':
      return wrap(page, `${C.header(page, { kicker: t.titles.results })}${page.page ? P(page.page.html) : ''}${publicationIndex(page, base)}`);
    case 'publications-year':
      return wrap(page, `${C.header(page, { kicker: `<a href="${u(base, route(L, 'publications'))}">${t.titles.publications}</a>`, lead: `${page.items.length} ${L === 'es' ? (page.items.length === 1 ? 'publicación' : 'publicaciones') : (page.items.length === 1 ? 'publication' : 'publications')}` })}${publicationYear(page, base)}`);
    case 'opportunities': {
      // two columns: how to join on the left, the open offers and the latest previous ones on the right
      const j = page.page;
      const es = L === 'es';
      const recent = page.archive.slice(0, 5);
      return `<div class="split">
  <section class="split__main">${C.header(page, { kicker: t.joinText })}${j ? P(j.html) : ''}</section>
  <aside class="split__side">
    ${C.section(t.openPositions, `<div data-open-list="#none-open">${page.open.map((o) => C.offer(o)).join('\n')}</div><div id="none-open" ${page.open.length ? 'hidden' : ''}>${C.noOffers()}</div>`, { id: 'open' })}
    ${C.section(t.archive, `<ul class="offer-archive offer-archive--short">${recent.map((o) => C.offerRow(o)).join('\n')}</ul>
    <p class="split__more"><a href="${u(base, route(L, 'opportunities', 'archive'))}">${es ? `Ver todas las ofertas publicadas (${page.archive.length + page.open.length})` : `See all published offers (${page.archive.length + page.open.length})`} →</a></p>`, { id: 'archive' })}
  </aside>
</div>`;
    }
    case 'opportunities-archive':
      return wrap(page, `${C.header(page, { kicker: `<a href="${u(base, route(L, 'opportunities'))}">${t.titles.opportunities}</a>` })}
${search('archive-list', page.items.length)}<ul id="archive-list" class="offer-archive">${page.items.map((o) => C.offerRow(o)).join('\n')}</ul><p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>`);
    case 'opportunity': {
      const o = page.offer;
      const facts = [[t.deadline, o.deadline ? formatDate(o.deadline, L) : '—'], ...(o.reference ? [[t.reference, esc(o.reference)]] : []),
        ...(o.requirements.length ? [[t.requirements, `<ul>${o.requirements.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`]] : []),
        [t.applyBy, `<a href="mailto:${esc(o.email)}">${esc(o.email)}</a>`]];
      return wrap(page, `${C.detailHeader(page, { kicker: `${t.titles.opportunities} · <span data-open-label data-closed-text="${t.closed}">${o.open ? t.open : t.closed}</span>`, meta: [], offer: o })}
${C.facts(facts)}
${untranslated(page, base)}${prose(page)}`);
    }
    case 'news': {
      const es = L === 'es';
      return wrap(page, `${C.header(page, { kicker: t.activity })}
<h2 class="pubs-heading">${es ? 'Por año' : 'By year'}</h2>
${pubYearIndex(page, base)}
<h2 class="pubs-heading">${es ? 'Buscar en todas las noticias y eventos' : 'Search all news and events'}</h2>
${filterBar(L, 'news-list', { cls: 'pubs-filter', facets: [{ name: 'kind', label: es ? 'Tipo' : 'Type', options: [{ value: 'news', label: t.newsTag }, { value: 'event', label: t.eventTag }] }] })}
<div id="news-list" data-search-only>${C.cards(page.items)}</div><p class="filter-empty" data-filter-empty hidden>${t.noResults}</p>
<h2 class="pubs-heading">${es ? 'Lo más reciente' : 'Latest'}</h2>
${C.cards(page.items.slice(0, 3), { variant: 'compact' })}`);
    }
    case 'news-year':
      return wrap(page, `${C.header(page, { kicker: `<a href="${u(base, route(L, 'news'))}">${t.titles.newsEvents}</a>`, lead: `${page.items.length} ${L === 'es' ? (page.items.length === 1 ? 'entrada' : 'entradas') : (page.items.length === 1 ? 'item' : 'items')}` })}
${pubYearIndex(page, base, { current: page.year })}
${listWithFilter('news-list', page.items, {})}`);
    case 'news-item':
      return wrap(page, `<div class="story">${C.detailHeader(page, { kicker: `<a href="${u(base, route(L, 'news'))}">${t.titles.newsEvents}</a> · ${t.newsTag}`, photo: page.record.image })}${untranslated(page, base)}${prose(page)}</div>`);
    case 'events':
      return wrap(page, `${C.header(page, { kicker: t.nav.news })}${listWithFilter('event-list', page.items, {})}`);
    case 'event':
      return wrap(page, `<div class="story">${C.detailHeader(page, { kicker: `<a href="${u(base, route(L, 'news'))}">${t.titles.newsEvents}</a> · ${t.eventTag}`, photo: page.record.image })}${untranslated(page, base)}${prose(page)}</div>`);
    case 'contact': {
      // one screen: address and links, how to get here, campus map
      const es = L === 'es';
      const map = c.org('campus_map', L);
      const email = c.org('jobs_email', L);
      return `<div class="visit">
  <section class="visit__col">${C.header(page, { kicker: t.where })}
    <address class="visit__address">${address(c, L).map(esc).join('<br>')}</address>
    <p class="visit__links"><a href="mailto:${esc(email)}">${esc(email)}</a><br><a href="${esc(mapUrl(c))}" rel="noopener">${t.map}</a></p>
    <ul class="link-list link-list--inline">${c.links.filter((l) => l.category === 'social').map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s[`label_${L}`])}</a></li>`).join('')}</ul>
  </section>
  <section class="visit__col visit__how"><h2 class="label">${t.howToGet}</h2>${page.page ? P(page.page.html) : ''}</section>
  ${map ? `<figure class="visit__map"><a href="${u(base, map)}"><img src="${u(base, map)}" alt="${esc(t.campusMap)}" decoding="async"></a><figcaption>${t.campusMap}${es ? ' (pulsa para ampliar)' : ' (click to enlarge)'}</figcaption></figure>` : ''}
</div>`;
    }
    case '404':
      return wrap(page, `${C.header({ ...page, title: `${UI.es.notFound} · ${UI.en.notFound}` }, {})}
<p>${UI.es.notFoundText} <a href="${u(base, '/es/')}">${UI.es.goHome}</a></p><p lang="en">${UI.en.notFoundText} <a href="${u(base, '/en/')}">${UI.en.goHome}</a></p>`);
    default:
      throw new Error(`No template for page type ${page.type}`);
  }
}
