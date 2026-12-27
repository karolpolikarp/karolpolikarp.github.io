# Sprint: karolwilczynski.com

Plan z 2026-12-10. Sześć zadań do zrobienia równolegle, każde w osobnej gałęzi i worktree, z rozłącznymi listami plików.

Strona jest w dobrym stanie: przegląd siedmiu obszarów repo znalazł jeden błąd widoczny dla odwiedzającego (hero na
telefonie w ciemnym motywie). Największa luka to brak zabezpieczeń: zero testów, nic nie sprawdza zmian przed
wdrożeniem, a reguły (cache-busting, PL/EN, daty SEO) są pilnowane ręcznie. Dlatego trzy z sześciu zadań to siatka
bezpieczeństwa.

Każde zadanie przeszło niezależną weryfikację: czy problem jest prawdziwy, czy mieści się w 1–3 h i czy jego pliki
nie pokrywają się z innymi. Poprawki z tej weryfikacji są wniesione.

## 1. Fakty (stan na 2026-12-10)

- Gałąź `claude/seo-po-wdrozeniu`, commit `784d920`, równo z origin. To gałąź otwartego PR #116 (bez konfliktów, czeka na merge).
- Lokalny `master` jest 115 commitów za `origin/master`. Nie używać go jako bazy ani w poleceniach diff.
- Statyczna strona bez `package.json`, lockfile i builda. Jedyny manifest: `deno.json` (konfiguracja lint).
- Wdrożenie: push do `master` uruchamia `.github/workflows/pages.yml`. Publikuje 112 ze 120 śledzonych plików
  (odpadają `*.md`, `docs/`, `.github/`, `deno.json`, `.gitignore`). Gałąź `master` nie ma ochrony, PR nie ma żadnych kontroli.
- Nieśledzone i odłożone: `projekty/`, `analytics/`, `analytics.js`, `stats.*`, `STATUS.md`.
- 15 worktree, z czego 9 martwych (`prunable`), 19 gałęzi lokalnych.

Stan bazowy kontroli:

| kontrola | komenda | wynik |
|---|---|---|
| lint | `deno lint` | czysto, 3 pliki |
| typy | `deno check particle-morph.js particles.js` | OK |
| cache-bustery | `grep -o 'style.css?v=[0-9]*\|script.js?v=[0-9]*' index.html case/*/index.html` | jedna wartość na 11 stronach: `style.css?v=172`, `script.js?v=68` |
| testy | brak | w repo nie ma testów |
| build | brak | nie dotyczy |
| TODO/FIXME | `grep -rn` | brak w śledzonych plikach |

Ograniczenia autora, których żadne zadanie nie łamie: bez zmian widocznych tekstów, bez zmian wyglądu („Gmach 1”),
ukryte sekcje i kod dawnej karuzeli zostają, studia przypadku wstrzymane, bez npm i builda.

## 2. Zadania

