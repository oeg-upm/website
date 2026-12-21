# Ontology Engineering Group (OEG) website

Website of the Ontology Engineering Group (OEG) of Universidad Politécnica de Madrid, in Spanish (`/es/`) and English (`/en/`).

The website is available at [https://oeg-upm.github.io/website/](https://oeg-upm.github.io/website/)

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
| Former members (name only, listed at the end of People) | `data/former_members.csv` | — |
| Projects | `data/projects.csv` (`start`, `end`, `reference`) | `content/<lang>/projects/<id>.md` |
| Research areas | `data/research_areas.csv` | `content/<lang>/research-areas/<id>.md` |
| Technologies and ontologies | `data/technologies.csv`, `data/ontologies.csv` (`status`: active, partially-active or deprecated; `website`, `repository`) | `content/<lang>/technologies/`, `content/<lang>/ontologies/` |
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
| `github` | the GitHub user name (or the address of the profile) | `oeg-upm` |
| `imarina` | the iMarina ID: the number at the end of the person's address in the [UPM Portal Científico](https://portalcientifico.upm.es/) | `310706` |

Projects have two more columns in `data/projects.csv`:

- `areas`: the research areas of the project, as ids of `data/research_areas.csv` separated by `;` (for example `semantic-web;ontological-engineering`). The project page shows them as tags, and each area page lists its projects.
- `imarina`: the iMarina ID of the project, if it has one.

`data/publications.csv` and `data/theses.csv` also have an `imarina` column for the iMarina ID of each item, when it exists.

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
