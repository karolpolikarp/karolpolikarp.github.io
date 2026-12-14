# HANDOFF

## Plan sesji 2026-12-14 (/dalej, limit 3)

Źródło: `docs/SPRINT.md` (plan z 10.12, nierozpoczęty). Jedna gałąź `auto/2026-12-14-sprint` od `20aed4f`, pliki zadań rozłączne, więc da się je później rozdzielić.

1. Zadanie 03 (pages.yml). Gotowe, gdy: strażniki przerywają krok, akcje na Node 24, osobne joby build i deploy, kontrola artifact.tar, lokalnie 112 plików. **Zrobione** (`bc2056f`, `6739ea2`).
2. Zadanie 04, commity 1 i 2 (CSS). Gotowe, gdy: 7× `-webkit-backdrop-filter`, jeden blok `@media print` po bloku GMACH. **Zrobione** (`cdc3323`, `cb2fe4a`). Commit 3 (hero na telefonie) zaparkowany: wymaga decyzji autora po zrzutach.
3. Zadanie 01 (kontrole). Gotowe, gdy: `deno task ci` zielone, 10 kontroli z przypadkami negatywnymi, brak `deno.lock`, workflow Checks. **Zrobione** (`6f154b6`), 22 testy zielone.

## Co zrobiono
- PR (draft): zobacz sekcję „PR” niżej.
- `deno task ci`: lint 5 plików czysty, check OK, 22/22 testów. Zmiana `?v=` w `case/zorza` daje czerwony wynik z nazwą pliku (cofnięte).
- Niesprawdzone w przeglądarce: blok `@media print` i prefiksy Safari. Uruchomienie lokalnego serwera zostało zablokowane przez tryb uprawnień (tak samo 6.12).

## PR
https://github.com/karolpolikarp/karolpolikarp.github.io/pull/117 (draft, baza `claude/seo-po-wdrozeniu`, żeby diff pokazywał tylko sprint). CI na PR: Checks zielony; Deploy Pages: build zielony (112 plików w paczce, jest `./.well-known/security.txt`, brak ostrzeżenia o Node 20), deploy pominięty.

## Pytania do Karola
1. Hero na telefonie w ciemnym motywie (zadanie 04, commit 3). Dziś telefon dostaje desktopową maskę marmuru; poprawka daje spokojniejszą wersję opisaną w CSS (ok. 10% mniej kamienia, w kolumnie tekstu do połowy mniej).
   - A: wdrożyć poprawkę. B: zostawić obecny wygląd i usunąć martwą regułę.
   - Rekomendacja: A, ale dopiero po obejrzeniu zrzutu 375 px przed/po (potrzebny lokalny serwer albo zgoda na `python -m http.server`).
2. Scalenie sprintu: plan zakładał 6 gałęzi `sprint/NN` i `sprint/integracja`. Ta sesja zrobiła 3 zadania na jednej gałęzi `auto/…`.
   - A: traktować `auto/2026-12-14-sprint` jako `sprint/integracja` i dokładać tu kolejne zadania. B: rozdzielić na gałęzie według planu.
   - Rekomendacja: A, mniej pracy, a commity i tak są per zadanie.

## Do zrobienia przez Karola
1. Merge PR #116 do `master` (GitHub, przycisk Merge). Sprawdzenie: https://karolwilczynski.com/ w źródle ma `script.js?v=68`.
2. Pozwolić na lokalny serwer w następnej sesji (żeby sprawdzić wydruk, Safari i zrobić zrzuty hero).
3. Po merge sprintu do `master`: `?v=` style.css podbić do 173 na 11 stronach (etap scalania), potem sprawdzić `/` 200, `/.well-known/security.txt` 200, `/CLAUDE.md` 404, `/deno.json` 404.

## Następny krok
`/dalej 3 sprint z docs/SPRINT.md na gałęzi auto/2026-12-14-sprint: zadanie 02 (testy JS), 05 (dostępność HTML), 06 (dokumentacja); po merge PR #116 zmień bazę PR #117 na master`
