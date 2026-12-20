/**
 * Routes, interface texts and the page list of the site.
 * A design receives, for every page, a plain object { path, type, lang, title, alternate, … }
 * and only decides how it looks.
 */
import fs from 'node:fs';
import path from 'node:path';
import { LANGS, formatDate } from './content.mjs';

// ---------------------------------------------------------------------------
// Interface texts (not content: labels of buttons, menus and headings)
// ---------------------------------------------------------------------------
export const UI = {
  es: {
    langName: 'Español', otherLang: 'English', switchLang: 'Read in English', skip: 'Saltar al contenido', menu: 'Menú', close: 'Cerrar',
    nav: { home: 'Inicio', about: 'Sobre el OEG', research: 'Investigación', projects: 'Proyectos', people: 'Personas', results: 'Resultados',
      publications: 'Publicaciones', technologies: 'Tecnologías', ontologies: 'Ontologías', opportunities: 'Únete', news: 'Noticias y eventos', events: 'Eventos', contact: 'Contacto' },
    titles: { research: 'Áreas de investigación', projects: 'Proyectos', people: 'Personas', results: 'Resultados', publications: 'Publicaciones', theses: 'Tesis doctorales', software: 'Registros de software',
      technologies: 'Tecnologías y servicios', ontologies: 'Ontologías', opportunities: 'Oportunidades', news: 'Noticias', events: 'Eventos', newsEvents: 'Noticias y eventos', contact: 'Contacto', about: 'Sobre el OEG' },
    newsTag: 'Noticia', eventTag: 'Evento',
    tagline: 'Grupo de investigación en Ingeniería Ontológica, Web Semántica, Datos Enlazados y Lenguaje Natural de la Universidad Politécnica de Madrid.',
    upm: 'Universidad Politécnica de Madrid', school: 'ETSI Informáticos',
    whoWeAre: 'Quiénes somos', whatWeDo: 'Qué hacemos', researchAreas: 'Áreas de investigación', activity: 'Actividad investigadora', currentProjects: 'Proyectos en curso',
    completedProjects: 'Proyectos finalizados', team: 'El equipo', meetTeam: 'Conoce al equipo', allPeople: 'Ver todo el equipo', where: 'Dónde estamos', contact: 'Contacto',
    getInTouch: 'Escríbenos', openPositions: 'Ofertas abiertas', openPosition: 'Oferta abierta', noOpenPositions: 'Ahora mismo no hay ofertas abiertas.',
    noOpenInvite: 'Si te interesa investigar con nosotros, envía tu CV y una carta de motivación a', archive: 'Ofertas anteriores', closed: 'Cerrada', open: 'Abierta',
    deadline: 'Plazo', deadlineUntil: 'Hasta el', requirements: 'Perfil', apply: 'Enviar CV', applyBy: 'Envía tu CV a', details: 'Ver la oferta', reference: 'Referencia',
    readMore: 'Leer más', viewAll: 'Ver todo', allProjects: 'Todos los proyectos', allResults: 'Todos los resultados', allNews: 'Todas las noticias', website: 'Sitio web',
    email: 'Correo', phone: 'Teléfono', office: 'Despacho', profiles: 'Perfiles', profile: 'Perfil', back: 'Volver', filter: 'Filtrar', filterPlaceholder: 'Escribe para filtrar…',
    results: (n) => `${n} resultado${n === 1 ? '' : 's'}`, noResults: 'Ningún elemento coincide con el filtro.', all: 'Todos', year: 'Año', type: 'Tipo',
    pubSource: 'Fuentes: hasta 2019, registros del <a href="http://oa.upm.es/" rel="noopener">Archivo Digital UPM</a> recogidos en el repositorio oficial del OEG (oeg-upm/website); desde 2020, la lista de publicaciones del CV de grupo del OEG (noviembre de 2026); y, desde 2014, las publicaciones que faltaban en los perfiles de Google Scholar de los miembros actuales del grupo (diciembre de 2026).',
    pubSearch: 'Buscar por título, revista o palabra clave', repository: 'Archivo Digital UPM', doi: 'DOI',
    notTranslated: 'Este contenido no está disponible en español.', readInOther: 'Leer en inglés', notFound: 'Página no encontrada',
    notFoundText: 'La página que buscas no existe o se ha movido.', goHome: 'Ir al inicio', address: 'Dirección', map: 'Ver en el mapa', campusMap: 'Plano del campus',
    howToGet: 'Cómo llegar', members: 'Miembro de', follow: 'Síguenos', resources: 'Recursos', footerNote: 'Propuesta de diseño — contenido del sitio web del OEG.',
    categories: { technology: 'Tecnologías', service: 'Servicios', methodology: 'Metodologías', 'linked-data': 'Datos enlazados', legacy: 'Tecnologías anteriores' },
    newsKinds: { news: 'Noticia', 'past-news': 'Noticia anterior', 'press-note': 'Nota de prensa' },
    status: { active: 'En curso', completed: 'Finalizado', '': 'Proyecto' },
    ontologyGroups: { active: 'Ontologías activas', 'partially-active': 'Ontologías parcialmente activas', deprecated: 'Ontologías deprecadas', '': 'Otras ontologías' },
    ontologyStatus: { active: 'Activa', 'partially-active': 'Parcialmente activa', deprecated: 'Deprecada' }, sourceRepository: 'Repositorio',
    otherProjects: 'Otros proyectos recientes', otherProjectsNote: 'El CV de grupo cita estos proyectos sin sus fechas.',
    peopleCount: (n) => `${n} personas`, projectsCount: (n) => `${n} proyectos en curso`, researchCount: (n) => `${n} áreas`,
    pubTypes: { article: 'Artículo', conference_item: 'Congreso', book_section: 'Capítulo', book: 'Libro', thesis: 'Tesis', monograph: 'Informe', other: 'Otro' },
    joinText: 'Formar parte del OEG', phd: 'Doctorado en el OEG', awards: 'Premios', standardization: 'Actividades de estandarización', original: 'Sitio web original',
    menuOpen: 'Abrir el menú', pages: 'Páginas', photo: 'Foto de',
  },
  en: {
    langName: 'English', otherLang: 'Español', switchLang: 'Leer en español', skip: 'Skip to content', menu: 'Menu', close: 'Close',
    nav: { home: 'Home', about: 'About OEG', research: 'Research', projects: 'Projects', people: 'People', results: 'Results',
      publications: 'Publications', technologies: 'Technologies', ontologies: 'Ontologies', opportunities: 'Join us', news: 'News and events', events: 'Events', contact: 'Contact' },
    titles: { research: 'Research areas', projects: 'Projects', people: 'People', results: 'Results', publications: 'Publications', theses: 'Doctoral theses', software: 'Software registrations',
      technologies: 'Technologies and services', ontologies: 'Ontologies', opportunities: 'Opportunities', news: 'News', events: 'Events', newsEvents: 'News and events', contact: 'Contact', about: 'About OEG' },
    newsTag: 'News', eventTag: 'Event',
    tagline: 'Research group on Ontological Engineering, the Semantic Web, Linked Data and Natural Language at Universidad Politécnica de Madrid.',
    upm: 'Universidad Politécnica de Madrid', school: 'ETSI Informáticos',
    whoWeAre: 'Who we are', whatWeDo: 'What we do', researchAreas: 'Research areas', activity: 'Research activity', currentProjects: 'Current projects',
    completedProjects: 'Completed projects', team: 'The team', meetTeam: 'Meet the team', allPeople: 'See the whole team', where: 'Where we are', contact: 'Contact',
    getInTouch: 'Write to us', openPositions: 'Open positions', openPosition: 'Open position', noOpenPositions: 'There are no open positions right now.',
    noOpenInvite: 'If you would like to do research with us, send your CV and a motivation letter to', archive: 'Previous offers', closed: 'Closed', open: 'Open',
    deadline: 'Deadline', deadlineUntil: 'Until', requirements: 'Profile', apply: 'Send your CV', applyBy: 'Send your CV to', details: 'See the offer', reference: 'Reference',
    readMore: 'Read more', viewAll: 'See all', allProjects: 'All projects', allResults: 'All results', allNews: 'All news', website: 'Website',
    email: 'E-mail', phone: 'Phone', office: 'Office', profiles: 'Profiles', profile: 'Profile', back: 'Back', filter: 'Filter', filterPlaceholder: 'Type to filter…',
    results: (n) => `${n} result${n === 1 ? '' : 's'}`, noResults: 'Nothing matches the filter.', all: 'All', year: 'Year', type: 'Type',
    pubSource: 'Sources: up to 2019, records of the <a href="http://oa.upm.es/" rel="noopener">UPM Digital Archive</a> collected in the official OEG repository (oeg-upm/website); from 2020, the list of publications in the OEG group CV (November 2026); and, from 2014, the publications that were missing, taken from the Google Scholar profiles of the group\'s current members (December 2026).',
    pubSearch: 'Search by title, venue or keyword', repository: 'UPM Digital Archive', doi: 'DOI',
    notTranslated: 'This content is not available in English.', readInOther: 'Read it in Spanish', notFound: 'Page not found',
    notFoundText: 'The page you are looking for does not exist or has moved.', goHome: 'Go to the home page', address: 'Address', map: 'See on the map', campusMap: 'Campus map',
    howToGet: 'How to get here', members: 'Member of', follow: 'Follow us', resources: 'Resources', footerNote: 'Design proposal — content of the OEG website.',
    categories: { technology: 'Technologies', service: 'Services', methodology: 'Methodologies', 'linked-data': 'Linked data', legacy: 'Earlier technologies' },
    newsKinds: { news: 'News', 'past-news': 'Earlier news', 'press-note': 'Press note' },
    status: { active: 'Current', completed: 'Completed', '': 'Project' },
    ontologyGroups: { active: 'Active ontologies', 'partially-active': 'Partially active ontologies', deprecated: 'Deprecated ontologies', '': 'Other ontologies' },
    ontologyStatus: { active: 'Active', 'partially-active': 'Partially active', deprecated: 'Deprecated' }, sourceRepository: 'Repository',
    otherProjects: 'Other recent projects', otherProjectsNote: 'The group CV lists these projects without their dates.',
    peopleCount: (n) => `${n} people`, projectsCount: (n) => `${n} current projects`, researchCount: (n) => `${n} areas`,
    pubTypes: { article: 'Article', conference_item: 'Conference', book_section: 'Book chapter', book: 'Book', thesis: 'Thesis', monograph: 'Report', other: 'Other' },
    joinText: 'Join OEG', phd: 'PhD at OEG', awards: 'Awards', standardization: 'Standardization activities', original: 'Original website',
    menuOpen: 'Open the menu', pages: 'Pages', photo: 'Photo of',
  },
};
export const other = (lang) => (lang === 'es' ? 'en' : 'es');

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
export const SECTIONS = ['about', 'research', 'projects', 'people', 'results', 'technologies', 'ontologies', 'publications', 'opportunities', 'news', 'events', 'contact'];
export const COLLECTION_SECTION = { areas: 'research', projects: 'projects', people: 'people', technologies: 'technologies', ontologies: 'ontologies',
  opportunities: 'opportunities', news: 'news', events: 'events' };
