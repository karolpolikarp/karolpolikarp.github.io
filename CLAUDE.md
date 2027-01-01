# CLAUDE.md

This file provides guidance for AI assistants working on this repository.

## Stan
2027-01-01: nowe okładki i klipy kafli Gabloty z obecnych wersji stron (bez zmian: okładka JakiePrawo.pl oraz okładka i klip Overlorda, bo nadal się zgadzają) i siatka „Aktywność na GitHubie” (`#github-activity`) na końcu `#projekty`, na prośbę autora (wcześniej tylko na lokalnej gałęzi). Na produkcji od 2027-01-01 (gałąź `overlord/zaktualizuj-okladki-projektow-i-0101-122106`, bez PR); `style.css?v=179`, `script.js?v=71`. Kamerton i UpFor.pl odpowiadały tego dnia 402 (wdrożenia wstrzymane na Vercelu), więc ich okładki i klipy powstały z lokalnie uruchomionego kodu gałęzi głównej. Po pierwszym wdrożeniu sprawdzić w logu `pages.yml`, że dane siatki przychodzą z API z tokenem workflow.
2026-12-28 (2): nad kaflami Gabloty stoi spis projektów `nav.g-index` (pięć grup, ikony projektów, linki `#projekt-<slug>`), a kafle idą w tej samej kolejności: Urzędnik i AI, Parawan, JakiePrawo.pl, Zorza, AutoMargiela, Candor, Overlord, Kamerton, Ostatni gasi światło, Majeranek, UpFor.pl, Narzędzia (zgoda autora 2026-12-28). Na produkcji od 2026-12-28; `style.css?v=178`.
2026-12-28: w Gablocie nowe kafle Overlord i „Ostatni gasi światło” (po angielsku „Last One Gets the Lights”), kafel Nimbuhold usunięty razem ze zrzutem i klipem (prośba autora). Rząd Overlord, gra, Candor ma 4 + 4 + 4 kolumny, a JakiePrawo.pl na tablecie (768–1099 px) zajmuje cały rząd. Na produkcji od 2026-12-28 (gałąź `overlord/dodaj-do-projektow-overlorda-i-1228-105744`, bez PR); `style.css?v=177`.
2026-12-27 (4): audyt z 2026-12-18 pogodzony z aktualnym `master` na gałęzi `claude/audyt-wdrozenie` (jego poprawki i testy; testy obejmują teraz także `/teksty/` i artykuły). Na produkcji od 2026-12-27, razem z menu na tablecie w jednej linii i adresem e-mail na `/teksty/`, który zostaje po zmianie języka; `style.css?v=176`, `script.js?v=70`. Raporty audytu nie trafiają do publicznego repo: leżą w `docs/audyt/` na lokalnej gałęzi `audyt/2026-12-18`, której nie wypychać. Otwarte decyzje: #23.
2026-12-27 (2): pierwszy artykuł, `/teksty/meat-api/` („Meat API: człowiek między jednym AI a drugim”), w sekcji „Artykuły” zakładki „Teksty”. Przeniesiony z gałęzi `overlord/przygotuj-na-strone-artykul-o-1225-003530` (tam pod `/blog/meat-api/`, z pełną historią zmian). Karty na stronie głównej nie ma, wejściem jest zakładka. Zasady: sekcja „Articles”.
2026-12-27 (3): PR #120 na produkcji: link do zapisu na newsletter na końcu artykułu, gwiazdka logo nie spada pod litery (było do 320 px i od 769 do 900 px), menu podświetla „Teksty” także na liście `/teksty/`; `style.css?v=174`.
2026-12-27: własny pomiar odwiedzin `pomiar.js` na 13 podstronach, strona `/prywatnosc/` i odnośnik w stopce (gałąź `claude/pomiar-strony`, zgoda autora na wystawienie). Dane idą do serwera pomiaru gry „Ostatni gasi światło” (repo karmaul; serwer z listą zdarzeń strony i migracją bazy działa od 2026-12-27). Odczyt i podgląd na żywo: repo karmaul, `docs/analityka.md` (`node packages/swiatlo/scripts/zywo.mjs --strona kw`, `dane.mjs 7 --strona kw`).
2026-12-27: podstrona `/teksty/` opublikowana (case studies z ZORZY, zapis na newsletter i zaproszenia przez Brevo, marmur w tle zamiast kropek, „Teksty” w nawigacji). Próbny zapis potwierdzony 26.12: newsletter, projekty i źródło zapisują się w Brevo (#22).
2026-12-18: audyt 6 obszarów na gałęzi `audyt/2026-12-18`: raporty i lista decyzji (tylko lokalnie, `docs/audyt/` na tej gałęzi), do tego `CHANGELOG.md` i `ROADMAP.md`. Testy: 85 → 180. PR #116 i #117 są na produkcji od 2026-12-22.
2026-12-14 (2): sprint z `docs/SPRINT.md` wykonany na gałęzi `auto/2026-12-14-sprint` (PR #117, szkic; baza: PR #116). Bez trzeciego commita zadania 04 (hero na telefonie, decyzja autora). Wdrożenie rusza dopiero po zielonym `deno task ci`. Handoff: `HANDOFF.md`.
2026-12-14: przegląd `/powrot`: produkcja działa, PR #116 nadal czeka na merge (#20), sprint z `docs/SPRINT.md` (10.12) nierozpoczęty (#21). Raport: STATUS.md.
2026-12-06 (2): audyt 6 wymiarów z weryfikacją, 5 potwierdzonych błędów naprawionych w PR #116 (czeka na merge). Odrzucone przez weryfikatorów: „martwy CSS” karuzeli i kafli, obraz marmuru 207 KB, 4 h cache, nieużywane obrazy. PL/EN bez błędów.
2026-12-06: PR #115 na produkcji: Pages wdrażane przez GitHub Actions bez notatek repo (#12), data KSP 21.07.2025 (#16), usunięty `MagneticButtons` (#5). PR #108 zamknięty (#4). Raport: STATUS.md.
2026-11-29: SEO na produkcji (PR #114). Cloudflare przestawione (#11). Linki zwrotne w 6 repo projektów: lokalne commity bez pusha (#13). Handoff: `docs/handoff-2026-11-29.md`.
2026-11-26: na produkcję idzie Gmach 1 (marmur Verde Alpi / Calacatta + złoto, marmur w hero), teksty z 8.11 i nowe stanowisko (radca, Wydział Wdrożeń MC). Studia przypadku nadal wstrzymane.

## Backlog
- #4 ZROBIONE 2026-12-06: PR #108 zamknięty
- #5 ZROBIONE 2026-12-06 (gałąź `claude/seo-po-wdrozeniu`): `MagneticButtons` usunięty, `script.js?v=67`, `deno lint` czysty
- #6 Posprzątać stare gałęzie (NIE material-v1..v8 ani wersja-zielona, dopóki #9 nierozstrzygnięte). 2026-12-14: `git worktree prune` usunął 9 martwych wpisów, gałęzie bez zmian
- #7 Publikacja studiów przypadku (decyzja autora)
- #8 Test na telefonie <484 px, Safari, Firefox
- #9 Gmach: wybrany i wdrożony Gmach 1 (26.11). Do posprzątania: gałęzie `claude/gmach-2..5`, `claude/material-v1..v8`, worktree `E:\wt\gmach-N`
- #10 Gałąź `claude/wersja-zielona` (24.10, uspokojona zieleń phthalo): decyzja albo usunięcie
- #11 ZROBIONE 2026-11-29: Cloudflare Security → Settings → „AI Crawler and Agent access policies”: Training = Allow, „Bot Preference Sync” (managed robots.txt) wyłączone; Always Use HTTPS działa (301). Boty AI dostają 200 na domenie i subdomenach
- #12 ZROBIONE 2026-12-06 (PR #115, Pages `build_type=workflow`; /CLAUDE.md, /docs/ itd. dają 404, 43 zasoby strony 200). Historia: notatki repo (CLAUDE.md, BACKLOG.md, DESIGN.md, README.md, deno.json, po merge także `docs/`) są publiczne pod domeną; robots.txt je blokuje. 2026-12-06: gotowy `.github/workflows/pages.yml` (wszystkie pliki z gita oprócz `*.md`, `docs/`, `.github/`, `deno.json`). Włączenie przy merge do master: `gh api -X PUT repos/karolpolikarp/karolpolikarp.github.io/pages -f build_type=workflow`, potem sprawdzić 404 na /CLAUDE.md i 200 na / i /case/zorza/. Cofnięcie: `-f build_type=legacy`
- #13 (2026-12-06: na produkcji link jest u candor i replica (+ `#person`), upfor i parawan (bez `#person`); brak u majeranek, nimbuhold, kamerton, promptyurzednika także po wyrenderowaniu JS (headless Chrome); jakieprawo linkuje tylko do /case/jakieprawo/ (noindex, wstrzymane studia). Commity: sonda `27dd818` już na origin/main; upfor `77bcb32c` na main bez pusha; majeranek `28a3bc58` na gałęzi `claude/powrot-2026-12-06` (wypchniętej); jakieprawo `f1242cd` na `docs/mobile-wstrzymane` i `wip/b43-author-seo`; karmaul `81c4068` na `landing` bez upstream; automargiela `8ae4176` na `claude/python-automation-script-fbw53`.) (2026-11-29: lokalne commity bez pusha w majeranek, nimbuhold/karmaul, candor/sonda, jakieprawo, automargiela, upfor; do wypchnięcia i wdrożenia w każdym repo. Zostały zorza, kamerton, promptyurzednika: repo z niezapisanymi zmianami albo w tyle za origin) Linki zwrotne do karolwilczynski.com w stopkach projektów (zorza, kamerton, majeranek, promptyurzednika, nimbuhold, candor; jakieprawo linkuje do /case/jakieprawo/ zamiast strony głównej) + `author` z `@id` https://karolwilczynski.com/#person
- #14 Search Console: wysłać sitemap, „Poproś o zindeksowanie” /; Bing Webmaster Tools (import z GSC); LinkedIn: pole Witryna; GitHub: nazwa profilu i bio z aktualnym stanowiskiem; `gh repo edit karolpolikarp/parawan --homepage https://parawan.karolwilczynski.com/`
- #15 Treść pod frazy: 2026-11-29 autor NIE chce zmian w tekstach strony (hero, wstęp do Wystąpień, Parawan zostają). Nie proponować ponownie bez jego prośby. Ewentualny osobny artykuł „Piaskownice regulacyjne AI” (konspekt w `seo-raport-2026-11-29.md`) tylko na prośbę. Linki do organizatorów: 7 z 19 wystąpień ma, reszta bez publicznej strony
- #16 ZROBIONE 2026-12-06: data KSP 21.07.2025 (jak podaje MRiT, decyzja autora)
- #17 Prośby do organizatorów/PARP o aktualne bio (radca, Wydział Wdrożeń MC) i link do karolwilczynski.com; w tekstach zawsze „radca w Ministerstwie Cyfryzacji”, nie samo „radca” (myli z radcą prawnym z Kielc)
- #18 Zorza (kafel na stronie) odpowiada 6–7 s albo wcale (2026-12-06: 1 z 3 prób timeout 15 s; na Pi load 7–8, `intel-feed` lokalnie 6,7 s). Diagnoza: `C:\Users\karol\intel-feed\docs\diagnoza-2026-12-06-opoznienia.md` (blokady pętli Node przez zadania na bazie 1,9 GB na SD, do 47 s; plus obciążenie Pi przez inne sesje). Naprawa w repo intel-feed, nie tutaj
- #19 Kafle prowadzą do wolnych stron: candor ~5 s, replica (AutoMargiela) ~4 s, upfor.pl ~4 s (2026-12-06). Naprawa w repo projektów
- #20 ZROBIONE 2026-12-22: PR #116 (poprawki z audytu 2026-12-06) i PR #117 na produkcji
- #21 Sprint z `docs/SPRINT.md` (2026-12-10): 6 zadań `sprint/01..06` (kontrole CI, testy JS, pages.yml, CSS z hero na telefonie w ciemnym motywie, dostępność HTML, dokumentacja); nierozpoczęty 2026-12-14 rano, tego samego dnia zrobiony w PR #117 poza commitem 3 zadania 04. Na produkcji od 2026-12-22. Została decyzja o hero na telefonie (`HANDOFF.md`, pytanie 1)
- #22 Newsletter: dostawca Brevo (zgoda autora 2026-12-26), pola, listę, nadawcę i szablon zakłada `docs/brevo-ustaw.py --zapisz`, formularz tylko w panelu; newsletter wysyłać WYŁĄCZNIE do segmentu `NEWSLETTER = tak` (na liście są też osoby, które prosiły tylko o zaproszenie); przed pierwszą wysyłką wyłączyć śledzenie otwarć i kliknięć albo dopisać je do „Co się dzieje z Twoim adresem” (decyzja autora 2026-12-26: jedna lista dla wszystkich projektów, przed publikacją raportu ZORZY `/milion`). Konto, pola, lista, domena, nadawca, szablon i formularz „Strona” gotowe, adres w `action` wpisany. Próbny zapis potwierdzony 2026-12-26, `PROJEKTY` też się zapisuje (choć kod Simple HTML z Brevo pomija to pole). Przyciski raportu i strony ZORZY prowadzą od 27.12 na `/teksty/?z=<miejsce>#zapis`, bez `projekt=zorza`; opcja „Zorza” w formularzu zostaje jako zgłoszenie chęci korzystania w przyszłości, bez obietnicy zaproszenia (autor 2026-12-27: tych zapisów nie usuwać). Prośby o zaproszenie starsze niż 12 miesięcy usuwać ręcznie
- #23 Decyzje i poprawki po audycie 2026-12-18: otwarte D2, D3 i D5 do D10; lista z priorytetami w `docs/audyt/STATUS.md` na lokalnej gałęzi `audyt/2026-12-18`
- Reszta w `BACKLOG.md`

## Znane problemy
- Hero na telefonie w ciemnym motywie dostaje desktopową maskę marmuru: mobilna reguła `.hero::before` w bloku GMACH przegrywa z `[data-theme="dark"] .hero::before`. Poprawka czeka na decyzję autora (`HANDOFF.md`, pytanie 1).
- Kamerton (kamerton.karolwilczynski.com) i upfor.pl odpowiadają 402 „DEPLOYMENT_DISABLED” (2027-01-01): wdrożenia wstrzymane na Vercelu, kafle prowadzą do pustej strony. Naprawa w panelu Vercela, nie tutaj.
- upfor.pl odpowiada wolno (~4 s, 2026-11-25; 3,9 s 2026-12-06).
- Cloudflare dokleja do strony głównej meta `agent:instructions` i wyszukiwarkę `/.well-known/search` (AI Search dla agentów). Działa (2026-12-06); kod HTML w repo tego nie ma, to nie błąd.
- LinkedIn zwraca 999 automatom (sprawdzanie linków): to blokada botów, link działa.

## Project Overview

**karolwilczynski.com** is a personal portfolio website for Karol Polikarp Wilczynski, showcasing work at the intersection of AI, law, and public administration in Poland.

- **Type**: Static portfolio website (home page + case-study subpages under `/case/<slug>/`)
- **Stack**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Hosting**: GitHub Pages (auto-deploys from master branch)
- **Language**: Polish (pl_PL) primary, with a live client-side PL/EN toggle

> ⚠️ **`projekty/` sub-page is a deferred, separate effort — see `BACKLOG.md`.**
> The `projekty/` directory (a newer projects gallery) is **untracked in git, so it is NOT
> deployed and NOT crawled.** Do not casually edit it, link to it, or commit it as a side effect
> of unrelated work — it needs its own dedicated pass (commit + sitemap + cross-page data
> consistency + perf/a11y/i18n parity). All its open items live in `BACKLOG.md`. Improvements
> elsewhere should target the main page files (`index.html`, `style.css`, `script.js`, `404.html`).

## Quick Start

```bash
# Local development - no build process required
python -m http.server 8000
# or
npx serve -l 8000
# then open http://localhost:8000/ (and /case/zorza/ etc.)
```

Use a local server, not `file://`. The `/case/<slug>/` pages load `/style.css`, `/script.js`, icons and
images by absolute paths (and `script.js` imports `/particles.js`), so opened as files they render unstyled.
Opening `index.html` directly mostly works, but the particle scenes (ES module import) do not.

The „Aktywność na GitHubie” grid needs its data file, which only the deploy writes. Locally (needs `gh auth login`):
`bash .github/scripts/github-contributions.sh assets/data/github-contributions.json` (the folder is in `.gitignore`).
Without the file the section stays hidden and the console shows one warning.

## File Structure

```
/
├── index.html      # Main HTML (~1400 lines) - All page content and structure
├── style.css       # Styles (~6800 lines) - Complete design system (home + case studies)
├── script.js       # JavaScript (~1500 lines) - Interactive functionality
├── particle-morph.js # Particle morphing engine (ES module, // @ts-check, ~780 lines) - see "Animations"
├── particles.js    # The hero + contact particle scenes (ES module, ~440 lines, loaded after page load)
├── 404.html        # Custom 404 page (Polish, self-contained styles)
├── pomiar.js       # Visit measurement (page, time, scroll depth, clicks); no cookies, no storage - see "Visit measurement"
├── prywatnosc/index.html # Privacy page (PL + EN on one page, self-contained styles, noindex); linked from every footer
├── case/<slug>/index.html # Case-study subpages (zorza, jakieprawo, parawan, urzednik-i-ai, upfor, automargiela, majeranek, aigets, narzedzia, analizy-danych; ~500-660 lines each) - see "Case studies"
├── teksty/         # /teksty/: articles list + newsletter and invitation sign-up (own teksty.css, zapis.js with their own ?v=)
│   ├── artykul.css # Layout shared by all articles (columns, highlights, key sentences, sources, author's note)
│   └── <slug>/     # One article: index.html + figures.css + article.js (only if it has a demo) - see "Articles"
├── robots.txt      # Search engine crawl rules
├── sitemap.xml     # XML sitemap for SEO
├── llms.txt        # Plain-text site summary for LLM crawlers (pages, projects; case studies only after publication)
├── manifest.webmanifest # Web app manifest (name, description, icons, theme colour)
├── .well-known/
│   └── security.txt # Security contact
├── deno.json       # `deno lint` config + tasks `test` / `ci` (no lockfile) - no build
├── .github/
│   ├── workflows/pages.yml  # Deploy (build job on PRs too, deploy job on master)
│   ├── workflows/checks.yml # `deno task ci` on every PR, on pushes to master, sprint/**, auto/**, and before a deploy
│   ├── scripts/github-contributions.sh # GitHub activity data for #github-activity (pages.yml, also locally)
│   └── checks/      # Deno tests: site/ (HTML consistency, repeated facts, what gets published), js/ (script.js, particles.js, particle-morph.js)
├── docs/           # Plans, older handoffs, image sources (not published)
├── HANDOFF.md      # Current session handoff
├── CHANGELOG.md    # Keep a Changelog, by deploy date (the project has no version numbers)
├── ROADMAP.md      # Now / Next / Later
├── README.md       # Project documentation for humans
├── CLAUDE.md       # This file - AI assistant guidance
├── DESIGN.md       # Visual system and section rules (Gablota, tokens, what not to do)
├── BACKLOG.md      # Deferred tasks (incl. everything for the untracked `projekty/` sub-page)
└── assets/
    ├── images/     # Project screenshots (WebP), profile photo, OG card, easter egg images
    └── videos/     # Hover clips (GablotaVideo): kafle/ = Gablota tiles; the other clips belong to the case pages (October 2026, as their captions say), except overlord and ostatni-gasi-swiatlo (tiles) and automargiela-analityka (also the Data Science tile)
```

Favicons and app icons (`favicon.*`, `apple-touch-icon.png`, `icon-192/512.png`), `CNAME` and `.nojekyll` also
live in the root. Untracked local files (`projekty/`, `analytics/`, `analytics.js`, `stats.*`, notes such as
`STATUS.md` / `handoff-wrzesien.md` / `seo-raport-*.md`) are not part of the deployed site - do not commit them as a
side effect. Links to them in this file work only on the author's computer.

## Key Files & Their Purposes

### index.html
- Complete page structure with semantic HTML5
- Sections: nav, hero (Experience / Education / Skills tabs), projects (`#projekty`: the „Gablota” band
  `div.gablota#studia` with the list of projects `nav.g-index` and one tile per project, then the Data Science bento, then „Aktywność na GitHubie” `#github-activity`), talks (`#wystapienia`, map + list),
  contact (`#kontakt`, motto + tiles), footer. Nav order: Projekty, Wystąpienia publiczne, Teksty (`/teksty/`), Kontakt
- Hidden for now: `#o-mnie`, `#kompetencje`, `#blog` carry inline `style="display: none;"`; `#blog` (teasers for
  articles that do not exist yet) also sits inside `<template id="tpl-blog">` so search engines do not index it. Their markup, CSS and
  JS are kept on purpose so they can be switched back on later - do not delete them as "dead code"
- SEO meta tags (Open Graph, Twitter Cards, JSON-LD)
- Google Fonts imports (Playfair Display, DM Sans, JetBrains Mono)
- Theme color: `#004d2b` (British Racing Green)

### style.css
- **CSS Custom Properties** defined in `:root` for theming
- **Design tokens**: colors, spacing, typography, shadows, transitions
- **Dark mode**: Uses `[data-theme="dark"]` selector
- **Breakpoint**: 768px (mobile/desktop)
- **Key color palette**:
  - Primary: British Racing Green (`#004d2b` with variations)
  - Accent: Gold (`#c9a962`)
  - Neutrals: Warm cream tones

### script.js
Contains modular components (in order):
1. **SafeStorage** - `get`/`set` wrappers around `localStorage` (try/catch; private mode or blocked storage must
   not stop the script). Use it instead of calling `localStorage` directly
2. **ThemeManager** - Dark/light mode, persisted via SafeStorage, `aria-pressed` on the toggle
3. **LanguageManager** - Live PL/EN toggle via `data-en` / `data-en-html` attributes (also `<title data-en>`,
   `data-en-content` on the meta description, `data-en-aria` for `aria-label`, `data-en-alt` for `alt`)
4. **Mobile Navigation** - Hamburger menu toggle
5. **Smooth Scroll** - In-page `#` links: smooth scroll (instant under reduced motion), URL hash via
   `history.pushState`, focus moved to the target (temporary `tabindex="-1"` without a focus ring)
6. **ScrollAnimations** - IntersectionObserver-based reveals (`.fade-in-up`, `.skill-card`, `.education-list li`)
7. ~~MagneticButtons~~ - removed 2026-12-06 (switched off since 2026-10-25)
8. **Navbar Scroll Effect** - Adds `.nav-scrolled` class at 100px scroll
9. **Windows 95 Clock** - Footer time display
10. **cats easter egg** - `window.cats.show()` + Konami code (one overlay at a time, labels follow the language)
11. **EmailProtection** - Anti-scraper email obfuscation
12. **HeroTabs** - Experience / Education / Skills tab panels (keyboard-navigable)
13. **ProjectShowcase** - Former projects carousel; its markup was replaced by the Gablota (2026-10), the module
    exits early when `.showcase-carousel` is absent (tabs, JS-built dots and counter, screenshot galleries, swipe,
    autoplay with independent pause reasons: hover, focus, hidden tab, off-screen, user pause button)
14. **TechHighlighter** - Wraps known stack/brand names in `<span class="kw">`; re-runs on `languagechange`
15. **GablotaVideo** - A short silent clip plays over a tile's screenshot on hover/focus (desktop pointer only, never under reduced motion, loaded on first hover)
16. **NumberScramble** - Numbers marked `<span class="scramble-num">` in the HTML (PL and `data-en-html`) roll
    through `§¶{}<>/01#` when scrolled into view (painted over the real number from a CSS `::after`)
17. **ScrollProgress** - JS fallback for the gold scroll-progress bar under the nav
18. **TalksMap** - `#wystapienia`: pins drop in once on scroll; hovering an event lights its city pin and the other way round
19. **NavSpy** - The nav link of the section crossing the middle of the viewport gets `aria-current="true"` (home page only)
20. **ScrollMotion** - Staggered tile reveal (Gablota, Data Science) and stacked sticky „Kluczowe decyzje” cards on case pages
21. **CaseVisuals** - Case pages only: charts grow/draw once on screen, a gold dot runs along diagram edges, clips play only while visible
22. **GitHubActivity** - `#github-activity`: the GitHub contribution grid of the last 12 months (Monday-first weeks), three numbers, a tooltip per day, one diagonal wave on first view. Reads `/assets/data/github-contributions.json` (written at deploy); without it the section keeps `hidden`
23. **Particles loader** - `import('/particles.js')` after the `load` event, only on pages with a particle canvas

## Animations („Od paragrafu do parametru”)

Decorative layer added on top of the existing design (nothing else in the layout changes):
- **Current state (decision of 2026-10-25, see the next point): the hero shows only drifting dust; the `§ { }` sign is
  drawn in the contact section.** The description below is how the hero scene works when it draws the sign.
- **Hero particles** (`#heroParticles` inside `.hero-bg-decoration`): dust gathers into `§`, then `{ § }`,
  then settles as `§` on the left and `{ }` on the right (serif = law, mono = code). `freeSpot()` in `particles.js`
  searches the measured layout (text lines, photo, buttons, the whole timeline column) for the biggest empty spot:
  the two side margins on wide screens (`§` centred between the left edge and the text, `{ }` centred between the
  timeline and the right edge; every glyph is drawn centred on its ink, so `§` and the braces line up), otherwise one empty area (under the buttons, next to the greeting); on
  phones the sign sits behind the name. When the layout moves that spot (resize, language, tab), `reshape()`
  lets the particles flow there. Then it recedes into a quiet watermark and freezes once idle (12 s with a
  mouse, 6 s on touch; the pointer wakes it); the pointer repels particles.
- **2026-10-25:** the author moved the particle sign from the hero to the contact section: the hero scene keeps
  only the drifting dust (`count: 0` in `heroScene`, `particles.js`), the coloured glow spots behind it are off
  (`.hero-bg-decoration::before { content: none }`), and a small `.contact-finale` with `#finaleParticles` stands on
  its own between „Kontakt” and the motto (the author did not want it behind the motto; max 760px wide).
- **Contact motto** (`.contact-motto`): „Od paragrafu do parametru.” (`data-en-html`: one serif, „paragrafu” in
  the colour of `§`, „parametru” in the colour of `{ }`). The finale scene (`finaleScene()` in `particles.js`) starts only
  if a `#finaleParticles` canvas exists.
- **Number scramble**, **scroll progress bar**, **hero-tab timeline drawing** (CSS on
  `.hero-tab-panel.active`), **scroll-driven reveal** (`animation-timeline: view()` inside `@supports`).
- Particle colours come from `--pm-0/1`, `--pm-dust`, `--pm-blend`, `--pm-alpha`, `--pm-size` (both themes, `style.css`).
  Light theme: deep inks (`--color-primary`, `--pm-gold-deep`), opaque `source-over`, 1.3x dots; dark theme: additive glow.
  The light hero also gets the warm glow the dark hero has (`[data-theme="light"] .hero`).
- Engine: one shared `requestAnimationFrame` loop for all canvases, pauses off-screen and in hidden tabs,
  freezes once settled and idle (12 s with a mouse, 6 s on touch; the pointer wakes it), `devicePixelRatio`
  capped, mobile particle counts at the site breakpoint (768px). Shapes are sampled after the fonts load;
  `reshape()` re-samples them when the hero layout moves the sign (or late fonts arrive) and the particles
  flow to the new spot. The static glow that stood in for missing particles (`.hero-bg-decoration::before`) is off since 2026-10-25.
- **Every effect honours `prefers-reduced-motion`**: particles draw the settled shape once, scramble and
  the scroll progress bar are off, CSS animations are wrapped in `prefers-reduced-motion: no-preference`.
- Typecheck/lint with `deno check particle-morph.js particles.js` and `deno lint`. `deno.json` holds the lint
  config: it excludes the untracked/deferred code (`projekty/`, `analytics/`, `analytics.js`, `stats.js`,
  `.claude/`) and turns off `no-window` / `no-window-prefix` (browser code); every other recommended rule stays on.
- When changing `particle-morph.js`, bump the `?v=` in its import inside `particles.js`; when changing
  `particles.js`, bump the `?v=` in the loader at the end of `script.js` (see also "Cache busting").

## SEO

- Visible content change on the home page: update `sitemap.xml` `<lastmod>` and `dateModified` in the
  `ProfilePage` JSON-LD node to the same date, in the same commit. Keep `llms.txt` (incl. its date) in step.
- Talks link to the organiser page only when it is verified official (`a.talk-link` inside `p.talk-event`, text in an inner `span data-en`, plus `sr-only` „otwiera się w nowej karcie”). Organiser pages that name him also go to `Person.subjectOf`.
- JSON-LD in `index.html`: `Person` (`@id` `#person`, name variants in `alternateName`, PL+EN `jobTitle`),
  `WebSite`, `ProfilePage`, `ItemList` `#projekty` with one `WebApplication` per Gablota tile (live URL only,
  `sameAs` repo only for public repos). A new tile gets an entry there too.
- Title max ~60 chars, description max ~155, same text in og:/twitter: tags and `WebSite.description`.

## Visit measurement (`pomiar.js`)

- Loaded with `<script src="/pomiar.js?v=N" defer>` on the home page, `/teksty/`, every case study and every article (not on `404.html` and `/prywatnosc/`). Bump its `?v=` on all pages when the file changes; `pomiar_test.js` checks that every page carries one tag with the same value and the footer link to `/prywatnosc/`.
- It sends batches to `https://ogs.karolwilczynski.com/api/dane` (the measurement server of the game "Ostatni gasi światło", repo `karmaul`, `packages/swiatlo`). The event list and formats are owned by `packages/swiatlo/src/pomiar/zdarzenia.ts` (`ZDARZENIA_STRONY`); the server drops anything else. The patterns copied into `.github/checks/js/pomiar_test.js` must change together with that file.
- Rules that must hold (tests enforce them): no cookies, no localStorage or sessionStorage, no text from the page, no form values; a click is named by the link target or by an id/class from the markup. Off the production host, under automation and with Global Privacy Control or Do Not Track it sends nothing, so local previews do not count as traffic.
- A new kind of recorded data needs a sentence on `/prywatnosc/` (both languages) and a new date there.
- A clearer click name for a button: add `data-pomiar="name"` to it. Reading the data and the live view: repo `karmaul`, `docs/analityka.md`.

## Cache busting (`?v=`)

- **Changing `style.css` or `script.js` requires bumping its `?v=` in `index.html` AND in every
  `case/*/index.html`, in `teksty/index.html` and `teksty/*/index.html`, all to one shared value** (the case pages load the same files by absolute path, so a
  page left on the old value serves a stale stylesheet/script from cache). Check before committing - each file
  must show exactly one value across all pages (`deno task test` checks it):
  ```bash
  grep -n 'style.css?v=\|script.js?v=' index.html case/*/index.html teksty/index.html teksty/*/index.html
  ```
- `teksty/artykul.css`, `figures.css` and `article.js` have their own `?v=`; bump it when the file changes after deploy.
- `404.html` has its own inline styles and does not load `style.css` / `script.js`.
- Images use their own `?v=` on the `src` when a file is replaced under the same name.

## Coding Conventions

### HTML
- Use semantic elements (`<section>`, `<article>`, `<nav>`, etc.)
- Include ARIA labels on interactive elements
- A link with `target="_blank"` gets `aria-describedby="nt-desc"` (the hidden „otwiera się w nowej karcie”, one per page; checked)
- Polish-primary content; give every new user-facing string a `data-en` (or `data-en-html`) counterpart for the live PL/EN toggle
- Classes use kebab-case (e.g., `hero-content`, `g-tile`)

### CSS
- Use CSS custom properties for colors, not hardcoded values
- Follow existing naming: `.section-name`, `.section-name-element`
- Mobile-first approach with `@media (min-width: 768px)` for desktop
- Transitions use `var(--transition-base)` (250ms)
- Maintain dark mode support: always add `[data-theme="dark"]` variants

### JavaScript
- The English text of a list item goes into its `data-en`, never into `script.js` by position (`:nth-child`): a new entry would shift every title (checked)
- Vanilla ES6+ only - no frameworks or libraries
- Start a module with `initSafely('Name', Name)` (top of `script.js`), not a bare `Name.init()`: one failing module must not stop the rest. A module that needs `IntersectionObserver` checks `'IntersectionObserver' in window` first
- Module pattern with object literals (e.g., `const ThemeManager = { ... }`); exception: the particle engine
  (`particle-morph.js`) is an ES module with a class, because one page runs several instances
- Use `addEventListener` for event binding
- Desktop-only (mouse) features: new code checks `matchMedia('(hover: hover) and (pointer: fine)')` (a touch
  laptop with a mouse counts as desktop)
- Use `requestAnimationFrame` for animations
- Use `IntersectionObserver` for scroll-triggered effects

## Common Tasks

### Adding a New Project to the Gablota
1. In `index.html` (`div.gablota#studia` → `.gablota-grid`), copy an `<article class="g-tile …">`; size class
   `g-tile--xl` / `--m` / `--s` plus a grid-placement class such as `g-zorza` (search `style.css` for `.g-tile--xl`; layout rules in `DESIGN.md`)
2. Tile = `.g-main` stretched link to the project's live site in a new tab (`aria-label` + `data-en-aria`), `.g-shot` with a WebP screenshot
   (`width`/`height`, `alt` + `data-en-alt`), `.g-cap` with `.g-status`, `.g-name`, `.g-kind`, one `.g-desc` paragraph with one or two `strong.g-hl` phrases, then `.g-foot`: optionally one number
   (`.g-num` with `.g-num-v`, `.g-num-k`, `.g-num-d`) and the `.g-ext` live/repo links in `.g-links`; last, the closing bar.
   While the case studies are on hold the bar is `<span class="g-read g-read--soon">` without a link (a link to `/case/` on the
   home page fails `deno task ci`); after publication it is a link „Czytaj studium przypadku … N min →” (~200 words/min)
3. Small tools go into the `.g-tools-list` (link to the GitHub repo; `/case/narzedzia/#<anchor>` after publication)
4. The tile gets `id="projekt-<slug>"` and an entry in its group of `nav.g-index` above the tiles, at the same place in the order (checked),
   with the project's own app icon (`assets/images/icons/<slug>.webp`, 96×96)
5. Same commit: a `WebApplication` node in the `ItemList` JSON-LD (the checks compare it with the tiles), a line in `llms.txt`,
   the list in `README.md`, the dates from "SEO", then `deno task ci`

### Modifying Colors
1. Edit CSS custom properties in the first `:root` block of `style.css`. Later `:root` blocks hold their own sets: particles
   (`--pm-*`), Gablota (`--g-*`), phthalo, case visuals, GMACH materials. `--color-text-secondary` and `--color-text-tertiary`
   are set to `--color-text` in the block "NO GREY TEXT (author's rule)", so changing them at the top has no effect
2. Update both light and dark mode values (dark values live in the `[data-theme="dark"]` block right after `:root`)
3. Key variables: `--color-primary` (+ `-light`, `-dark`, `-subtle`, `-glow`, `-gradient`; dark mode adds
   `--color-primary-on-dark`), `--color-accent` (+ `-light`, `-dark`, `-subtle`), `--color-burgundy*`,
   neutrals `--color-bg`, `--color-bg-alt`, `--color-bg-accent`, `--color-surface`, `--color-border*`,
   `--color-text`, `--color-text-secondary`, `--color-text-tertiary`; particle colours `--pm-*`

### Adding Dark Mode Support for New Elements
1. Add base styles in light mode
2. Add dark mode overrides under `[data-theme="dark"]` selector
3. Test by toggling theme button in navigation

### Working with the PL/EN toggle
1. Add `data-en="English text"` to any new user-facing element (or `data-en-html` if it contains markup)
2. For attributes: `data-en-aria="…"` (aria-label), `data-en-alt="…"` (image alt) or `data-en-content="…"` (meta description); the page title is `<title data-en="…">`.
   Never put `data-en` on an element that has child elements (an icon inside a link would be wiped) - wrap the text in `<span data-en>`
3. The choice persists in `localStorage` and fires a `languagechange` event for JS-built UI

## Critical Guidelines

### DO
- Preserve the British Racing Green (`#004d2b`) color scheme
- Maintain responsive design (test at mobile and desktop widths)
- Keep dark mode parity with all changes
- Use existing CSS custom properties
- Test interactive elements (Gablota tiles and links, theme & language toggles, navigation)
- Preserve the Windows 95 aesthetic elements

### DO NOT
- Add npm dependencies or build tools (keep vanilla stack)
- Remove or break the cats easter egg (`window.cats.show` / Konami code)
- Hardcode colors - use CSS variables
- Break the email obfuscation security feature
- Remove ARIA labels or accessibility features
- Add user-facing text without a `data-en` counterpart (it silently won't translate)

## Testing Checklist

Before committing changes, verify:
- [ ] `deno task ci` is green (lint, typecheck, tests)
- [ ] Page loads without console errors
- [ ] Theme toggle works and persists on reload
- [ ] Mobile navigation opens/closes correctly
- [ ] All sections scroll smoothly
- [ ] PL/EN toggle translates every section
- [ ] Animations trigger on scroll
- [ ] Layout works at 375px, 768px, and 1440px widths
- [ ] Dark mode displays correctly

## Deploy

- **Automatic**: Push to `master` runs `.github/workflows/pages.yml` (Pages source = GitHub Actions since 2026-12-06). It publishes every tracked file except `*.md`, `docs/`, `.github/`, `deno.(json|jsonc|lock)`, `.gitignore`, and checks the packed artifact (`.well-known/security.txt` in, notes out); a new site file needs no config, a new notes file must match that filter. The build also writes `_site/assets/data/github-contributions.json` (`.github/scripts/github-contributions.sh`: GitHub GraphQL API with the workflow token, else the copy already live, else nothing; it never fails the build) and the workflow runs daily at 03:17 UTC (`schedule`) to refresh it. GitHub pauses schedules after 60 days without commits; the grid then shows its last date. Rollback: `gh api -X PUT repos/karolpolikarp/karolpolikarp.github.io/pages -f build_type=legacy`
- **URL**: https://karolwilczynski.com
- **No build step**: Files are served directly
- **Checks**: `deno task ci` (lint, typecheck, tests in `.github/checks/`) locally and in `.github/workflows/checks.yml`; `pages.yml` calls it first, so a red check stops the deploy.
  One file or one test: `deno test --allow-read .github/checks/js/script_test.js --filter konami`
- **Constants to change together with the content**: `CASE_STUDIES_ON_HOLD`, `START_LABEL`, `LINKEDIN_URL` in `.github/checks/site/lib.js`,
  `KEPT_FOR_CAROUSEL` in `site_test.js`, allowed file types in `publish_test.js` (a new type of site file, e.g. a `.pdf`, needs an entry there)

## Git Workflow

- Feature branches: `claude/<temat>`; also `auto/<data>-<temat>` and `sprint/NN-<temat>` (pushes to those two run the checks even without a PR)
- PR workflow with merge to master
- Commit messages: Conventional Commits with a Polish description, e.g. `fix(site): …`, `test(js): …`

## Project Sections Reference

| Section | ID | Purpose |
|---------|-----|---------|
| Navigation | `.nav` | Logo, links, theme toggle |
| Hero | `#hero` | Introduction, Experience / Education / Skills tabs, CTA, drifting dust (particles) |
| Projects | `#projekty` | Gablota band (one tile per project), Data Science bento, „Aktywność na GitHubie” (`#github-activity`, GitHub contribution grid) |
| Talks | `#wystapienia` | Public talks: map of cities + list of events (TalksMap) |
| Case studies | `#studia` | The Gablota band itself; tiles link to `/case/<slug>/` after publication (on hold now) |
| About | `#o-mnie` | Personal background (**hidden**, `display: none`, kept for later) |
| Skills | `#kompetencje` | Core competencies (**hidden**, kept for later) |
| Blog | `#blog` | Publication previews (**hidden**, kept for later) |
| Contact | `#kontakt` | Email (obfuscated), GitHub, LinkedIn, `§ { }` particle sign, motto |
| Footer | `footer` | Windows 95 clock |

## Easter Eggs

The site includes hidden features:
1. **Cat photos**: `window.cats.show('Pimpek' | 'Fryderyk' | 'Both')` in the devtools console, or the Konami code (Up Up Down Down Left Right Left Right B A) on the page
2. **Windows 95 clock**: Real-time clock in footer

Preserve these features when making changes.

## Performance Notes

- No build process overhead
- Minimal external dependencies (only Google Fonts)
- Images should be optimized before adding (WebP preferred; `assets/images/` is ~9.4 MB, `assets/videos/` ~7 MB in total)
- Use `loading="lazy"` on images below the fold
- IntersectionObserver used for efficient scroll animations
- Particle modules are fetched only after the `load` event, so they never compete with the first paint

## Articles

- `teksty/<slug>/index.html` links `/style.css`, `/teksty/artykul.css` and its own `figures.css`; navigation, footer, fonts and the
  theme script are copied 1:1 from the case pages, except `aria-current="true"` on „Teksty” in the menu (checked). An article is: opening (photograph edge to edge, the title set into its bottom left corner in a block of the page colour that casts a shadow on the photograph; the caption right under
  the photograph, beside the title; under the title, on the same left edge, deck and AI badge with author and date; below 1080px in one column: photograph, caption, title), contents (`nav.art-toc`: number, title, one phrase per part), introduction with the claim, then 4 to 6 numbered parts
  (150 to 300 words each). In the code the title comes before the photograph (screen readers). Every part is a `section.art-sec` and opens the same way: `.art-chapter` (gold numeral + `h2` on green marble), a paragraph, at least one
  picture, one highlight and one punchline. Punchlines: `.art-key` = one sentence per part (part 4 of `meat-api` has two: the rulings and the product directive), large serif across both columns between two green lines, a gold line under its core (`mark.art-hl`); `.art-key--main` = only the
  claim and the last thought, the largest type on a flat green band (`--art-green`) edge to edge. Framing: every picture that does not touch the window edges is a mounted print (`--art-mat`, `--art-r`, `--art-lift`), marble and green bands cast a soft shadow (`--art-cast`), captions stand 0.9rem from the frame. The author praised this layout
  and wanted it only better framed (2026-12-26), after rejecting the same article rebuilt on rounded sheets on a green ground, as in his Overlord app („okropnie”, commit `58683bc`): no sheets, cards or panels, change it in small steps. He asked for less gold and marble („kiczowato”) and stronger punchlines on 2026-12-26: he had just
  rejected a title in gold leaf on marble, marble under the contents and the ending, gold-foil edges. So marble stands only under `.art-chapter`; gold is the numerals, the highlights and the „AI” field.
  `--art-stone` = `assets/images/materials/verde-wide.webp`, 1440 px, or `verde-wide-2x.webp`, 2880 px, from 1.2 dppx or 1441 px up: the site's Verde Alpi rebuilt with sharp CC0 textures, recipe in
  `docs/ilustracje-meat-api.md`, under `--art-veil`. He also rejected an upscaled, soft slab (2026-12-25): check new stone at 200%.
  When the image or the veil changes, measure the contrast again (cream text ≥ 4.5, big gold numerals ≥ 3); text on the marble is serif 700 with `--art-halo` (a dark glow that quiets the veins right at the letters).
  Aim at 8 minutes or less (the author's wish). `meat-api` is the exception: his later requests (more legal theses, then the Deloitte case, the BetterUp survey and the 97% put back) took it to 10 minutes (up to 2099 words); do not let it grow further, a longer sentence there needs a cut elsewhere. A part is a list of
  `.art-row`: from 1080px `.art-body` sits in the right column (the left one is for an `h3`, if a part needs it), below that it is one
  column. The text is continuous prose: no lists, timelines, cards or big numbers beside it (removed 2026-12-25, see Voice). Classes: `.art-key` (see above), `mark.art-hl` (highlight inside a paragraph), `.art-after` (the conclusion on a beige band, right under its illustration), `.art-fig`, `.art-wide` / `.art-full` / `.art-band` (wider than the text; `--art-inset` keeps the same left edge), `.art-sources`.
- Illustrations of `meat-api` are public domain photographs, prints and paintings (`assets/images/teksty/meat-api/<name>.webp` + `<name>-900.webp`
  in `srcset`; origin, licence and crop of each: `docs/ilustracje-meat-api.md`). At most one work per thought, and it has to show that thought
  literally. Classes: `.art-plate` (text width of both columns), `--side` (caption beside it; `--flip` puts it on the left and the picture in the text column; alternate the two down the page), `--full` (edge to edge; `--at` sets the
  crop); the caption links the picture with the text, `.art-credit` names the author unless the sentence already does, and every work is listed with a link in `.art-sources`. The author rejected cartoon SVG and marble slabs
  as illustrations (both 2026-12-25; marble is for structure, see above), and paid image generators are out: do not propose any of these again. In charts red = human, green = AI, flat colours; whatever an assistant writes
  (the email, the demo) stands on a light sheet in Playfair.
  Archive photos may only be cropped and toned, never retouched or combined.
- Voice (the author's latest request, late 2026-12-25: „bardziej profesjonalny, a nie osobisty”): an expert article for a legal and business daily. No „ja”,
  no anecdotes about the author, no jokes. This replaces the „rozkmina” (a first-person column) he had asked for earlier the same evening and then rejected.
  He accepted this direction the same evening („jest znacznie, znacznie lepiej, ale jeszcze trochę pracy”): polish it in small steps, no new concept.
  The question of `meat-api` is who answers for a text **prepared with AI**, not for a signed one (the author, 2026-12-26): the deck, part 4, part 6 and the last sentence all
  answer it, and a paragraph that does not touch it goes out.
  He then asked for more expert legal theses based on EU law (2026-12-26). How they are built: the provision or the judgment with its date, what it means for the person who passes the text on, the limit of that
  conclusion (an opinion does not bind the Court, guidelines are not binding, the Court has not ruled yet). Law beats surveys: when space runs out, a vendor survey goes first. Texts of EU acts come from Cellar
  (`http://publications.europa.eu/resource/celex/<CELEX>`) when EUR-Lex is down; drafts (Digital Omnibus changes to the GDPR) are not mentioned as law.
- A text written with the help of AI says so right under the title, in a badge (`p.art-badge`, „Tekst przygotowany z pomocą AI”; the author asked for a nice one, 2026-12-26), not only at the end: the Commission guidelines on Article 50 of the AI Act (C/2026/6005,
  section 7.2) want the information at the start. The badge is not a link; the gold „AI” field is decoration for the eye only.
  How it is done: open with a real case that has a date and a consequence; one argument runs from the claim to the last sentence, and evidence that weakens the
  claim narrows it in the text; each part ends in something the next one uses; practical conditions at the end; neutral, specific titles.
- What still reads as AI in a formal text (measured by a reviewer, who sent the first draft back): most paragraphs opening with a sentence of under ten words that
  announces the topic (16 of 24; now 4 of 25); all sentences of a similar length; every paragraph built as fact, number, caveat; „fakt, a fakt” clauses;
  mirrored pairs; closing one-liners; calques and fillers. Start with the finding or the person, give the date and the
  institution later, mix long sentences with short ones. Rewrite from the facts, never patch single sentences, then let a fresh reader check it.
- Never invent the author's experience, no internal matters of the ministry. Every conclusion that is the author's own and not a source's goes into the report
  for him to confirm.
- Text: every number and quotation has a source in `.art-sources` and is checked at the source; caveats that change the meaning stay in the text, the
  rest goes to the source note. Conclusions of the author are worded as advice or an inference („można zostawić”, „trzeba zawęzić”), never as a finding of a source and never stronger than the evidence beside them (the 2026-12-26 review took out „trzeba znać się na sprawie lepiej niż AI”: the study cited measured joint results, and the article's own New York case needed less). PL is primary, every string has its English version.
  `mark.art-hl` goes on facts and conclusions, one or two lines at most (three lines of gold read as a block); keep punctuation inside `</mark>` (outside it hides under the gold).
- Background: `.article` covers the dot grid of `body` (the author's remark, 2026-12-25: no dots). Light theme: plain `--color-bg`. Dark theme: `--color-bg` with soft green and warm light from CSS
  (`--art-glow-*`, gradients on `.art-sec` that fade out before the part ends, so no edge shows). He rejected black marble with veins there (2026-12-26, „poszarpane”): no veins, dots, stripes or images under the text.
- Every article ends with a link to the newsletter sign-up (`aside.art-next`, right after the last thought, before the sources; the author agreed on 2026-12-27; checked): the same button and
  the same promise as on `/teksty/`, on the left edge of the wide column, no card and no background.
- Adding an article: the page, an entry in the „Artykuły” list of `/teksty/` (newest first, picture 960×540 WebP), `sitemap.xml`, `llms.txt`, the OG image
  (1200×630 JPG). `wordCount` = the Polish text without demos, code, drawings and sources (`readingWords` in
  `articles_test.js` prints the number when it differs); divided by 200 it gives the reading time in the article and in the list.
- An article keeps its own `dateModified` and sitemap `lastmod`; the home page date changes only when the home page does.
- The demo of `meat-api` reads its messages from `ol.ma-log`, so without JavaScript the reader sees the plain exchange.

## Case studies

> **On hold since 2026-10-26 („wkrótce”):** the home page does not link to any `/case/` page (the tile bar reads
> „Studium przypadku · wkrótce”, tools and data-analysis tiles link to their GitHub repos), the case pages carry
> `noindex, follow` and are out of `sitemap.xml` and `llms.txt`. To publish them again: restore the `.g-read` links,
> the tool/DS links, the `index, follow` robots meta, the sitemap entries and the llms.txt section, and set
> `CASE_STUDIES_ON_HOLD` to `false` in `.github/checks/site/lib.js` (otherwise the checks stop the deploy).
> The list of `<loc>` in `head_test.js` knows the home page, `/teksty/` and the articles, so it needs the case pages too.

- `case/<slug>/index.html`: long-form pages (problem → constraints → architecture SVG → decisions with their cost →
  evidence with source and date → lessons). Same `style.css` / `script.js` (absolute paths), styles in the
  "CASE STUDIES" and "CASE STUDIES — VISUALS" blocks of `style.css` (`.case-*`, diagram classes `.cd-*`).
- Every number on these pages must be verifiable in the project's repository and carry a date. Private repos
  (Zorza, JakiePrawo and its local variant, Urzędnik i AI, UpFor, AutoMargiela, Majeranek, Kamerton (formerly AIgets.me; page slug `aigets`)) are never linked
  or named; public: Parawan, the small tools and the `ds-*` notebooks. No user or audience data on case pages.
- Two pages are combined: `narzedzia` (one `§` section per small tool, anchors `#claude-usage`, `#isap-scraper`,
  `#stefka`, `#anonimizator-ai`, `#clicker`, linked from the tool cards) and `analizy-danych` (ESPI + the notebooks).
- Pager ring: zorza → jakieprawo → parawan → urzednik-i-ai → upfor → automargiela → majeranek → aigets → narzedzia →
  analizy-danych → zorza.
- When adding a page (after publication; now on hold): link it from its Gablota tile, the pager on the other case
  pages, `sitemap.xml` and `llms.txt`; keep the nav order of the home page (Projekty, Wystąpienia publiczne, Teksty, Kontakt).
- Each page has `TechArticle` JSON-LD with `datePublished` / `dateModified`; update `dateModified` (and the
  sitemap `lastmod`) when the text changes.
