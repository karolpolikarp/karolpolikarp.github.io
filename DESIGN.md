# DESIGN.md — karolwilczynski.com

Source of truth for visual decisions. Tokens live in `style.css` (`:root` + `[data-theme="dark"]`).

## Identity (do not change without the author)
- **Colours:** British Racing Green `--color-primary` #004d2b, gold `--color-accent` #c9a962, warm cream
  neutrals (`--color-bg` #fdfcfa). Dark theme keeps the same roles on near-black (#12100d).
- **Phthalo green (accent only):** `--color-phthalo` #123524, `--color-phthalo-mid` #1d5c43,
  `--color-phthalo-light` #3a9a70 — selection, scrollbar, logo sparkle, primary-button gradient, the short
  rule under case-page h2 titles (not under home section titles), tile hover/focus edge (light theme), status badges, speaking-role badges.
  Never as a page ground (the author rejected green grounds that drift to blue/grey). No cyan/mint.
- **Type:** Playfair Display (names, headings), DM Sans (text, UI), JetBrains Mono (numbers, measurements
  and code only — not as decoration).
- **Signature:** the § → { } particle sign (since 2026-10-25 in the contact section only; the hero keeps drifting dust), the contact motto „Od paragrafu do
  parametru”. Win95 clock + Start button in the footer.

## Sections
- **Hero:** name, claim, photo, Experience / Education / Skills tabs. Untouched by later polish passes.
- **Projekty → „Gablota” (`div.gablota#studia`):** no band of its own since 2026-10-24
  (`--g-field: transparent`): the tiles stand on the page background in both themes, in a 12-column bento. Every project appears once. A tile =
  real screenshot (the lit object; a short silent clip plays over it on hover, `data-video`) + badges
  (status in gold outline, then 2–3 stack chips) + name in Playfair + one-line kind in gold + one
  decision sentence with 1–2 key phrases in gold (`.g-hl`) + one number (Playfair gold value, label
  with source and date „· DD.MM.YYYY” in DM Sans; live/repo links right of it on a hairline foot) + a closing
  green bar „Czytaj studium przypadku … N min →”, which is the link to the case study; the rest of the tile opens
  the live site in a new tab (Kamerton, formerly AIgets.me, links to kamerton.karolwilczynski.com). Before 25.10 the whole tile linked to
  `/case/<slug>/` (stretched `.g-main` link with an aria-label); live site / repo are small `.g-ext`
  buttons with a globe / GitHub icon („Strona projektu” where the app itself is not open). Caption order:
  status line with a dot (green live, gold beta/alpha, open ring not started) -> name (large Playfair) ->
  kind (italic serif) -> two short points written for the visitor (what it gives, not how it is built; one gold
  key phrase each) -> one number that means something to a reader, or none (value, label, then source and date)
  + link buttons -> case-study bar. No stack chips on tiles (they live on the case pages). Screenshots in
  `assets/images/shots/`, captured from the live sites at a window matched to the tile (16:9 large, 80:63 for
  the 5-column tiles, 1024×576 for the small ones; the site may be shown at 1280×720 and scaled down); the hover clip (`assets/videos/kafle/`, 960 px wide, 7 to 8 s, no sound) is recorded in the same window, so nothing jumps on hover; extra height in a row goes to the screenshot. Tile order (by theme,
  since 28.12.2026): law and public administration (Urzędnik i AI 7 + Parawan 5, JakiePrawo.pl 5), news and data (Zorza 7, AutoMargiela, Candor), working with AI (Overlord, Kamerton),
  after hours (Ostatni gasi światło, Majeranek, UpFor.pl), then the „Narzędzia” box (8 columns, beside UpFor.pl: three cards, two wider below; `/case/narzedzia/#<anchor>`).
  Above the tiles stands the list of projects (`nav.g-index`): the same groups in the same order, the project's own app icon (`assets/images/icons/<slug>.webp`, 96×96; line icons for Tools and Data science, which have none) + name in Playfair + a few words, each a link to its tile (`#projekt-<slug>`);
  five columns from 1100px, three from 768px, two on a phone, where it fits one screen. No filter: with 11 tiles it would hide projects and break the 7 + 5 rows.
  **As built (checked 2026-12-18):** the kind line is DM Sans, upright, and one `.g-desc` paragraph replaced the two points
  (since `187bff6`, 2026-10-25); tiles carry no stack chips. While the case studies are on hold, the closing bar is
  „Studium przypadku · wkrótce” without a link and the tool cards link to their GitHub repos.
- **Wystąpienia (`#wystapienia`):** dot-matrix map of Europe (static inline SVG generated offline from
  Natural Earth 1:50m, gold pins sized by event count). Wide screens: the map is the quiet, pinned
  background of the whole list (cropped to the pins, faint land, dimmed names, a barely drawn year in the
  corner, fading out at the bottom); the event in the middle of the screen lights its city. Mobile: on top
  next to the list by year (big Playfair year numeral). Item = date tile (Playfair day + month; ranges,
  „od”, month-only in italics) + role badge (speaking: green pill; expert roles: gold square tag;
  attendance/delegation: dashed outline) + city with a pin dot + event in Playfair + topic. Pins drop in
  once on scroll; hovering an event lights its pin and vice versa (`TalksMap`).
- **Data Science:** green bento tiles with the notebook screenshot under a green veil (author's choice —
  keep the veil).
- **Aktywność na GitHubie (`#github-activity`, since 2027-01-01):** the last subsection of Projekty, after
  Data Science, same head as Analiza danych (Playfair subtitle, a small `@karolpolikarp` link on the right). Three
  numbers in the Gablota style (Playfair value in `--g-gold`, DM Sans label), then the contribution grid: weeks as
  columns, Monday on top, every column `1fr`, so the whole year fits any width (on phones a fine texture, every other
  month labelled, no weekday labels). Levels 0-4 are GitHub's own; colours `--gh-0..4`: the site's green on cream, GitHub's
  own greens on the dark theme (#0e4429 to #39d353, the busiest days glow a little; the author found gold cells dull,
  „GitHub to typowo zielony”). The numbers stay in the Gablota accent (gold on dark). The heading is „Aktywność na
  GitHubie”, not „Rok na GitHubie” (that read as a year of membership; the account dates from 2018). One authored moment: the cells fill in once,
  in a diagonal wave, when the grid comes into view. Tooltip with the count and the day on hover (tap on touch).
- **Artykuły (`/teksty/<slug>/`, list on `/teksty/`):** illustrated with public domain photographs, prints and paintings, at most one work per
  thought, chosen so that it literally shows the thought next to it (switchboard operators = the connector, the chess automaton with a man
  inside = the human in the machine). Original colours, black-and-white photographs lightly warmed, no overlays, collages or
  retouching. A picture that does not reach the window edges is a mounted print: thin mat, soft corners, soft shadow, caption close to it (the author's request, 2026-12-26). Rhythm: edge to edge, then beside its caption, then the width of both columns. Red = human and green = AI only in charts,
  as flat colours; what an AI assistant writes stands on a light sheet in Playfair, in the opening email and in the demo. No cartoon SVG and no marble as a substitute for an illustration (rejected by the author on 2026-12-25).
  Fixed structure (the author's request, 2026-12-25 and 26): photograph edge to edge with the title set into its bottom left corner in a block of the page colour with a shadow on the photograph, the caption beside it right under the photograph; deck, AI badge and author under the title, on the
  same left edge; contents; introduction with the claim; then numbered parts. Verde Alpi stands only under the opening of every part (gold numeral + title), without a gold edge; more marble and gold
  he called kitsch (2026-12-26). Punchlines: one per part, large serif between two green lines with a gold line under the core; the claim and the last thought on a flat green band edge to edge. Dark theme: soft green and warm
  light, no veins or dots. He rejected the whole article on rounded sheets, as in an app (2026-12-26): the edge-to-edge layout stays, only its framing may be refined. On wide screens a subheading or one number stands in the left column and the text (~40rem) in the right one; illustrations, key sentences and comparisons take both
  columns, so everything shares one left edge. Key sentences in Playfair; highlights as solid gold (`--art-mark`)
  with dark bold text in both themes. Page ground without the dot grid of `body`: plain in the light theme, soft light without an image in the dark one (2026-12-26). No grey captions, no cards around paragraphs. Origin, licence and crop of every picture: `docs/ilustracje-meat-api.md`.
- **Contact + footer:** unchanged.

## Rules
- Contrast ≥ 4.5:1 for text in both themes. Gold is a foreground only on dark fields; on cream use
  `--color-primary`. Focus ring: `--color-focus` (green on light, gold on dark).
- Badges are welcome (author's preference) but sentence case, small and few: one status + up to
  three stack chips per tile; never uppercase pill rows.
- The author dislikes grey (mono) small print: labels in DM Sans at near-full ink, not grey mono.
- No sparkles/AI glyphs, no eyebrow labels above headings, no gradient top stripes on cards, no
  icon-tile + h3 + text card grids.
- Motion: one authored moment per element. On a Gablota tile only the clip moves, inside a fixed frame
  (no zoom, no lifted caption); on hover the frame of the tile changes; nothing moves under `prefers-reduced-motion`.
- Every visible string has a `data-en` / `data-en-html` / `data-en-aria` / `data-en-alt` counterpart.


## Zaakceptowane
- 2026-11-26: materiały „Gmach” (wariant 1): zielony marmur Verde Alpi (ciemny motyw) i Calacatta (jasny) u góry hero, rozmyty w dół; marmurowe przyciski ze złotą krawędzią, złota kreska pod tytułami sekcji, złote ramki kafli, motto z płatków złota, marmur za Kontaktem. Blok `MATERIALS "GMACH"` na końcu `style.css`. Nie zmieniać bez prośby autora.
- 2026-12-27: `/teksty/` ma w tle całej strony wolno przesuwający się marmur (`.tlo` w `teksty/teksty.css`: Verde Alpi w ciemnym, Calacatta w jasnym) zamiast siatki kropek; odrzucone warianty: trasy, warstwice, zorza.