/** Path of a page, without the base: route('es') = '/es/', route('en', 'people', 'ocorcho') = '/en/people/ocorcho/'. */
export const route = (lang, section, id) => `/${lang}/${section ? section + '/' : ''}${id ? id + '/' : ''}`;
export const withBase = (base, p) => (base.replace(/\/$/, '') + p) || '/';

// ---------------------------------------------------------------------------
// HTML helpers
// ---------------------------------------------------------------------------
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const initials = (name) => name.split(/\s+/).filter((w) => /^[A-ZÁÉÍÓÚÑ]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
/** A date (YYYY-MM-DD) as DD-MM-YYYY. */
export const dmy = (d) => (d ? d.split('-').reverse().join('-') : '');
export const truncate = (s, n) => (s && s.length > n ? s.slice(0, s.lastIndexOf(' ', n) > n * 0.6 ? s.lastIndexOf(' ', n) : n).replace(/[\s,.;:–-]+$/, '') + '…' : s || '');

// ---------------------------------------------------------------------------
// Page models
// ---------------------------------------------------------------------------
/** Title of a record in a language, falling back to the other language only for proper names (people). */
export const titleOf = (rec, lang) => rec.name || rec.t('title', lang) || '';
export const summaryOf = (rec, lang) => rec.doc?.[lang]?.summary || '';

/** Card data of a record for lists. */
export function card(c, rec, collection, lang) {
  const section = COLLECTION_SECTION[collection];
  return {
    id: rec.id, collection, title: titleOf(rec, lang), summary: summaryOf(rec, lang), image: rec.image || rec.photo || '',
    url: route(lang, section, rec.id), rec,
  };
}

/** Facts of an offer, in the language of the page. */
export function offer(c, o, lang) {
  const d = o.doc[lang]?.data || {};
  return {
    id: o.id, url: route(lang, 'opportunities', o.id), open: o.open, title: o.t('title', lang),
    position: d.position || '', requirements: d.requirements || [], summary: o.doc[lang]?.summary || '',
    deadline: o.deadline, lastDay: o.lastDay, deadlineText: formatDate(o.deadline, lang), reference: o.reference,
    email: o.contact_email || c.org('jobs_email', lang), rec: o,
  };
}
export const openOffers = (c, lang) => c.opportunities.filter((o) => o.open && o.doc[lang]).map((o) => offer(c, o, lang));

/** Every page of a design: [{ path, type, lang, title, alternate, …data }]. */
export function pageList(c) {
  const out = [];
  for (const lang of LANGS) {
    const u = UI[lang];
    const add = (p) => out.push({ lang, alternate: p.path.replace(/^\/(es|en)\//, `/${other(lang)}/`), ...p });
    add({ path: route(lang), type: 'home', title: c.org('name', lang) });
    add({ path: route(lang, 'about'), type: 'about', title: u.titles.about, page: c.pages.about?.[lang], awards: c.pages.awards?.[lang], standardization: c.pages.standardization?.[lang] });
    add({ path: route(lang, 'research'), type: 'research', title: u.titles.research, items: c.areas.map((r) => card(c, r, 'areas', lang)) });
    add({ path: route(lang, 'projects'), type: 'projects', title: u.titles.projects,
      active: c.projects.filter((p) => p.status === 'active' && p.has(lang)).map((r) => card(c, r, 'projects', lang)),
      other: c.projects.filter((p) => p.status === '' && p.has(lang)).map((r) => card(c, r, 'projects', lang)),
      completed: c.projects.filter((p) => p.status === 'completed' && p.has(lang)).map((r) => card(c, r, 'projects', lang)) });
    add({ path: route(lang, 'people'), type: 'people', title: u.titles.people,
      groups: c.groups.map((g) => ({ id: g.id, label: g[`label_${lang}`], people: c.people.filter((p) => p.group === g.id).map((p) => person(c, p, lang)) })).filter((g) => g.people.length) });
    add({ path: route(lang, 'results'), type: 'results', title: u.titles.results });
    add({ path: route(lang, 'results', 'theses'), type: 'theses', title: u.titles.theses, items: c.theses });
    add({ path: route(lang, 'results', 'software'), type: 'software', title: u.titles.software, items: c.software });
    add({ path: route(lang, 'technologies'), type: 'technologies', title: u.titles.technologies,
      categories: Object.keys(u.categories).map((k) => ({ id: k, label: u.categories[k], items: c.technologies.filter((t) => t.category === k && t.has(lang)).map((r) => card(c, r, 'technologies', lang)) })).filter((g) => g.items.length) });
    // ontologies grouped by status: active, partially active, deprecated (and any without a status last)
    add({ path: route(lang, 'ontologies'), type: 'ontologies', title: u.titles.ontologies,
      groups: Object.keys(u.ontologyGroups).map((k) => ({ id: k || 'other', label: u.ontologyGroups[k], items: c.ontologies.filter((o) => o.status === k && o.has(lang)).map((r) => card(c, r, 'ontologies', lang)) })).filter((g) => g.items.length) });
    // publications: an index of years (with a search over all of them) and one page per year, instead of one endless list
    const pubYears = [...new Set(c.publications.map((p) => p.year).filter(Boolean))].sort().reverse()
      .map((year) => ({ year, n: c.publications.filter((p) => p.year === year).length, url: route(lang, 'publications', year) }));
    add({ path: route(lang, 'publications'), type: 'publications', title: u.titles.publications, page: c.pages.publications?.[lang], items: c.publications, years: pubYears });
    for (const y of pubYears) {
      add({ path: y.url, type: 'publications-year', title: `${u.titles.publications} ${y.year}`, year: y.year, items: c.publications.filter((p) => p.year === y.year), years: pubYears });
    }
    add({ path: route(lang, 'opportunities'), type: 'opportunities', title: u.titles.opportunities, page: c.pages['join-us']?.[lang], phd: c.pages['phd-research']?.[lang],
      open: openOffers(c, lang), archive: c.opportunities.filter((o) => !o.open && o.doc[lang]).sort((a, b) => (b.deadline || '').localeCompare(a.deadline || '')).map((o) => offer(c, o, lang)) });
    // every published offer, open or not, newest deadline first
    add({ path: route(lang, 'opportunities', 'archive'), type: 'opportunities-archive', title: lang === 'es' ? 'Todas las ofertas publicadas' : 'All published offers',
      items: c.opportunities.filter((o) => o.doc[lang]).sort((a, b) => Number(b.open) - Number(a.open) || (b.deadline || '').localeCompare(a.deadline || '')).map((o) => offer(c, o, lang)) });
    // news and events together, newest first, with an index of years and one page per year (like publications)
    const feed = [
      ...c.news.filter((n) => n.has(lang)).map((r) => ({ ...card(c, r, 'news', lang), kind: 'news', badge: u.newsTag, date: r.date })),
      ...c.events.filter((e) => e.has(lang)).map((r) => ({ ...card(c, r, 'events', lang), kind: 'event', badge: u.eventTag, date: r.date })),
    ].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const feedYears = [...new Set(feed.map((x) => (x.date || '').slice(0, 4)).filter(Boolean))].sort().reverse()
      .map((year) => ({ year, n: feed.filter((x) => x.date?.startsWith(year)).length, url: route(lang, 'news', year) }));
    add({ path: route(lang, 'news'), type: 'news', title: u.titles.newsEvents, items: feed, years: feedYears });
    for (const y of feedYears) add({ path: y.url, type: 'news-year', title: `${u.titles.newsEvents} ${y.year}`, year: y.year, items: feed.filter((x) => x.date?.startsWith(y.year)), years: feedYears });
    add({ path: route(lang, 'events'), type: 'events', title: u.titles.events, items: c.events.filter((e) => e.has(lang)).map((r) => ({ ...card(c, r, 'events', lang), date: r.date })) });
    add({ path: route(lang, 'contact'), type: 'contact', title: u.titles.contact, page: c.pages.contact?.[lang] });
    // detail pages: every record has a page in both languages (a notice when its text is only in the other one)
    const details = [['areas', 'area'], ['projects', 'project'], ['technologies', 'technology'], ['ontologies', 'ontology'], ['news', 'news-item'], ['events', 'event']];
    for (const [coll, type] of details) {
      for (const r of c[coll]) {
        const doc = r.doc[lang];
        const shown = doc ? lang : other(lang);
        add({ path: route(lang, COLLECTION_SECTION[coll], r.id), type, record: r, title: titleOf(r, lang) || titleOf(r, other(lang)),
          html: (doc || r.doc[other(lang)])?.html || '', contentLang: shown, translated: !!doc, card: card(c, r, coll, lang) });
      }
    }
    for (const o of c.opportunities) {
      const doc = o.doc[lang]; const shown = doc ? lang : other(lang);
      add({ path: route(lang, 'opportunities', o.id), type: 'opportunity', title: o.t('title', lang) || o.t('title', other(lang)), offer: offer(c, o, shown),
        html: (doc || o.doc[other(lang)])?.html || '', contentLang: shown, translated: !!doc });
    }
    for (const p of c.people) {
      const doc = p.doc[lang] || p.doc[other(lang)];
      add({ path: route(lang, 'people', p.id), type: 'person', title: p.name, person: person(c, p, lang), html: doc?.html || '',
        contentLang: p.doc[lang] ? lang : other(lang), translated: !!p.doc[lang] || !doc });
    }
  }
  out.push({ lang: 'es', path: '/404.html', file: '404.html', alternate: '/en/', type: '404', title: UI.es.notFound });
  return out;
}
export function person(c, p, lang) {
  const g = c.groups.find((x) => x.id === p.group);
  const former = p.group === 'antiguos-miembros'; // former members are shown without role or title note
  return { id: p.id, name: p.name, url: route(lang, 'people', p.id), role: former ? '' : p.t('role', lang) || '', note: former || lang !== 'es' ? '' : p.title_note_es,
    group: g ? g[`label_${lang}`] : '', groupId: p.group, email: p.email, phone: p.phone, office: p.t('office', lang) || p.office_es,
    photo: p.photo, initials: initials(p.name), hasBio: !!(p.doc.es || p.doc.en), rec: p,
    orcid: (p.orcid || '').replace(/^https:\/\/orcid\.org\//, ''), scholar: p.scholar || '', linkedin: p.linkedin || '' };
}

/** Navigation shared by the designs (each one decides how many items to show). */
export function navItems(lang) {
  const n = UI[lang].nav;
  return ['about', 'research', 'projects', 'people', 'results', 'opportunities', 'news', 'contact'].map((k) => ({ key: k, label: n[k], url: route(lang, k) }));
}

// ---------------------------------------------------------------------------
// Build output
// ---------------------------------------------------------------------------
/** Copy a directory tree (files only). */
export function copyDir(src, dest) {
  if (!fs.existsSync(src)) return 0;
  let n = 0;
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (e.name === '.DS_Store') continue;
    const s = path.join(src, e.name); const d = path.join(dest, e.name);
    if (e.isDirectory()) n += copyDir(s, d); else { fs.mkdirSync(dest, { recursive: true }); fs.copyFileSync(s, d); n++; }
  }
  return n;
}
/**
 * Write a design: every page rendered by `render(page)`, the shared images, documents and the fonts it uses,
 * its own assets, a language redirect at / and a 404 page.
 */
export function writeSite({ root, out, base = '/', pages, render, assets = [], fonts = [] }) {
  fs.rmSync(out, { recursive: true, force: true });
  let written = 0;
  for (const p of pages) {
    const file = p.file ? path.join(out, p.file) : path.join(out, p.path, 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, render(p));
    written++;
  }
  copyDir(path.join(root, 'images'), path.join(out, 'images'));
  copyDir(path.join(root, 'documents'), path.join(out, 'files'));
  for (const f of fonts) copyDir(path.join(root, 'fonts', f), path.join(out, 'fonts', f));
  for (const [src, dest] of assets) {
    if (fs.statSync(src).isDirectory()) copyDir(src, path.join(out, dest));
    else { fs.mkdirSync(path.dirname(path.join(out, dest)), { recursive: true }); fs.copyFileSync(src, path.join(out, dest)); }
  }
  const home = withBase(base, '/es/');
  fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Ontology Engineering Group</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="0; url=${home}"><link rel="canonical" href="${home}">
<script>location.replace((navigator.language || '').toLowerCase().startsWith('es') ? '${home}' : '${withBase(base, '/en/')}')</script></head>
<body><p><a href="${home}">Ontology Engineering Group — Español</a> · <a href="${withBase(base, '/en/')}">English</a></p></body></html>\n`);
  return written;
}
