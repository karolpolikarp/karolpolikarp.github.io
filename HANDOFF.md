# HANDOFF

## Plan sesji 2026-12-14 (6) (/dalej, limit 8)

PR #116 nadal otwarty. Kolejka: zaparkowane kroki z „Następny krok” i testy pozostałych modułów wymienione w handoffie sesji 5.

1. Baza PR #117 na master. **Zaparkowane**: PR #116 otwarty.
2. Hero na telefonie (04, commit 3). **Zaparkowane**: brak decyzji Karola.
3. Zrzuty i podgląd wydruku. **Zaparkowane**: lokalny serwer zablokowany.
4. Testy TalksMap. Gotowe, gdy: hover myszą i tap zaznaczają miasto, tap w inne miejsce czyści, pinezki wjeżdżają raz, szeroki ekran przycina mapę i zmienia rok. **Zrobione** (`c0fa60c`).
5. Testy GablotaVideo. Gotowe, gdy: klip ładuje się przy pierwszym najechaniu, tylko z myszą i bez reduced motion, zatrzymuje się po zjechaniu. **Zrobione** (`c0fa60c`).
6. Testy ScrollMotion. Gotowe, gdy: kafle dostają `is-in` z krokiem 70 ms w kolejności dokumentu (maks. 6 kroków), karty decyzji układają się w stos tylko na szerokim ekranie, gdy mieszczą się pod menu. **Zrobione** (`f5f7711`).
7. Testy CaseVisuals. Gotowe, gdy: wykres i diagram dostają `is-armed`/`is-visible`, klip ładuje się i gra tylko na ekranie, przycisk pauzy działa. **Zrobione** (`f5f7711`).
8. Testy `particles.js`. **Zaparkowane**: moduł nic nie eksportuje (uruchamia sceny przy imporcie), a czysta funkcja `freeSpot()` jest wewnętrzna; test wymagałby zmiany `particles.js` (eksport) i podbicia `?v=` importu w `script.js`. Mała wartość: od 25.10 hero rysuje sam pył (`count: 0`), znak jest w kontakcie. Silnik `particle-morph.js` ma już testy.

## Plan sesji 2026-12-14 (5) (/dalej, limit 8)

PR #116 nadal otwarty. „Następny krok” z sesji 4 zależy od merge, decyzji o hero i lokalnego serwera, więc kolejkę uzupełniają brakujące testy w ścieżce krytycznej (kontakt, nawigacja, easter egg).

1. Baza PR #117 na master. Gotowe, gdy: PR #116 scalony i baza zmieniona. **Zaparkowane**: PR #116 otwarty.
2. Hero na telefonie (04, commit 3). Gotowe, gdy: decyzja Karola i zrzuty. **Zaparkowane**: brak decyzji.
3. Zrzuty i podgląd wydruku. Gotowe, gdy: zrzuty 375/1440 px. **Zaparkowane**: lokalny serwer zablokowany w trybie uprawnień.
4. Testy EmailProtection (klik). Gotowe, gdy: pierwsze kliknięcie pokazuje adres i ustawia etykietę w języku strony, drugie otwiera `mailto:`. **Zrobione** (`d4b9e18`).
5. Testy menu mobilnego. Gotowe, gdy: przycisk przełącza `aria-expanded` i klasy, kliknięcie linku zamyka menu. **Zrobione** (`d4b9e18`).
6. Testy płynnego przewijania. Gotowe, gdy: link `#x` zapisuje adres, przenosi fokus z tymczasowym `tabindex="-1"` i sprząta po `blur`; `#` i brak celu nic nie robią. **Zrobione** (`d4b9e18`).
7. Testy easter egga kotów. Gotowe, gdy: jedno okno naraz, Escape zamyka i oddaje fokus, etykiety po angielsku w EN, zły argument nic nie otwiera. **Zrobione** (`d4b9e18`).
8. Testy NavSpy. Gotowe, gdy: sekcja w środku ekranu dostaje `aria-current`, pozostałe go tracą. **Zrobione** (`d4b9e18`).

## Plan sesji 2026-12-14 (4) (/dalej, limit 8)

PR #116 nadal otwarty (krok „zmień bazę PR #117” zaparkowany do merge). Źródła: HANDOFF (pytanie 3), `docs/SPRINT.md` §5 „Poza sprintem”, brakujące testy w ścieżce krytycznej, backlog #6.

