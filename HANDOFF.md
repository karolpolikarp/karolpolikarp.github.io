# HANDOFF

## Plan sesji 2026-12-14 (3) (/dalej, limit 3): etap scalania sprintu

PR #116 nadal otwarty, baza PR #117 bez zmian.

1. `style.css?v=173` na 11 stronach. Gotowe, gdy: jedna wartość 173 na wszystkich stronach, kontrola ?v= zielona. **Zrobione.**
2. Kontrole pilnujące poprawek z zadania 05. Gotowe, gdy: testy w `.github/checks/site/` padają, gdy link `target=_blank` traci zapowiedź, strona case traci etykietę Start albo wraca stary adres LinkedIn (przypadki negatywne), a na repo są zielone. **Zrobione** (`9160917`), 49 testów; psucie `case/upfor` dało 2 czerwone testy (cofnięte).
3. Wdrożenie czeka na kontrole. Gotowe, gdy: `pages.yml` wywołuje `checks.yml` (`workflow_call`) i `build` ma `needs` na nim; przebieg na PR zielony, deploy pominięty. **Zrobione**: przebieg na PR: `checks / checks` success, `build` success, `deploy` skipped. Statusy w `docs/SPRINT.md` uzupełnione.

## Plan sesji 2026-12-14 (2) (/dalej, limit 3)

Ta sama gałąź `auto/2026-12-14-sprint` (PR #117). PR #116 nadal otwarty, baza PR #117 bez zmian.

1. Zadanie 02 (testy JS). Gotowe, gdy: testy w `.github/checks/js/` zielone z samym `--allow-read`, test Konami pada na `0e31ae0^:script.js`, zero zmian poza katalogiem. **Zrobione** (`b8ccf4f`), 21 testów.
2. Zadanie 05 (dostępność HTML). Gotowe, gdy: 0 z 47 linków `target=_blank` bez zapowiedzi, przycisk Start i LinkedIn na 10 stronach case, `deno task ci` zielone, widoczny tekst bez zmian. **Zrobione** przez subagenta w osobnym worktree, przeniesione (`53c540e`, `2f6b999`): 47/47 linków z zapowiedzią na stronie głównej, 43 linki na stronach case, porównanie tekstu 11 stron bez różnic poza ukrytym napisem.
3. Zadanie 06 (dokumentacja). Gotowe, gdy: kryteria z `docs/SPRINT.md` §06 spełnione (moduły w CLAUDE.md, `## Deploy`, `.gitignore` dla odłożonych plików). **Zrobione** (`docs: dokumentacja zgodna…`); `BACKLOG.md` pominięty.

## Plan sesji 2026-12-14 (/dalej, limit 3)

Źródło: `docs/SPRINT.md` (plan z 10.12, nierozpoczęty). Jedna gałąź `auto/2026-12-14-sprint` od `20aed4f`, pliki zadań rozłączne, więc da się je później rozdzielić.

1. Zadanie 03 (pages.yml). Gotowe, gdy: strażniki przerywają krok, akcje na Node 24, osobne joby build i deploy, kontrola artifact.tar, lokalnie 112 plików. **Zrobione** (`bc2056f`, `6739ea2`).
2. Zadanie 04, commity 1 i 2 (CSS). Gotowe, gdy: 7× `-webkit-backdrop-filter`, jeden blok `@media print` po bloku GMACH. **Zrobione** (`cdc3323`, `cb2fe4a`). Commit 3 (hero na telefonie) zaparkowany: wymaga decyzji autora po zrzutach.
3. Zadanie 01 (kontrole). Gotowe, gdy: `deno task ci` zielone, 10 kontroli z przypadkami negatywnymi, brak `deno.lock`, workflow Checks. **Zrobione** (`6f154b6`), 22 testy zielone.

## Co zrobiono
- Sesja 2: zadania 02, 05, 06. `deno task ci`: lint 8 plików, check OK, 43/43 testów (22 site + 21 js).
- Znaleziona wada: `ScrollAnimations.init()` (`script.js:312`) tworzy `IntersectionObserver` bez sprawdzenia, więc w przeglądarce bez IO skrypt staje i nie działają e-mail, zakładki, koty. Test w `script_test.js` przypina to zachowanie i padnie po poprawce (wtedy zamienić na zwykły wariant).
- PR (draft): zobacz sekcję „PR” niżej.
- `deno task ci`: lint 5 plików czysty, check OK, 22/22 testów. Zmiana `?v=` w `case/zorza` daje czerwony wynik z nazwą pliku (cofnięte).
- Niesprawdzone w przeglądarce: blok `@media print` i prefiksy Safari. Uruchomienie lokalnego serwera zostało zablokowane przez tryb uprawnień (tak samo 6.12).

## PR
https://github.com/karolpolikarp/karolpolikarp.github.io/pull/117 (draft, baza `claude/seo-po-wdrozeniu`, żeby diff pokazywał tylko sprint). CI na PR: Checks zielony; Deploy Pages: build zielony (112 plików w paczce, jest `./.well-known/security.txt`, brak ostrzeżenia o Node 20), deploy pominięty.

## Pytania do Karola
1. Hero na telefonie w ciemnym motywie (zadanie 04, commit 3). Dziś telefon dostaje desktopową maskę marmuru; poprawka daje spokojniejszą wersję opisaną w CSS (ok. 10% mniej kamienia, w kolumnie tekstu do połowy mniej).
   - A: wdrożyć poprawkę. B: zostawić obecny wygląd i usunąć martwą regułę.
   - Rekomendacja: A, ale dopiero po obejrzeniu zrzutu 375 px przed/po (potrzebny lokalny serwer albo zgoda na `python -m http.server`).
2. Kolejność merge: najpierw PR #116, potem zmiana bazy PR #117 na `master` i merge. Rekomendacja: tak, w tej kolejności (PR #117 zawiera commity #116 przez bazę).

3. Wada `IntersectionObserver` w `ScrollAnimations` (prawie żadna współczesna przeglądarka jej nie ma, ale skutek jest duży).
   - A: poprawić w `script.js` (strażnik jak w innych modułach, bez IO elementy od razu widoczne) + `script.js?v=69` na 11 stronach. B: zostawić.
   - Rekomendacja: A, w etapie scalania razem z podbiciem `?v=`.

## Do zrobienia przez Karola
1. Merge PR #116 do `master` (GitHub, przycisk Merge). Sprawdzenie: https://karolwilczynski.com/ w źródle ma `script.js?v=68`.
2. Pozwolić na lokalny serwer w następnej sesji (żeby sprawdzić wydruk, Safari i zrobić zrzuty hero).
3. Po merge PR #117 do `master` (`style.css?v=173` już jest) sprawdzić `/` 200, `/.well-known/security.txt` 200, `/CLAUDE.md` 404, `/deno.json` 404.

## Następny krok
`/dalej po merge PR #116: zmień bazę PR #117 na master, oznacz go jako gotowy do przeglądu; jeśli Karol zdecydował o hero (pytanie 1) albo o IntersectionObserver (pytanie 3), zrealizuj to na gałęzi auto/2026-12-14-sprint z podbiciem ?v=`
