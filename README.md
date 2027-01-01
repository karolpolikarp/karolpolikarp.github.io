# karolwilczynski.com

Personal website of Karol Polikarp Wilczyński: work where AI meets law and public administration, and the
tools built along the way.

**Live site**: [karolwilczynski.com](https://karolwilczynski.com)

## What is on the site

- **Hero**: introduction with Experience / Education / Skills tabs (keyboard-navigable) and calls to action.
- **Projects** (`#projekty`):
  - the „Gablota”: a list of projects by theme, then one tile per project (Urzędnik i AI, Parawan, JakiePrawo.pl, Zorza,
    AutoMargiela, Candor, Overlord, Kamerton, Ostatni gasi światło, Majeranek, UpFor.pl), each linking to its live site;
  - **tools**: smaller open tools and scripts;
  - **Data Science**: notebook projects in a bento grid;
  - **Activity on GitHub** (`#github-activity`): the GitHub contribution grid of the last 12 months with three
    numbers (contributions, active days, longest streak), refreshed at every deploy and once a day.
- **Public talks** (`#wystapienia`): conferences, webinars and expert meetings, 2025-2026.
- **Writing** (`/teksty/`): articles (`/teksty/<slug>/`, PL and EN, with sources), case studies on how news travels, and the
  newsletter sign-up.
- **Contact** (`#kontakt`): email (obfuscated against scrapers), GitHub, LinkedIn.
- Case studies at `/case/<slug>/` are written but not published yet („wkrótce”, `noindex`).
- About / Skills / Blog sections exist in the markup but are hidden for now.

## Features

- **Animations „Od paragrafu do parametru”** ("from paragraph to parameter"): particles gather into `§` (law)
  and `{ }` (code) in the contact section (the hero keeps only drifting dust), plus number scramble, a scroll progress bar and
  scroll-driven reveals. All of it honours `prefers-reduced-motion` and pauses when off-screen.
- **PL/EN toggle**: the page is Polish-first. English is swapped in live on the client from `data-en*`
  attributes, and the choice is remembered.
- **Dark / light mode**: theme toggle with a remembered preference.
- **Responsive**: mobile and desktop layouts around a 768px breakpoint.
- **Accessibility**: semantic HTML, skip links, ARIA labels (translated too), keyboard-operable tabs.
- **SEO**: Open Graph / Twitter cards, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`.
- **Easter eggs**: a Windows 95-style footer clock, and something behind the Konami code.

## Tech stack

- Vanilla HTML5, CSS3 (custom properties) and JavaScript (ES6+). No framework, no npm, no build step.
- Fonts: Playfair Display, DM Sans and JetBrains Mono (Google Fonts, loaded asynchronously).
- Particle engine: a small ES module (`particle-morph.js`) on canvas, fetched only after the page has loaded.
- Hosting: GitHub Pages with a custom domain.

## Running locally

```bash
python -m http.server 8000
# or
npx serve -l 8000
```

Then open <http://localhost:8000/>. Use a local server rather than opening files directly: the case-study pages
load styles, scripts and images by absolute paths (`/style.css`, `/script.js`), so they will not render from
`file://`.

Checks need [Deno](https://deno.com) 2.8 (the version CI uses); nothing else to install.

```bash
deno task ci      # everything CI runs: lint, typecheck, tests
deno task test    # only the tests in .github/checks/
deno test --allow-read .github/checks/js/script_test.js --filter konami   # one file, one topic
```

The GitHub activity grid needs a data file that only the deploy writes. To see it locally (needs `gh auth login`):

```bash
bash .github/scripts/github-contributions.sh assets/data/github-contributions.json
```

The tests read the repo files and never open a browser, so check layout changes by eye at 375, 768 and 1440 px,
in both themes and both languages.

## Deployment

Pushing to `master` deploys the site through GitHub Pages via `.github/workflows/pages.yml`, which publishes the site files without the repo notes. Files are served as they are; there is nothing to
build. After changing `style.css` or `script.js`, bump the `?v=` cache-busting query in `index.html` and in
every `case/*/index.html`, `teksty/index.html` and `teksty/*/index.html` (the checks fail if the values differ). A red check stops the deploy. The workflow also
runs once a day to refresh the GitHub activity data (`assets/data/github-contributions.json`, written into the
deploy only, never committed).

## Project structure

```
.
├── index.html             # Home page
├── style.css              # All styles (home + case studies)
├── script.js              # Theme, language, navigation, tabs, effects
├── particle-morph.js      # Particle morphing engine (ES module)
├── particles.js           # Hero and contact particle scenes
├── case/<slug>/index.html # Case-study pages
├── 404.html               # Custom 404 page
├── assets/images/         # Screenshots (WebP), photo, social card
├── assets/videos/         # Hover clips for project tiles
├── assets/data/           # Generated at deploy (GitHub activity), not in git
├── sitemap.xml, robots.txt, llms.txt, manifest.webmanifest
├── .well-known/security.txt
├── deno.json              # Lint config and tasks (no build)
├── .github/               # Deploy and checks workflows, tests in checks/
├── docs/                  # Plans, older handoffs, image sources (not published)
├── CHANGELOG.md           # Changes by deploy date
├── ROADMAP.md             # Now / Next / Later
├── BACKLOG.md             # Deferred tasks
├── DESIGN.md              # Visual system
├── HANDOFF.md             # Current session handoff
└── CLAUDE.md              # Notes for AI coding assistants
```

## Contact

- **Email**: on the website
- **GitHub**: [@karolpolikarp](https://github.com/karolpolikarp)
- **LinkedIn**: [Karol Polikarp Wilczyński](https://linkedin.com/in/karolpwilczynski)

## License

© 2025–2026 Karol Polikarp Wilczyński. All rights reserved.
