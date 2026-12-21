/**
 * Design 01-c — design 01-b (colours of the OEG logo: blue #236cb5, red #ee2c31) with news and events on the front page.
 * A journal-like front page that answers who/what/research/opportunities/people/where in one 1440×900 screen,
 * and quiet typographic inner pages (an index of entries rather than cards).
 */
import { UI, esc, route, navItems, openOffers, person, truncate, other, dmy } from '../lib/site.mjs';
import { head, langLink, u, address, mapUrl, deadlineLabel, offerAttrs } from '../lib/kit.mjs';
import { composePage, areaArt } from '../lib/sections.mjs';
import { formatDate } from '../lib/content.mjs';
import { imageSize } from '../lib/image-size.mjs';

const DESIGN = 'editorial-c';

export function render(page, c, ctx) {
  const { base } = ctx;
  const L = page.lang; const t = UI[L];
  // ORCID, Google Scholar, LinkedIn, GitHub and the UPM Portal Científico (iMarina), from the columns orcid, scholar, linkedin, github and imarina of data/people.csv, when filled in
  const profileLinks = (p) => {
    const links = [
      p.orcid && `<a href="https://orcid.org/${esc(p.orcid)}" rel="noopener">ORCID</a>`,
      p.scholar && `<a href="${esc(p.scholar)}" rel="noopener">Google Scholar</a>`,
      p.linkedin && `<a href="${esc(p.linkedin)}" rel="noopener">LinkedIn</a>`,
      p.github && `<a href="https://github.com/${esc(p.github)}" rel="noopener">GitHub</a>`,
      p.imarina && `<a href="https://portalcientifico.upm.es/${L}/ipublic/researcher/${esc(p.imarina)}" rel="noopener">Portal Científico UPM</a>`,
    ].filter(Boolean);
    return links.length ? `<div><dt>${t.profiles}</dt><dd class="profiles">${links.join('<span aria-hidden="true"> · </span>')}</dd></div>` : '';
  };
  const img = (src, alt = '', cls = '') => (src ? `<img${cls ? ` class="${cls}"` : ''} src="${u(base, src)}" alt="${esc(alt)}" loading="lazy" decoding="async">` : '');

  // ---------------------------------------------------------------- components
  const C = {
    header: (p, { kicker, lead } = {}) => `<header class="page-head">${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h1>${esc(p.title)}</h1>${lead ? `<p class="dek">${esc(lead)}</p>` : ''}</header>`,
    // `photo` (news and events): shown large under the title when it is at least 600 px wide; smaller images (logos) stay in the box beside it
    detailHeader: (p, { kicker, image, photo, art, meta = [], offer } = {}) => {
      const big = photo && (imageSize(photo)?.w || 0) >= 600;
      if (photo && !big) image = photo;
      const lead = big ? `<figure class="lead-photo"><img src="${u(base, photo)}" alt="" width="${imageSize(photo).w}" height="${imageSize(photo).h}" decoding="async"></figure>` : '';
      return `<header class="page-head page-head--detail">
  <div><p class="kicker">${kicker || ''}</p><h1>${esc(p.title)}</h1>${p.record?.date ? `<p class="page-head__date"><time datetime="${p.record.date}">${dmy(p.record.date)}</time></p>` : ''}
  ${offer && offer.position ? `<p class="dek">${esc(offer.position)}</p>` : ''}
  ${meta.length ? `<dl class="facts facts--inline">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}</div>
  ${art ? `<img class="page-head__art" src="${u(base, art)}" alt="" width="120" height="120">` : image ? `<figure class="page-head__logo">${img(image, '')}</figure>` : ''}
</header>${lead}`;
    },
    section: (title, html, { id } = {}) => `<section class="block"${id ? ` id="${id}"` : ''}><h2 class="block__title">${esc(title)}</h2>${html}</section>`,
    cards: (cards, { variant = 'default' } = {}) => `<ol class="index index--${variant}">${cards.map((k) => `<li class="index__row" data-filter-item${k.kind ? ` data-kind="${esc(k.kind)}"` : ''}>
  <div class="index__body"><h3 class="index__title"><a href="${u(base, k.url)}">${esc(k.title)}</a>${k.date ? ` <time class="index__date" datetime="${k.date}">${dmy(k.date)}</time>` : ''}${k.badge ? ` <span class="tag${k.kind === 'event' ? ' tag--event' : ''}">${esc(k.badge)}</span>` : ''}</h3>
  ${variant !== 'compact' && k.summary ? `<p class="index__text">${esc(truncate(k.summary, variant === 'feature' ? 260 : 170))}</p>` : ''}</div>
  ${variant !== 'compact' && k.image ? `<span class="index__thumb">${img(k.image)}</span>` : ''}
</li>`).join('')}</ol>`,
    areas: (cards) => `<ol class="index index--areas">${cards.map((k) => `<li class="index__row">
  <img class="index__glyph" src="${u(base, areaArt(DESIGN, k.id))}" alt="" width="64" height="64">
  <div class="index__body"><h2 class="index__title index__title--lg"><a href="${u(base, k.url)}">${esc(k.title)}</a></h2><p class="index__text">${esc(truncate(k.summary, 320))}</p></div>
</li>`).join('')}</ol>`,
    people: (list) => `<ul class="names">${list.map((p) => `<li class="names__item" data-filter-item>
  <a href="${u(base, p.url)}">${p.photo ? img(p.photo, '', 'names__photo') : `<span class="names__photo names__photo--empty" aria-hidden="true">${esc(p.initials)}</span>`}
  <span class="names__name">${esc(p.name)}</span></a><span class="names__role">${esc(p.role)}${p.note ? ` · ${esc(p.note)}` : ''}</span></li>`).join('')}</ul>`,
    profile: (p) => `<header class="page-head page-head--person">
  ${p.photo ? img(p.photo, `${t.photo} ${p.name}`, 'portrait') : `<span class="portrait portrait--empty" aria-hidden="true">${esc(p.initials)}</span>`}
  <div><p class="kicker"><a href="${u(base, route(L, 'people'))}">${t.titles.people}</a> · ${esc(p.group)}</p><h1>${esc(p.name)}</h1>
  ${p.role ? `<p class="dek">${esc(p.role)}${p.note ? ` · ${esc(p.note)}` : ''}</p>` : ''}
  <dl class="facts facts--inline">${p.email ? `<div><dt>${t.email}</dt><dd><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></dd></div>` : ''}${p.phone ? `<div><dt>${t.phone}</dt><dd><a href="tel:${esc(p.phone.replace(/\s+/g, ''))}">${esc(p.phone)}</a></dd></div>` : ''}${p.office ? `<div><dt>${t.office}</dt><dd>${esc(p.office)}</dd></div>` : ''}${profileLinks(p)}</dl></div>
</header>`,
    offer: (o) => `<article class="offer"${offerAttrs(o)}>
  <p class="offer__status"><span data-open-label data-closed-text="${t.closed}">${t.openPosition}</span>${o.deadline ? ` · ${deadlineLabel(o, L)}` : ''}</p>
  <h3 class="offer__title"><a href="${u(base, o.url)}">${esc(o.position ? o.position.charAt(0).toUpperCase() + o.position.slice(1) : o.title)}</a></h3>
  ${o.requirements.length ? `<p class="offer__req"><b>${t.requirements}:</b> ${esc(o.requirements.join(' · '))}</p>` : ''}
  <p class="offer__apply">${t.applyBy} <a href="mailto:${esc(o.email)}">${esc(o.email)}</a></p>
</article>`,
    offerRow: (o) => `<li class="offer-row" data-filter-item><a href="${u(base, o.url)}">${esc(o.title)}</a><span class="offer-row__meta">${o.deadline ? esc(formatDate(o.deadline, L)) : ''} · ${o.open ? t.open : t.closed}</span></li>`,
    noOffers: () => `<p class="offer offer--none">${t.noOpenPositions} ${t.noOpenInvite} <a href="mailto:${esc(c.org('jobs_email', L))}">${esc(c.org('jobs_email', L))}</a>.</p>`,
    facts: (rows) => `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
    contact: (i) => `<div class="contact">
  <address class="contact__address">${i.lines.map(esc).join('<br>')}</address>
  <p><a href="mailto:${esc(i.email)}">${esc(i.email)}</a><br><a href="${esc(i.mapUrl)}" rel="noopener">${t.map}</a></p>
  <ul class="link-list link-list--inline">${i.social.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s[`label_${L}`])}</a></li>`).join('')}</ul>
  ${i.map ? `<figure class="contact__map">${img(i.map, t.campusMap)}<figcaption>${t.campusMap}</figcaption></figure>` : ''}
