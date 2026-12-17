# Ontology Engineering Group (OEG) website

Website of the Ontology Engineering Group (OEG) of Universidad Politécnica de Madrid, in Spanish (`/es/`) and English (`/en/`).

It is a static site. A small Node script builds it from CSV files and Markdown texts, with no framework and no database. The result in `dist/` is plain HTML, CSS and a little JavaScript, ready for any web server or for GitHub Pages.

## Sections

- **Home:** a one-screen summary with:
  - what the group does;
  - current projects and highlighted results;
  - open positions;
  - the team;
  - the latest news and events.
- **About OEG:** presentation, history, awards and standardization activities.
- **Research:** the research areas.
- **Projects:** current projects, other recent projects, and completed projects with a search. Each project has its own page: funder, dates, principal investigator and participants.
- **People:** the team, grouped by position, with a search and a page per person.
- **Results:**
  - technologies and services;
  - ontologies;
  - publications, with an index of years, a page per year and a search over all of them;
  - doctoral theses;
  - software registrations.
- **Join us:** how to join the group and the open positions. Every published offer is on `/opportunities/archive/`. An offer closes by itself when its deadline passes.
- **News and events:** newest first, with an index of years and a "News" or "Event" tag on each item.
- **Contact:** address, how to get here and the campus map.

## Editing the content

Each kind of record is one CSV file in `data/`, with one row per record and a stable `id` column. Longer texts are Markdown files in `content/es/` and `content/en/`, one per record and language.

| What | Data | Text |
|---|---|---|
| People and groups | `data/people.csv`, `data/people_groups.csv` | `content/<lang>/people/<id>.md` |
| Projects | `data/projects.csv` (`start`, `end`, `reference`) | `content/<lang>/projects/<id>.md` |
| Research areas | `data/research_areas.csv` | `content/<lang>/research-areas/<id>.md` |
| Technologies and ontologies | `data/technologies.csv`, `data/ontologies.csv` | `content/<lang>/technologies/`, `content/<lang>/ontologies/` |
| Publications | `data/publications.csv` | — |
| Doctoral theses | `data/theses.csv` | — |
| Software registrations | `data/software.csv` | — |
| Job offers | `data/opportunities.csv` (`deadline`) | `content/<lang>/opportunities/<id>.md` |
| News and events | `data/news.csv`, `data/events.csv` (`date`) | `content/<lang>/news/`, `content/<lang>/events/` |
| Fixed pages (home, about, contact, join us…) | — | `content/<lang>/pages/<id>.md` |
| Address, e-mails, social links | `data/organization.csv`, `data/links.csv` | — |

Each person can add links to their profiles in the last three columns of `data/people.csv`. Any of them can be left empty; the profile page shows only those filled in, under "Perfiles" / "Profiles".

| Column | What to write | Example |
|---|---|---|
| `orcid` | the ORCID iD | `0000-0002-1825-0097` |
| `scholar` | the address of the Google Scholar profile | `https://scholar.google.com/citations?user=XXXXXXXXXXXX` |
| `linkedin` | the address of the LinkedIn profile | `https://www.linkedin.com/in/name-surname/` |

Some fields are computed when the site is built:

- **Projects:** a project with an `end` date is shown as current until that day.
- **Offers:** an offer is open until its `deadline`.

Images are in `images/` and downloadable files in `documents/`; both are referred to as `/images/…` and `/files/…`.

`npm run validate` checks the data before every build:

- the columns of every CSV file;
- dates, e-mail addresses and links;
- that referenced images and files exist;
- that every Markdown file has its row.

When something is wrong, it reports the file and the line.

## Running it locally

Requires Node 18 or later.

```bash
npm install
```

```bash
npm run build
```

```bash
npm run serve
```

The site is then at http://localhost:8107/. `npm run check-links` checks every internal link and image of the built site.

## Code

- `lib/content.mjs` reads and checks the CSV and Markdown files.
- `lib/site.mjs` defines the pages, routes and interface texts in both languages.
- `lib/sections.mjs` and `lib/kit.mjs` hold the markup of the inner pages, lists, publications and filters.
- `src/templates.mjs` holds the page layout and the home page; `src/styles.css` holds the styles.
- `client/oeg.js` handles search filters, the mobile menu and closing offers after their deadline.
- `scripts/` holds the validator, the local server and the link checker.

The colours are those of the OEG logo: blue `#236cb5`, red `#ee2c31`, and `#c4161c` for red text, which needs more contrast on white.

## Publishing on GitHub Pages

`.github/workflows/pages.yml` publishes the site on GitHub Pages. It runs:

- on every push to `master` (or `main`);
- by hand, from the **Actions** tab;
- every day at 05:00 UTC, so that offers close when their deadline passes.

Each run:

1. installs the dependencies (`npm ci`);
2. validates the data;
3. builds the site with the right prefix: `/<repository>/` for a project site, `/` for `<user>.github.io` or a custom domain;
4. checks every internal link;
5. publishes `dist/`.

The first time, set **Settings › Pages › Build and deployment › Source** to **GitHub Actions**. `node_modules/` and `dist/` are not committed (`.gitignore`).

To try the same build locally:

```bash
npm ci
npm run build -- --base=/website/
npm run check-links -- --base=/website/
```

## Where the content comes from

- **Original site:** texts, people, projects, technologies, ontologies, news, events and offers come from the previous OEG website.
  - Every news item has a date in `data/news.csv`.
  - `date_source` says how the date was found.
  - When only the year is known, the date is 1 January.
- **Group CV (November 2026):** updates people, projects, theses, software registrations, standardization activities and the group's history. Pages that use it say so.
- **Publications** (`source` column in `data/publications.csv`):
  - up to 2019: the UPM Digital Archive (`oa.upm.es`);
  - from 2020: the group CV, with references kept as the CV writes them;
  - from 2014: the publications that were still missing, taken from the Google Scholar profiles of the current members (December 2026), with title, authors and venue.
  - The publication type is guessed from the text.
  - Scholar profiles may include work done outside the group, and preprints of later papers. These entries were not reviewed one by one.