| nr | gałąź | co da | czas | pliki na wyłączność | status |
|---|---|---|---|---|---|
| 01 | `sprint/01-kontrole-ci` | jedna komenda i automat na GitHubie sprawdzają reguły pilnowane dziś ręcznie | 2,5–3 h | `.github/checks/site/**`, `.github/workflows/checks.yml`, `deno.json` | zrobione 14.12 (PR #117); kontrole dodatkowe 18.12 (gałąź `audyt/2026-12-18`) poza porównaniem `?v=` z `origin/master`, które wymaga kroku w workflow |
| 02 | `sprint/02-testy-js` | pierwsze testy JS, bez zmian w kodzie strony | 2 h | `.github/checks/js/**` | zrobione 14.12 (PR #117) |
| 03 | `sprint/03-pages-yml` | wdrożenie, które samo się zatrzyma przy błędzie i nie zgubi plików | 1,5–2 h | `.github/workflows/pages.yml` | zrobione 14.12 (PR #117) |
| 04 | `sprint/04-css-naprawy` | marmur w hero na telefonie zgodny z projektem, treść widoczna na wydruku, rozmycie menu w starszym Safari | 2 h | `style.css` | commity 1–2 zrobione 14.12 (PR #117), 3 czeka na decyzję autora |
| 05 | `sprint/05-html-dostepnosc` | czytnik ekranu dostaje te same etykiety na wszystkich stronach | 2 h | `index.html`, `case/*/index.html` | zrobione 14.12 (PR #117) |
| 06 | `sprint/06-dokumentacja` | kolejne sesje przestają dostawać nieaktualne informacje o repo | 1,5–2 h | `CLAUDE.md` (od linii 35), `README.md`, `DESIGN.md`, `BACKLOG.md`, `.gitignore` | zrobione 14.12 (PR #117) |

### Zasady wspólne dla każdego zadania

- Zmieniać wyłącznie pliki ze swojego zakresu. Sprawdzenie: `git diff --name-only sprint/integracja...HEAD`.
- Zakazane dla wszystkich: podbijanie `?v=`, `sitemap.xml`, `llms.txt`, `dateModified`, `docs/SPRINT.md`.
- Zakazane dla 01–05: `CLAUDE.md`, `README.md`, `BACKLOG.md`, także gdy skill `/ship` albo `/zamknij` każe dopisać Stan
  i Backlog. Notatki do Stanu trafiają do opisu commita, do pliku wpisuje je etap scalania.
- Pliki dodawać po nazwie, nigdy `git add -A`. Praca w osobnym worktree w `E:\wt\sprint-NN`.
- Końce linii: worktree ma CRLF, CI ma LF. Nie przepisywać całych plików. Testy normalizują `\r\n` przy odczycie.
- Commity w konwencji Conventional Commits. Push i PR tylko na słowo autora.
- Znaleziona wada spoza zakresu: opisać w raporcie, nie naprawiać.

### 01 `sprint/01-kontrole-ci`

- **Cel:** kontrole spójności strony w Deno i workflow, który uruchamia je przy każdej zmianie.
- **Pliki w zakresie:** `.github/checks/site/**` (nowe), `.github/workflows/checks.yml` (nowy), `deno.json`.
- **Pliki zakazane:** `.github/checks/js/**`, pliki bezpośrednio w `.github/checks/`, `.github/workflows/pages.yml`, pliki strony
  (HTML, CSS, JS), `*.md`.
- **Co zrobić:**
  - Testy w `Deno.test` z `node:assert/strict`, tylko `--allow-read`, bez sieci i bez importów `jsr:`, `npm:`, `https:`.
  - Kontrole obowiązkowe (10): `?v=` równe na 11 stronach; JSON-LD się parsuje; data w `sitemap.xml` = `ProfilePage.dateModified`
    = data w `llms.txt`; adresy w `ItemList` = kafle `.g-main` (porównanie zbiorów, nie kolejności); lokalne zasoby istnieją
    (`src`, `srcset`, `poster`, `data-video`, `data-src`, `href`, ikony z manifestu); kotwice `#id`, `/#id`, `aria-controls`,
    `aria-labelledby`; brak zduplikowanych id; `data-en` nie stoi na elemencie z dziećmi; wstrzymanie studiów (noindex na
    stronach case, brak `/case/` w `sitemap.xml`, `llms.txt` i linkach strony głównej) pod jedną stałą; domknięcie znaczników HTML.
  - Kontrole dodatkowe, w tej kolejności: „plik zmieniony względem `origin/master`, więc jego `?v=` podbite” (osobny krok
    w workflow, tylko dla PR do master); `rel=noopener` przy `target=_blank`; `img` poza `<template>` ma `width`, `height`, `alt`;
    canonical = og:url = url głównego węzła JSON-LD; pierścień pagera; licznik wydarzeń; nawiasy w `style.css` po wycięciu komentarzy.
  - Lista stron jawna: `index.html`, `404.html`, `case/*/index.html` z katalogu `case/`. Bez globowania `*.html`, bo w głównym
    katalogu leżą nieśledzone pliki HTML. `404.html` nie ma `?v=` ani JSON-LD.
  - Bez liczb (11 stron, 10 kafli) i bez numerów linii w asercjach. Tokenizer wycina komentarze oraz treść `<script>` i `<style>`.
  - `deno.json`: `"lock": false`, zadanie `test` = `deno test --allow-read .github/checks/` (cały katalog, żeby objąć też zadanie 02),
    zadanie `ci` = lint + check + test. Sekcja `lint` bez zmian.
  - `checks.yml`: `pull_request`, `push` (gałęzie `master` i `sprint/**`), `workflow_call`, `workflow_dispatch`; uprawnienia
    `contents: read`; `actions/checkout@v7`, `denoland/setup-deno@v2` z Deno przypiętym do 2.8.x; limit 5 minut.
    Wersje akcji potwierdzić przez `gh api repos/<właściciel>/<akcja>/releases/latest`.
- **Kryteria akceptacji:**
  - `deno task ci` kończy się kodem 0.
  - `deno lint` obejmuje nowe pliki (więcej niż 3) i jest czysty.
  - Po testach nie istnieje `deno.lock`.
  - Każda kontrola obowiązkowa ma przypadek negatywny na napisie w pamięci.
  - Zmiana `?v=` na jednej stronie w kopii roboczej daje czerwony wynik z nazwą pliku (potem cofnąć).
  - Kontrole dają ten sam wynik dla treści z LF i z CRLF.
  - Po pushu pierwszy przebieg workflow jest zielony.
- **Komenda weryfikacji:** `deno lint && deno check particle-morph.js particles.js && deno test --allow-read .github/checks/ && test ! -e deno.lock`
- **Ryzyka:** workflow da się sprawdzić dopiero po pushu. Do czasu spięcia z wdrożeniem (etap scalania) kontrole tylko informują,
  nie blokują. Kontrole zależą od nazw klas (`.g-main`, `.case-pager-link`): zmiana nazwy w HTML wymaga zmiany w kontroli.

### 02 `sprint/02-testy-js`

- **Cel:** testy logiki, która się już psuła (kod Konami poprawiany 6.12 w `0e31ae0`), bez dotykania kodu strony.
- **Pliki w zakresie:** `.github/checks/js/**` (nowe).
- **Pliki zakazane:** `script.js`, `particles.js`, `particle-morph.js`, `deno.json`, `.github/workflows/checks.yml`,
  `.github/checks/site/**`, pliki bezpośrednio w `.github/checks/`.
- **Co zrobić:**
  - Harness (plik o nazwie niepasującej do `*_test.js`) wczytuje `script.js` przez `Deno.readTextFile` i `new Function`, z atrapami
    podanymi jako parametry: `window`, `document`, `localStorage`, `IntersectionObserver`, `CSS`, `setInterval`, `setTimeout`,
    `requestAnimationFrame`, `cancelAnimationFrame`, `performance`. Bez przesłonięcia `setInterval` proces się nie kończy.
  - Odporność na brak elementów, 5 wariantów: domyślny, reduced motion, brak `IntersectionObserver` w `window`, `localStorage`
    rzucający błąd, odpalone `load`, `scroll` i dwie zmiany języka.
  - Konami: sekwencja poprawna, trzy strzałki w górę na początku (jedyny przypadek, który łapie błąd sprzed `0e31ae0`), niepełna,
    wielkie litery, dwa razy pod rząd.
  - Regex TechHighlighter (całe terminy, `GPT-4o-mini` nie daje trafienia `GPT`).
  - `EmailProtection.decode`: sprawdzać kształt adresu, nie wpisywać adresu jako literału.
  - NumberScramble przez `play(el)` z przesłoniętym czasem: długość i separatory zachowane, sprzątanie po ostatniej klatce.
  - LanguageManager: PL, EN, PL przywraca tekst, HTML i `aria-label`; odsłonięty e-mail zachowuje adres w etykiecie.
  - `particle-morph.js`: import z atrapami `matchMedia` i `document`; eksporty to `INK`, `createMorph`, `lineRects`; cztery gałęzie `lineRects`.
- **Kryteria akceptacji:**
  - Testy zielone z samym `--allow-read`, bez wyłączania zabezpieczeń `deno test`.
  - `deno lint` czysty razem z nowymi plikami.
  - W opisie commita dowód, że test Konami pada na `git show 0e31ae0^:script.js`.
  - Poza `.github/checks/js/` zero zmian, nie powstaje `deno.lock`.
- **Komenda weryfikacji:** `deno lint && deno test --allow-read .github/checks/js/ && test ! -e deno.lock`
- **Ryzyka:** atrapy nie są prawdziwą przeglądarką, więc część testów sprawdza głównie zgodność z atrapą. Zmiana nazwy modułu
  w `script.js` wywróci testy (głośno i celowo).

### 03 `sprint/03-pages-yml`

- **Cel:** usunąć potwierdzone słabości wdrożenia.
- **Pliki w zakresie:** `.github/workflows/pages.yml`.
- **Pliki zakazane:** wszystko inne. Próbne zbieranie plików robić w katalogu tymczasowym poza repo.
- **Co zrobić:**
  - Strażnik `! test -e _site/CLAUDE.md` nic nie robi pod `bash -e`. Zamienić na asercje bez `!`, które przerywają krok.
  - Krok działa bez `pipefail`. Dodać `shell: bash`.
  - `git ls-files -z` z `grep -z` i `read -d ''`. Dziś plik z polską literą w nazwie wywróciłby wdrożenie.
  - Akcje na Node 24: `actions/checkout@v7`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5` z
    `include-hidden-files: true`, `actions/deploy-pages@v5`. Nie używać `upload-pages-artifact@v4`: pomija pliki z kropką
    i po cichu usuwa `/.well-known/security.txt`.
  - Kontrola gotowej paczki po kroku upload (`$RUNNER_TEMP/artifact.tar`): jest `.well-known/security.txt`, `index.html`, `CNAME`;
    nie ma `*.md`, `projekty/`, `analytics*`, `stats.*`. Sama kontrola katalogu `_site` nie wykryje utraty plików z kropką.
  - Filtr: `^deno\.(json|jsonc|lock)$` zamiast `^deno\.json$`.
  - Dwa joby: `build` (także na `pull_request`, bez środowiska, `contents: read`) i `deploy` (`needs: build`, tylko `master`,
    środowisko `github-pages`). Grupa `concurrency` na jobie `deploy`.
  - Dwa commity: strażniki, potem wersje akcji.
- **Kryteria akceptacji:**
  - Lista publikowanych plików bez zmian: 112, w tym `.nojekyll`, `.well-known/security.txt`, `assets/images/cats/.gitkeep`.
  - W pliku nie ma linii zaczynającej się od `! `.
  - Przebieg z gałęzi: `build` zielony, `deploy` pominięty, w logu jest `./.well-known/security.txt`, brak ostrzeżenia o Node 20.
  - Po scaleniu do `master`: `/` 200, `/.well-known/security.txt` 200, `/CLAUDE.md` 404, `/deno.json` 404.
- **Komenda weryfikacji:** `git ls-files -z | grep -zvE '(^|/)[^/]+\.md$|^docs/|^\.github/|^deno\.(json|jsonc|lock)$|^\.gitignore$' | tr '\0' '\n' | wc -l`
  (ma dać 112), potem `gh run view <id>` dla przebiegu z gałęzi.
- **Ryzyka:** prawdziwe wdrożenie sprawdza się dopiero na `master`. Cofnięcie: `git revert` commita z wersjami akcji i push.
  Wyjście awaryjne z `CLAUDE.md` (`build_type=legacy`) znów publikuje notatki `*.md`.

### 04 `sprint/04-css-naprawy`

- **Cel:** trzy poprawki w `style.css`, każda w osobnym commicie.
- **Pliki w zakresie:** `style.css`.
- **Pliki zakazane:** podbijanie `?v=` (robi etap scalania), HTML, `DESIGN.md`, reszta bloku `MATERIALS "GMACH"` poza jedną linią selektora.
- **Co zrobić:**
  - Commit 1: `-webkit-backdrop-filter` przed każdym `backdrop-filter` bez prefiksu (linie 263, 392, 1352, 2274, 2399). Przywraca
    rozmycie menu w Safari starszym niż 18, w Chrome i Firefoksie nic nie zmienia.
  - Commit 2: mały blok `@media print` na samym końcu pliku. Kafle Gabloty i Data Science, pinezki mapy i wykresy na stronach
    case nie mogą znikać na wydruku (dziś czekają na przewinięcie, którego przy druku nie ma). Deklaracje z `!important`, bo część
    stanów jest ustawiana inline. Bez projektowania wyglądu wydruku i bez odsłaniania ukrytych sekcji.
  - Commit 3: mobilna reguła `.hero::before` (linia 6805) przegrywa z `[data-theme="dark"] .hero::before` (linia 6774), więc telefon
    w ciemnym, domyślnym motywie dostaje desktopową maskę marmuru zamiast spokojniejszej, opisanej w komentarzu w linii 6804.
    Poprawka: dopisać `[data-theme="dark"] .hero::before` do selektora w bloku mobilnym.
- **Decyzja autora przy commicie 3:** poprawka zmienia to, co dziś widać na telefonie (około 10% mniej kamienia, w kolumnie
  tekstu do połowy mniej). Commit 3 wchodzi dopiero po akceptacji dwóch zrzutów 375 px, przed i po. Przy odmowie cofa się tylko ten commit.
- **Kryteria akceptacji:**
  - 375 px, motyw ciemny: `getComputedStyle(document.querySelector('.hero'), '::before')` daje `backgroundPosition` „30% 20%”
    i maskę z jedną elipsą. Motyw jasny i szerokość 1280 px bez zmian.
  - Emulacja druku zaraz po załadowaniu, bez przewijania: kafle Gabloty i Data Science mają `opacity` 1; `#o-mnie`, `#kompetencje`
    i `#blog` nadal `display: none`.
  - Na ekranie kafle nadal wchodzą animacją przy przewijaniu.
  - Dokładnie jeden blok `@media print`, położony po bloku „GMACH”.
- **Komenda weryfikacji:** `grep -c -- '-webkit-backdrop-filter' style.css` (ma dać 7, dziś 2) i `grep -c '@media print' style.css`
  (ma dać 1, dziś 0), potem lokalny serwer i DevTools: szerokość 375 px oraz „Emulate CSS media type: print”, zrzuty przed i po.
- **Ryzyka:** autor może woleć obecny wygląd hero. Wydruk po poprawce nadal nie będzie ładny (menu powtarzane na każdej stronie,
  ciemny motyw na papierze). Bez podbicia `?v=` poprawka nie dotrze do powracających gości, dlatego na produkcję idzie dopiero
  razem z etapem scalania.

### 05 `sprint/05-html-dostepnosc`

- **Cel:** domknąć w całej klasie poprawki dostępności, które PR #116 zrobił tylko na stronie głównej.
- **Pliki w zakresie:** `index.html`, `case/*/index.html` (10 stron).
- **Pliki zakazane:** podbijanie `?v=`, widoczne teksty (także etykiety pagera „AIgets.me”), `aria-label` linków `.hero-social-link`
  (od jego dokładnej wartości zależy kolejność ikon na telefonie, `style.css:2328`), `dateModified`, `404.html`, `style.css`, `script.js`.
- **Co zrobić:**
  - Strony case: przycisk Start z etykietą „Start: na górę strony” i `data-en-aria` „Start: back to top”, jak na stronie głównej.
    Dziś etykieta nie zawiera widocznego tekstu (WCAG 2.5.3).
  - Strony case: adres LinkedIn `https://www.linkedin.com/in/karolpwilczynski/`, jak na stronie głównej.
  - Strony case: `og:image:alt` i `twitter:image:alt` takie jak na stronie głównej (ten sam obraz).
  - Strony case: pusta linia w menu po usuniętej pozycji.
  - `case/aigets/index.html`: `about.url` w JSON-LD (`https://kamerton.karolwilczynski.com`).
  - Zapowiedź nowej karty dla 30 linków `target=_blank` na stronie głównej, które jej nie mają, oraz dla 20 linków menu
    (GitHub, LinkedIn) na stronach case. Zalecana technika: jeden ukryty element z tekstem „otwiera się w nowej karcie”
    i `data-en` „opens in a new tab”, a na linkach `aria-describedby`. Bez nowych elementów wewnątrz linków.
    Nigdy wewnątrz elementu z `data-en` (po zmianie języka tekst wróciłby jako widoczny). Bez atrybutu `title`.
- **Kryteria akceptacji:**
  - Widoczny tekst wszystkich 11 stron identyczny z bazą.
  - 47 z 47 linków `target=_blank` na stronie głównej ma zapowiedź po polsku i po angielsku.
  - `aria-label` linków `.hero-social-link` to nadal dokładnie „GitHub” i „LinkedIn”.
  - JSON-LD parsuje się na 11 stronach.
  - Zrzuty 390 i 1440 px w obu motywach bez różnic. Po zmianie języka PL, EN, PL na ekranie nie pojawia się nic nowego.
- **Komenda weryfikacji:**
  ```bash
  deno eval "const h=Deno.readTextFileSync('index.html');const a=[...h.matchAll(/<a\b[^>]*target=\"_blank\"[^>]*>[\s\S]*?<\/a>/g)].map(m=>m[0]);const bad=a.filter(x=>!/nowa karta|nowej karcie|aria-describedby=/.test(x));console.log(a.length+' linków, '+bad.length+' bez zapowiedzi');Deno.exit(bad.length?1:0)"
  grep -L 'aria-label="Start: na górę strony"' case/*/index.html
  grep -l 'https://linkedin.com/in/' index.html case/*/index.html
  ```
  Dziś pierwsza komenda daje „47 linków, 30 bez zapowiedzi”, druga i trzecia wypisują po 10 plików. Po zadaniu: „0 bez zapowiedzi”
  i puste listy. Do tego panel Accessibility w Chrome dla trzech linków (pole Description).
- **Ryzyka:** ponad 80 drobnych zmian w 11 plikach, łatwo pominąć stronę (w `narzedzia` i `analizy-danych` linie są przesunięte).
  Brak przecinka w JSON-LD psuje cały blok.

### 06 `sprint/06-dokumentacja`

- **Cel:** dokumenty zgodne z kodem.
- **Pliki w zakresie:** `CLAUDE.md` od linii 35 w dół, `README.md`, `DESIGN.md` (tylko fakty), `BACKLOG.md`, `.gitignore`.
- **Pliki zakazane:** `CLAUDE.md` linie 1–33 (Stan, Backlog, Znane problemy); nagłówki, których szukają skille („Cache busting”,
  „Adding a New Project to the Gablota”, „Case studies”); opisywanie czegokolwiek z zadań 01–05; decyzje autora w `DESIGN.md`
  (kolory, typografia, kolejność kafli, Rules, Zaakceptowane); usuwanie i odhaczanie pozycji w `BACKLOG.md`; `docs/`; kod.
- **Co zrobić:**
  - `CLAUDE.md`: dopisać moduły `GablotaVideo`, `TalksMap`, `NavSpy`, `ScrollMotion`, `CaseVisuals`; „all five pages” na 11;
    sekcja `#wystapienia` w wyliczeniu i w tabeli; kolejność menu (Projekty, Wystąpienia publiczne, Kontakt); jeden spójny opis
    cząsteczek (hero to sam pył, znak jest w kontakcie); zdania o linkach do `/case/` z dopiskiem „po publikacji, teraz wstrzymane”
    (nie usuwać, to instrukcja do #7); liczby linii zaokrąglone do setek; `## Deployment` na `## Deploy`; struktura plików
    (`.github/workflows/pages.yml`, `docs/`, `assets/videos/`); Kamerton zamiast AIgets.me.
  - `README.md`: wdrożenie przez `.github/workflows/pages.yml` (jednym zdaniem, bez wyliczania filtra), struktura plików, opis cząsteczek.
  - `DESIGN.md`: Kamerton zamiast AIgets.me, opis Gabloty i hover zgodny z CSS, położenie znaku z datą decyzji autora (25.10).
  - `BACKLOG.md`: fakty o `projekty/` sprawdzone w głównym katalogu (w worktree tego katalogu nie ma), z datą weryfikacji.
  - `.gitignore`: `/projekty/`, `/analytics/`, `/analytics.js`, `/stats.*`, `/_site/`. Chroni główny katalog przed przypadkowym
    commitem odłożonych plików. `STATUS.md` zostaje bez wpisu.
- **Kryteria akceptacji:**
  - `CLAUDE.md` linie 1–33 identyczne z bazą.
  - Każdy moduł z `grep -oE '^const [A-Z][A-Za-z]+ = \{' script.js` jest na liście w `CLAUDE.md`.
  - Brak fraz „five pages”, „finale was removed”, „Studia przypadków, Kontakt”.
  - `git check-ignore -v projekty/index.html stats.html analytics.js` wskazuje regułę dla każdego pliku.
  - W opisie commita: lista miejsc do aktualizacji na etapie scalania i pytanie do autora o sprzeczność w sprawie chipów w `DESIGN.md`.
- **Komenda weryfikacji:** `diff <(git show sprint/integracja:CLAUDE.md | sed -n 1,33p) <(sed -n 1,33p CLAUDE.md) && grep -qx '## Deploy' CLAUDE.md && ! grep -q 'five pages' CLAUDE.md && echo OK`
- **Ryzyka:** nadgorliwa „naprawa” `DESIGN.md` nadpisałaby decyzje autora. Część opisów zestarzeje się po scaleniu zadań 01–05,
  domyka to etap scalania.

## 3. Rozłączność

Żaden plik nie jest na dwóch listach.

| plik lub katalog | zadanie |
|---|---|
| `.github/checks/site/**`, `.github/workflows/checks.yml`, `deno.json` | 01 |
| `.github/checks/js/**` | 02 |
| `.github/workflows/pages.yml` | 03 |
| `style.css` | 04 |
| `index.html`, `case/*/index.html` | 05 |
| `CLAUDE.md` (od linii 35), `README.md`, `DESIGN.md`, `BACKLOG.md`, `.gitignore` | 06 |
| `?v=` w 11 plikach HTML, `CLAUDE.md` linie 1–33, `sitemap.xml`, `llms.txt`, `docs/SPRINT.md` | etap scalania |
| `404.html`, `script.js`, `particles.js`, `particle-morph.js`, `robots.txt`, `assets/` | nikt w tym sprincie |

Zadania 01 i 02 dzielą katalog `.github/checks/`: każde pisze tylko w swoim podkatalogu, nic bezpośrednio w katalogu nadrzędnym.

## 4. Start i etap scalania

> 14.12: zadania na jednej gałęzi `auto/2026-12-14-sprint` (PR #117) zamiast `sprint/NN` + `sprint/integracja`. Ze scalania zrobione: `style.css?v=173`, kontrole dla 05, `pages.yml` czeka na `checks.yml`, statusy. Zostały: zrzuty przed/po (pkt 6) i Stan/Backlog w CLAUDE.md po merge.

Start:

```bash
BAZA=$(git log --grep='plan sprintu' -1 --format=%H)
git branch sprint/integracja "$BAZA"
git worktree add -b sprint/01-kontrole-ci E:/wt/sprint-01 sprint/integracja
# analogicznie 02–06
```

Scalanie do `sprint/integracja` (w osobnym worktree, `--no-ff`, żeby każde zadanie dało się cofnąć jednym `git revert -m 1`):

1. Kolejność: 01, 02, 03, 05, 06, 04. Po każdym `deno task ci`.
2. `style.css?v=173` na 11 stronach (tylko jeśli weszło zadanie 04).
3. Kontrole pilnujące poprawek z zadania 05, dopisane w `.github/checks/site/`.
4. Spięcie wdrożenia z kontrolami: `pages.yml` wywołuje `checks.yml` i wdraża dopiero po zielonym wyniku.
5. Dopiski w dokumentacji o testach, wdrożeniu i strukturze plików (lista z zadania 06).
6. Zrzuty przed i po: strona główna i jedna strona case; 1440, 768 i 375 px; oba motywy; PL i EN.
   Jedyna dopuszczalna różnica to hero na telefonie w ciemnym motywie, jeśli autor przyjął commit 3 z zadania 04.
7. Stan i Backlog w `CLAUDE.md` oraz statusy w tym pliku, ostatnim commitem.

Na produkcję: jeden PR z `sprint/integracja` do `master`, po scaleniu PR #116. Dzięki temu zmieniony `style.css` nie trafi
do odwiedzających ze starym `?v=`. Po wdrożeniu sprawdzić: `/` 200, `/.well-known/security.txt` 200, `/CLAUDE.md` 404.

## 5. Poza sprintem

- `projekty/`: 7 projektów z czerwca, nieaktualne fakty, 10–14 h pracy i nowe teksty. Decyzja autora: wdrożyć, odłożyć albo wycofać.
- Publikacja studiów przypadku (#7): decyzja autora, dotyka prawie wszystkich wspólnych plików, osobny sprint.
- Sprzątanie gałęzi i worktree (#6, #9, #10): wymaga decyzji, które niescalone gałęzie usunąć.
- 404 po angielsku: trzy nowe napisy do zatwierdzenia przez autora.
- Arkusz wydruku z prawdziwego zdarzenia (menu, kolory na papierze).
- Narzędzie do zrzutów przed i po bez npm: kandydat na następny sprint.
- Drobne w `script.js`, mała wartość: izolacja błędów modułów, „Counselor” kontra „Counsellor” w tłumaczeniu, martwe selektory tłumaczeń. Wszystkie trzy zrobione 14.12 (`2175628`, `03b2c73`, `2515d3f`).
- Porządki w nadpisanych warstwach `style.css`: ryzyko regresji wyglądu większe niż zysk.
- Ochrona gałęzi `master` z wymaganą kontrolą: zmiana ustawień repo, decyzja autora.
- W innych repo albo ręcznie: #13, #14, #17, #18, #19.