</div>`,
    tiles: (tiles) => `<ol class="index index--tiles">${tiles.map((k) => `<li class="index__row">${k.art ? `<img class="index__glyph" src="${u(base, k.art)}" alt="" width="48" height="48">` : ''}
  <div class="index__body"><h3 class="index__title"><a href="${u(base, k.url)}">${esc(k.title)}</a>${k.count !== undefined ? ` <span class="count">${k.count}</span>` : ''}</h3>${k.text ? `<p class="index__text">${esc(k.text)}</p>` : ''}</div></li>`).join('')}</ol>`,
    wrap: (p, body) => `<div class="article">${body}</div>`,
    pages: { home: (p) => home(p) },
  };

  // on the front page the section title already says "open positions" and the title says the profile:
  // only the deadline, the position and how to apply are shown
  const homeOffer = (o) => `<article class="offer"${offerAttrs(o)}>
  ${o.deadline ? `<p class="offer__status">${deadlineLabel(o, L)}</p>` : ''}
  <h3 class="offer__title"><a href="${u(base, o.url)}">${esc(o.position ? o.position.charAt(0).toUpperCase() + o.position.slice(1) : o.title)}</a></h3>
  <p class="offer__apply">${t.applyBy} <a href="mailto:${esc(o.email)}">${esc(o.email)}</a></p>