1. Baza PR #117 na master. Gotowe, gdy: PR #116 scalony i baza zmieniona. **Zaparkowane**: PR #116 nadal otwarty.
2. Strażnik `IntersectionObserver` w `ScrollAnimations`. Gotowe, gdy: bez IO skrypt nie staje, elementy od razu widoczne, test zamieniony na zwykły wariant, `script.js?v=69` na 11 stronach. **Zrobione** (`4ece64c`).
3. Izolacja błędów modułów. Gotowe, gdy: wyjątek w `init()` jednego modułu nie zatrzymuje kolejnych (test z atrapą, która rzuca). **Zrobione** (`2175628`): `initSafely` wokół 14 modułów; ten sam scenariusz na poprzedniej wersji przerywa skrypt.
4. „Counselor” kontra „Counsellor”. Gotowe, gdy: jedna pisownia w EN (UI i JSON-LD) i kontrola, która to pilnuje. **Zrobione** (`03b2c73`): UI EN miało „Counselor”, JSON-LD i llms.txt „Counsellor”; zostało „Counsellor”.
5. Martwe selektory tłumaczeń. Gotowe, gdy: test wypisuje selektory z `LanguageManager.translations`, które nic nie trafiają w `index.html`, i martwe wpisy są usunięte albo opisane. **Zrobione** (`2515d3f`): usunięte `#projekty .section-title`, `#kontakt .section-title`; selektory dawnej karuzeli na liście wyjątków.
6. Testy ThemeManager, SafeStorage, HeroTabs. Gotowe, gdy: przełączanie motywu z zapisem, odporność SafeStorage i klawiatura w zakładkach mają testy. **Zrobione** (6 testów).
7. `git worktree prune` (#6). Gotowe, gdy: 0 worktree „prunable”, żadna gałąź nie usunięta. **Zrobione**: 9 wpisów usuniętych (mat-v1..v8, wt-zielona), gałęzie bez zmian.
8. `BACKLOG.md`: fakty o `projekty/` z datą weryfikacji (resztka zadania 06). Gotowe, gdy: liczby w BACKLOG.md zgadzają się z katalogiem. **Zrobione** (`6843eb0`); uwaga: `projekty/` jest teraz w `.gitignore`, commit wymaga `git add -f`.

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
- Sesja 6: 4 zadania (testy TalksMap, GablotaVideo, ScrollMotion, CaseVisuals: 15 testów), 4 zaparkowane (merge #116, hero, zrzuty, particles.js). `deno task ci`: 85/85. Bez zmian w kodzie strony. Każdy widoczny na stronie moduł interakcji `script.js` ma teraz testy. (Sprostowanie 2026-12-18: `ProjectShowcase`, `ScrollProgress`, efekt paska nawigacji i zegar przechodziły wtedy tylko test ładowania na pustej stronie, a `particles.js` nie miał żadnego.)
- Sesja 5: 5 zadań (testy interakcji, 11 testów, mutacja 3 linii w script.js daje 3 czerwone), 3 zaparkowane (merge #116, hero, zrzuty). `deno task ci`: 70/70. Bez zmian w kodzie strony.
- Sesja 4: 7 zadań z 8 (1 zaparkowane do merge PR #116). `deno task ci`: lint 9 plików, check OK, 59/59. `script.js?v=69`, `style.css?v=173`. Widoczna zmiana tylko jedna: po angielsku „Counsellor” zamiast „Counselor” w zakładce Doświadczenie.
- Sesja 2: zadania 02, 05, 06. `deno task ci`: lint 8 plików, check OK, 43/43 testów (22 site + 21 js).
- (Naprawione w sesji 4, `4ece64c`.) Znaleziona wada: `ScrollAnimations.init()` (`script.js:312`) tworzy `IntersectionObserver` bez sprawdzenia, więc w przeglądarce bez IO skrypt staje i nie działają e-mail, zakładki, koty. Test w `script_test.js` przypina to zachowanie i padnie po poprawce (wtedy zamienić na zwykły wariant).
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

3. ~~Wada `IntersectionObserver`~~: poprawione w sesji 4 (`4ece64c`), bo to błąd z jedną sensowną poprawką. Jeśli wolisz inaczej: `git revert 4ece64c`.

## Do zrobienia przez Karola
1. Merge PR #116 do `master` (GitHub, przycisk Merge). Sprawdzenie: https://karolwilczynski.com/ w źródle ma `script.js?v=68`.
2. Pozwolić na lokalny serwer w następnej sesji (żeby sprawdzić wydruk, Safari i zrobić zrzuty hero).
3. Po merge PR #117 do `master` (`style.css?v=173` już jest) sprawdzić `/` 200, `/.well-known/security.txt` 200, `/CLAUDE.md` 404, `/deno.json` 404.

## Następny krok
Dopisek 2026-12-27: PR #116 i #117 są na produkcji od 2026-12-22. Aktualna kolejność prac: `ROADMAP.md` i backlog w `CLAUDE.md`.

`/dalej po merge PR #116: zmień bazę PR #117 na master i oznacz go jako gotowy do przeglądu; jeśli Karol zdecydował o hero (pytanie 1), zrealizuj commit 3 zadania 04 z kolejnym wolnym numerem style.css (174 zajęła gałąź audytu, więc 175); jeśli lokalny serwer jest dozwolony, zrób zrzuty 375/1440 px w obu motywach i podgląd wydruku`

Uwaga: źródła zadań są wyczerpane. Bez merge PR #116, decyzji o hero albo zgody na lokalny serwer kolejna sesja /dalej nie ma pracy w tym repo.