</article>`;

  // ---------------------------------------------------------------- home: the one-screen front page
  function home(p) {
    const h = c.pages.home?.[L]?.data || {};
    const offers = openOffers(c, L);
    // people listed in `team_hide:` of content/{lang}/pages/home.md keep their People page but are not among the front-page photos
    const hide = new Set(h.team_hide || []);
    const team = c.people.filter((x) => x.photo && !hide.has(x.id) && x.group !== 'antiguos-miembros').slice(0, 8).map((x) => person(c, x, L));
    // the projects shown are chosen in content/{lang}/pages/home.md (`projects:`), so that each language shows projects described in it
    const byId = (ids) => (ids || []).map((id) => c.projects.find((x) => x.id === id)).filter(Boolean);
    const current = (h.projects ? byId(h.projects) : c.projects.filter((x) => x.status === 'active' && x.has(L))).slice(0, 3);
    const active = c.projects.filter((x) => x.status === 'active').length;
    const groups = c.groups.filter((g) => g.id !== 'antiguos-miembros').map((g) => ({ label: g[`label_${L}`], n: c.people.filter((x) => x.group === g.id).length })).filter((g) => g.n);
    const news = c.news.filter((x) => x.kind === 'news' || x.kind === 'press-note').slice(0, 3);
    const events = c.events.slice(0, 2);
    const es = L === 'es';
    const line = (href, title, date) => `<li><a href="${u(base, href)}">${esc(title)}</a>${date ? `<time datetime="${date}">${dmy(date)}</time>` : ''}</li>`;
    return `<div class="front">
  <section class="front__col front__identity" aria-labelledby="who">
    <h1 id="who" class="front__title">Ontology Engineering Group</h1>
    <p class="front__intro">${esc(h.intro || t.tagline)}</p>
    <p class="front__lead">${esc(h.lead || '')}</p>
    <p class="front__actions"><a class="btn btn--ink" href="${u(base, route(L, 'about'))}">${t.titles.about}</a></p>
    <section class="latest" aria-labelledby="latest">
      <h2 id="latest" class="label">${t.titles.news} <a class="label__more" href="${u(base, route(L, 'news'))}">${t.viewAll} →</a></h2>
      <ul class="latest__list">${news.map((x) => line(route(L, 'news', x.id), x.t('title', L), x.date)).join('')}</ul>
      <h2 class="label">${t.titles.events} <a class="label__more" href="${u(base, route(L, 'news'))}">${t.viewAll} →</a></h2>
      <ul class="latest__list">${events.map((x) => line(route(L, 'events', x.id), x.t('title', L), x.date)).join('')}</ul>
    </section>
  </section>
  <section class="front__col front__work" aria-labelledby="what">
    <h2 id="what" class="label">${t.whatWeDo}</h2>
    <ol class="areas">${c.areas.map((a) => `<li><a class="areas__item" href="${u(base, route(L, 'research', a.id))}">
      <img src="${u(base, areaArt(DESIGN, a.id))}" alt="" width="40" height="40"><span class="areas__title">${esc(a.t('title', L))}</span>
      <span class="areas__text">${esc(truncate(a.doc[L]?.summary || '', 120))}</span></a></li>`).join('')}</ol>
    <h2 class="label">${t.currentProjects} <a class="label__more" href="${u(base, route(L, 'projects'))}">${t.allProjects} →</a></h2>
    <ul class="mini-list">${current.map((x) => `<li><a href="${u(base, route(L, 'projects', x.id))}"><b>${esc(x.t('title', L))}</b> <span>${esc(truncate(x.doc[L]?.summary || '', 80))}</span></a></li>`).join('')}</ul>
    ${(h.highlights || []).length ? `<h2 class="label label--sub">${L === 'es' ? 'Resultados destacados' : 'Highlighted results'} <a class="label__more" href="${u(base, route(L, 'results'))}">${t.allResults} →</a></h2>
    <ul class="highlights">${h.highlights.map((x) => `<li><a href="${u(base, x.link)}"><b>${esc(x.title)}</b><span>${esc(x.text)}</span></a></li>`).join('')}</ul>` : ''}
  </section>
  <aside class="front__col front__side">
    <section class="join" aria-labelledby="join">
      <h2 id="join" class="label">${t.openPositions}</h2>
      ${offers.length ? `<div data-open-list="#home-none">${offers.slice(0, 1).map((o) => homeOffer(o)).join('')}</div>${offers.length > 1 ? `<p class="join__more"><a href="${u(base, route(L, 'opportunities'))}">+${offers.length - 1} · ${t.viewAll}</a></p>` : ''}` : ''}
      <div id="home-none"${offers.length ? ' hidden' : ''}>${C.noOffers()}</div>
      <p class="join__link"><a href="${u(base, route(L, 'opportunities'))}">${t.joinText} →</a></p>
    </section>
    <section class="team" aria-labelledby="team">
      <h2 id="team" class="label">${t.team}</h2>
      <ul class="faces">${team.map((x) => `<li><a href="${u(base, x.url)}" title="${esc(x.name)}">${img(x.photo, x.name)}</a></li>`).join('')}</ul>
      <dl class="team__groups">${groups.map((g) => `<div><dt>${esc(g.label)}</dt><dd>${g.n}</dd></div>`).join('')}</dl>
      <p class="team__text"><a href="${u(base, route(L, 'people'))}">${t.allPeople} →</a></p>
    </section>
  </aside>
</div>`;
  }

  // ---------------------------------------------------------------- document
  const nav = navItems(L).filter((n) => n.key !== 'about');
  const current = (n) => page.path.startsWith(n.url) || (n.key === 'results' && ['technologies', 'ontologies', 'publications', 'publications-year', 'technology', 'ontology', 'theses', 'software'].includes(page.type)) || (n.key === 'news' && ['events', 'event', 'news-item', 'news-year'].includes(page.type));
  const body = composePage(page, c, C, ctx);
  return `<!DOCTYPE html>
<html lang="${L}">
<head>
${head(page, ctx)}
</head>
<body class="t-${page.type}">
<a class="skip" href="#main">${t.skip}</a>
<header class="masthead">
  <a class="brand" href="${u(base, route(L))}"><img class="brand__logo" src="${u(base, '/images/brand/oeg-upm-logo.png')}" alt="Ontology Engineering Group — ${t.nav.home}" width="407" height="298"></a>
  <button class="nav-toggle" type="button" data-nav-toggle aria-controls="site-nav" aria-expanded="false"><span class="visually-hidden">${t.menuOpen}</span><span aria-hidden="true">${t.menu}</span></button>
  <nav id="site-nav" class="nav" aria-label="${t.menu}"><ul>${nav.map((n) => `<li><a href="${u(base, n.url)}"${current(n) ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('')}</ul></nav>
  ${langLink(page, base)}
</header>
<main id="main" class="main">
${body}
</main>
<footer class="colophon">
  <p><span>© Ontology Engineering Group · ${t.upm}</span><span>${address(c, L).slice(4).map(esc).join(', ')}</span>
  <span><a href="${u(base, route(L, 'about'))}">${t.titles.about}</a> · <a href="${u(base, route(L, 'publications'))}">${t.titles.publications}</a> · <a href="${u(base, route(L, 'events'))}">${t.titles.events}</a> · <a href="https://github.com/oeg-upm" rel="noopener">GitHub</a></span></p>
</footer>
</body>
</html>
`;
}
