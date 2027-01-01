# Changelog

Wszystkie istotne zmiany w serwisie karolwilczynski.com. Format według [Keep a Changelog 1.1.0](https://keepachangelog.com/pl/1.1.0/).

Projekt nie ma numerów wersji ani tagów, więc wydaniem jest dzień wdrożenia na produkcję: merge PR do `master`, a w okresie bez PR (2026-03-12 do 2026-09-23) dzień commita na `master`. Daty są w czasie polskim, tak jak w `git log`. Wpis obejmujący kilka dni nosi datę ostatniego wdrożenia. Plik odtworzono 2026-12-18 z historii git i listy PR. Czego nie dało się ustalić, opisuje sekcja „Rozbieżności i luki” na końcu.

## [Unreleased]

## [2027-01-01]

Źródło: gałąź `overlord/zaktualizuj-okladki-projektow-i-0101-122106`, bez PR.

### Dodane
- „Aktywność na GitHubie” na końcu sekcji Projekty: siatka dni z ostatnich 12 miesięcy, trzy liczby i link do profilu, po polsku i po angielsku. Dane odświeżają się raz na dobę.

### Zmienione
- Okładki i klipy projektów pokazują obecny wygląd stron i gry.

### Zaplecze (testy, kontrole, wdrożenie)
- `pages.yml` pobiera dane siatki z API GitHuba prosto do paczki wdrożenia i uruchamia się też codziennie o 03:17 UTC. Bez danych sekcja się nie pokazuje.

## [2026-12-28], drugie wdrożenie

Źródło: gałąź `overlord/dodaj-do-projektow-overlorda-i-1228-105744`, bez PR.

### Dodane
- Spis projektów według tematów nad kaflami, z ikoną każdego projektu i linkiem do jego kafla, po polsku i angielsku.

### Zmienione
- Kolejność kafli w Projektach: najpierw prawo i urząd, na końcu projekty po godzinach. JakiePrawo.pl ma duży kafel z nowym zrzutem, UpFor.pl mały.

## [2026-12-28]

Źródło: gałąź `overlord/dodaj-do-projektow-overlorda-i-1228-105744`, bez PR.

### Dodane
- Kafle Overlord i „Ostatni gasi światło” w Projektach, po polsku i angielsku.

### Usunięte
- Kafel Nimbuhold w Projektach.

## [2026-12-27], czwarte wdrożenie

Źródło: gałąź `claude/newsletter-bez-zaproszen-zorza`, bez PR.

### Dodane
- Opcja „Zorza” wraca do formularza na `/teksty/`, dla osób, które chcą z niej korzystać w przyszłości. Opis mówi, że nowych kont na razie nie ma. Linki z `?projekt=zorza` znów ją zaznaczają.

## [2026-12-27], trzecie wdrożenie

Źródło: gałąź `claude/newsletter-bez-zaproszen-zorza`, bez PR.

### Usunięte
- Prośba o zaproszenie do Zorzy w formularzu na `/teksty/`. Zorza na razie nie zakłada nowych kont, więc jej strona i raport „Milion sygnałów” kierują na sam newsletter. Dawne linki z `?projekt=zorza` dalej otwierają formularz, tylko niczego nie zaznaczają.

## [2026-12-27], drugie wdrożenie

Źródło: audyt z 2026-12-18 i dwie poprawki z 2026-12-27, gałąź `claude/audyt-wdrozenie`.

### Dla odwiedzających

#### Zmienione
- Strona 404 pokazuje treść od razu, bez czekania na czcionki Google.

#### Naprawione
- Menu na tablecie i telefonie trzymanym poziomo (769 do 960 px) mieści się w jednej linii, przycisk motywu nie jest zgnieciony, a przełącznik PL/EN nie wychodzi poza ekran.
- Odsłonięty adres e-mail na `/teksty/` zostaje po zmianie języka.
- Liczby w kaflach studiów przypadku mieszczą się w kaflach, a `/case/zorza/` i `/case/aigets/` nie są już na telefonie szersze niż ekran. Kafle mają mniej kolumn: na komputerze 3 zamiast 5, na telefonie 1 zamiast 2.
- Przejechanie kursorem nad kaflami projektów nie pobiera już klipów wideo, które się nie odtworzyły. Pomiar w Chrome dla 10 kafli: 1614 KB przed, 53 KB po.
- Nagłówki sekcji są widoczne od razu przy włączonym ograniczeniu ruchu i nie znikają z wydruku.
- Pył w hero rysuje się także w przeglądarce, która blokuje odczyt płótna, i przygasa za nazwami grup w zakładce Kompetencje.
- Drugie kliknięcie adresu e-mail nie wypisuje ostrzeżenia w konsoli.
- Nazwa logo dla czytników ekranu na stronach studiów przypadku zawiera widoczny napis „kpw”.
- Adres kontaktowy nie stoi już jawnym tekstem w komentarzu `script.js`.

### Zaplecze (testy, kontrole, wdrożenie)

#### Dodane
- 98 nowych testów (130 przed, 228 po): pliki trafiające na produkcję, `robots.txt`, sitemap i metadane, równość kopii wspólnych bloków na 13 stronach, elementy szukane przez skrypt, polskie teksty i etykiety bez angielskiej wersji, przełącznik języka, efekty strony, sceny cząsteczek.
- `ROADMAP.md` i ten plik.

#### Zmienione
- `style.css?v=176`, `script.js?v=70`, `particles.js?v=31` i `particle-morph.js?v=16` na wszystkich stronach.
- Angielskie nazwy stanowisk i uczelni stoją w `data-en` obok polskich, a nie w `script.js` według numeru pozycji.
- Błąd sceny cząsteczek zostawia ostrzeżenie w konsoli, a błąd startu modułu przerywa test.
- `robots.txt` opisuje to, co naprawdę jest publikowane.
- Testy z audytu obejmują także `/teksty/` i artykuły: mapę strony, menu, stopkę, adresy, teksty i etykiety bez angielskiej wersji.

## [2026-12-27]

Źródło: PR #118, #119, #120 i #121.

### Dodane
- Podstrona „Teksty” (`/teksty/`): case studies o tym, jak wiadomości docierają do ludzi, zapis na newsletter i na listę zaproszeń do projektów (#118).
- Artykuł „Meat API: człowiek między jednym AI a drugim” w zakładce Teksty (#119).
- Zapis na newsletter na końcu artykułu (#120).
- Własny pomiar odwiedzin bez plików cookie i strona „Prywatność” z odnośnikiem w stopce (#121).

### Naprawione
- Gwiazdka w logo nie spada pod litery na wąskich telefonach i tabletach (#120).
- Menu podświetla „Teksty” także na liście tekstów (#120).

## [2026-12-22]

Źródło: PR #116 i #117.

### Dla odwiedzających

#### Dodane
- Linki otwierane w nowej karcie zapowiadają to czytnikom ekranu („otwiera się w nowej karcie”, EN „opens in a new tab”): 30 linków na stronie głównej i 43 na stronach studiów przypadku (#117, `2f6b999`).

#### Zmienione
- Angielska nazwa stanowiska ma jedną pisownię „Counsellor” w zakładce Doświadczenie, JSON-LD i `llms.txt` (#117, `03b2c73`).

#### Naprawione
- Link e-mail po odsłonięciu ma w nazwie adres, także po zmianie języka (#116, `0e31ae0`).
- Kliknięcie myszą w pinezkę albo wiersz nie gasi podświetlenia na mapie wystąpień (#116, `0e31ae0`).
- Kod Konami działa także po trzech strzałkach w górę z rzędu (#116, `0e31ae0`).
- W Safari starszym niż 14 mapa wystąpień nie zatrzymuje reszty skryptu (#116, `0e31ae0`).
- Przewijane fragmenty kodu w studiach przypadku (12 miejsc) mają `role="region"` (#116, `0e31ae0`).
- Rozmycie tła menu i nakładek działa w Safari starszym niż 18 dzięki `-webkit-backdrop-filter` (#117, `cdc3323`).
- Wydruk strony pokazuje kafle, pinezki mapy i wykresy, które na ekranie czekają na przewinięcie (#117, `cb2fe4a`).
- Strony studiów przypadku mają etykietę przycisku Start, adres LinkedIn i opis obrazu OG takie jak strona główna (#117, `53c540e`).
- Przeglądarka bez `IntersectionObserver` pokazuje treść od razu, a skrypt się nie zatrzymuje (#117, `4ece64c`).
- Błąd w jednym module `script.js` nie zatrzymuje pozostałych, bo każdy startuje przez `initSafely` (#117, `2175628`).

### Zaplecze (testy, kontrole, wdrożenie)

#### Dodane
- `deno task ci` (lint, kontrola typów, testy) i workflow `Checks` uruchamiany przy każdym PR, przy pushu na `master`, `sprint/**` i `auto/**` oraz przed wdrożeniem (#117, `6f154b6`).
- Kontrole spójności strony w `.github/checks/site/`: jedna wartość `?v=` na 11 stronach, JSON-LD, daty, lokalne zasoby, kotwice, `data-en`, zapowiedź nowej karty (#117, `6f154b6`, `9160917`).
- Testy `script.js` i `particle-morph.js` z atrapami przeglądarki w `.github/checks/js/`, obejmujące moduły interakcji `script.js` (#117, `b8ccf4f`, `e0f9bee`, `d4b9e18`, `c0fa60c`, `f5f7711`).
- Kontrola, czy każdy selektor tłumaczeń trafia w element strony (#117, `2515d3f`).
- `.gitignore` dla odłożonych plików lokalnych (#117, `2f9c2eb`).

#### Zmienione
- `pages.yml`: strażniki naprawdę przerywają krok, akcje na Node 24, osobne zadania `build` i `deploy`, kontrola gotowej paczki (#117, `bc2056f`, `6739ea2`).
- Wdrożenie rusza dopiero po zielonym wyniku `Checks` (#117, `074b258`).
- `style.css?v=173` i `script.js?v=69` na 11 stronach (#117, `4015b32`, `4ece64c`).
- CLAUDE.md, README.md, DESIGN.md i BACKLOG.md uzgodnione z kodem (#117, `2f9c2eb`, `6843eb0`).

#### Usunięte
- Dwa martwe selektory tłumaczeń w `LanguageManager` (#117, `2515d3f`).

## [2026-12-06]

Źródło: PR #115.

### Zmienione
- GitHub Pages wdraża stronę przez GitHub Actions (`.github/workflows/pages.yml`) zamiast prosto z gałęzi (#115, `bb5fd61`).

### Naprawione
- Warsztaty KSP mają datę 21.07.2025, jak podaje MRiT (#115, `3b14331`).

### Usunięte
- Wyłączony od 2026-10-25 moduł `MagneticButtons`; `script.js?v=67` (#115, `eafa945`).

### Bezpieczeństwo
- Notatki repo (`*.md`, `docs/`, `.github/`, `deno.json`) nie są już publikowane pod domeną, a `robots.txt` blokuje `/docs/` (#115, `bb5fd61`, `3297564`).

## [2026-11-29]

Źródło: PR #114.

### Dodane
- Nazwy 7 wydarzeń w Wystąpieniach linkują do stron organizatorów (#114, `0142b94`).
- JSON-LD z pełniejszym opisem osoby (`Person`) i listą 10 projektów (`ItemList`) (#114, `0142b94`).
- Zdjęcie w hero w WebP w trzech rozmiarach (`srcset`) (#114, `0142b94`).

### Zmienione
- Nowy tytuł i opis strony w wynikach wyszukiwania (#114).
- Nagłówki projektów to `h3` zamiast `h4`, a ukryta sekcja `#blog` siedzi w `<template>`, żeby wyszukiwarki jej nie indeksowały (#114).
- `robots.txt` ma jedną grupę dla botów AI i blokadę notatek repo; `llms.txt` napisany od nowa (#114).

### Naprawione
- Przyciski „Start” i „E-mail” mają etykiety dla czytników ekranu zgodne z widocznym tekstem (#114).

## [2026-11-26]

Źródło: PR #112, #113.

### Dodane
- Kafle Nimbuhold i Candor w Projektach (#113, `bae1ac1`).
- Wystąpienia: webinarium 18.11.2026 „AI w urzędzie bez chaosu” i Bielik Summit 26.11.2026 (#113, `5c263ca`, `bce54ae`).
- Studia przypadku (nadal wstrzymane) dostały obrazy, wideo, wykresy, fragmenty kodu i animowane schematy (#112, `2efc759`).

### Zmienione
- Wygląd „Gmach”: marmur Verde Alpi / Calacatta w hero i Kontakcie, przyciski i ramki kafli ze złotą krawędzią (#112, `2291791`).
- Stanowisko: radca, Wydział Wdrożeń, Ministerstwo Cyfryzacji (PL/EN, JSON-LD, `llms.txt`) (#112, `8da595d`).
- Teksty strony głównej i studiów przypadku napisane prostszym językiem, z liczbami opatrzonymi datą (#112, `13b8e1e`, `41057b9`).
- Kafle projektów i `llms.txt` wskazują nowe domeny Kamertona, Majeranka i JakiePrawo (#112, `664905f`, `587a271`).

## [2026-11-07]

Źródło: PR #111.

### Naprawione
- JakiePrawo linkuje do `jakieprawo.karolwilczynski.com`, bo domena jakieprawo.pl wygasła (#111, `b0771b0`).

## [2026-10-27]

Źródło: PR #110.

### Zmienione
- Nagłówek Kontakt ma ten sam styl co Projekty i Wystąpienia publiczne (#110, `4576df5`).

### Naprawione
- Kafle projektów pojawiają się od razu po wjechaniu na ekran, więc pierwszy ekran Projektów nie jest pusty (#110, `ac47bf3`).
- Hero nie ma pustego pola pod przyciskami (#110, `5bc63fd`).

### Usunięte
- Warstwa ziarna nad stroną, która przykrywała kafle i wideo (#110, `0a927c3`).

## [2026-10-26]

Źródło: PR #109, #107. Razem z nimi weszła zawartość zamkniętego PR #108; łącznie 77 commitów z 2026-10-03 do 2026-10-26.

### Dodane
- „Gablota”: osiem kafli projektów ze statusem, krótkim opisem, jedną liczbą, linkami i wideo po najechaniu (#109, `a19a195`, `3910290`).
- Sekcja „Wystąpienia publiczne”: 17 wydarzeń z rolami i mapą miast (#109, `c287843`, `0f53bce`).
- Dziesięć stron studiów przypadku `/case/<slug>/`, wstrzymanych: `noindex`, bez linków ze strony głównej, poza `sitemap.xml` i `llms.txt` (#107, `125ca96`, `c6c7505`, `b40a3d8`).
- Kontakt ze znakiem `§ { }` z cząsteczek i marmurowym tłem w ciemnym motywie (#109, `9f26b0b`, `60871f9`).
- Kafle małych narzędzi ze zrzutami i wyróżniony kafel analityki AutoMargieli w Analizie danych (#109, `cdf93c3`, `283634d`).
- `SafeStorage`: zablokowany `localStorage` nie zatrzymuje skryptu (#107, `518582f`).
- `deno.json` z konfiguracją `deno lint` (#107, `b187b19`).

### Zmienione
- Hero pokazuje sam unoszący się pył, a Kompetencje są ułożone w wierszach (#109, `1f5ee4a`, `0209927`).
- Kliknięcie w kafel projektu otwiera stronę projektu (#109, `dfd1992`).
- AIgets.me nazywa się Kamerton, a logo nie ma już zapisu wymowy (#109, `d294dce`).
- Link „przejdź do treści” przenosi fokus, a nie tylko przewija stronę (#107, `518582f`).

### Naprawione
- Przełączenie języka nie kasuje ikon w linkach, a `aria-label` i `alt` też się tłumaczą (#107, `60c10fe`, `a575af9`).
- Strona nie wywołuje nieistniejącego `analytics.js` (#109, `9610f0a`).

### Usunięte
- Karuzela projektów na stronie głównej (#109, `a19a195`).
- „Magnetyczne” przesuwanie przycisków za kursorem (#109, `855ace1`).
- 853 linie martwego CSS (#107, `6770c2b`).

## [2026-09-29]

Źródło: PR #106.

### Zmienione
- Nowsze zrzuty Zorzy i UpFor oraz galeria czterech zrzutów Majeranka (#106, `d3d2bcf`, `9cc699d`).

## [2026-09-27]

Źródło: PR #104, #105.

### Dodane
- Animacja cząsteczek w hero: pył układa się w „§” i „{ }” (#104, `80deada`, `4438be3`).
- Hasło „Od paragrafu do parametru.” w Kontakcie (#104, `def4421`).
- Liczby projektów „przewijają się” przy wejściu w widok, pasek postępu przewijania pod menu, rysowana oś czasu w zakładkach hero (#104, `80deada`).
- Galeria czterech zrzutów UpFor (#105, `af6934e`).

### Zmienione
- Każdy efekt respektuje `prefers-reduced-motion`, a moduły cząsteczek ładują się dopiero po zdarzeniu `load` (#104, `ff466c8`).

## [2026-09-23]

Źródło: commit bezpośrednio na `master`, bez PR.

### Dodane
- Karta „Urzędnik i AI” w Otwartych narzędziach (`9da8a65`).

### Zmienione
- Odświeżone opisy UpFor i Zorzy (`9da8a65`).

## [2026-08-02]

Źródło: commity bezpośrednio na `master`, bez PR.

### Dodane
- Zorza jako pierwszy slajd karuzeli, z galerią czterech zrzutów (`f73c6be`).

### Zmienione
- Nowy adres kontaktowy w domenie karolwilczynski.com, także w `security.txt` (`60c4611`).

## [2026-07-28]

Źródło: commity bezpośrednio na `master`, bez PR.

### Dodane
- Claude Usage i Anonimizator AI w Otwartych narzędziach oraz link do strony Parawana (`2d3c9b0`).
- Certyfikat AI_devs 4 Builders w zakładce Kompetencje (`a759592`).

### Naprawione
- Link do ISAP-scraper prowadzi do aktualnej nazwy repozytorium (`2d3c9b0`).

## [2026-07-13]

Źródło: commity bezpośrednio na `master`, bez PR.

### Dodane
- Parawan jako pierwszy slajd karuzeli i karta w Otwartych narzędziach (`9c6eda5`, `00b1e2b`).

### Zmienione
- Otwarte narzędzia w siatce 2×2 (`6d58d4d`).

## [2026-06-21]

Źródło: commit bezpośrednio na `master`, bez PR.

### Dodane
- `BACKLOG.md` z odłożonymi zadaniami podstrony `projekty/` oraz meta `referrer` na stronie głównej i 404 (`b215faf`).

### Naprawione
- Dostępność na telefonie: większe cele dotyku, poprawne `aria` w zakładkach hero i karuzeli, zakładki karuzeli nie nachodzą na strzałki (`b215faf`).

### Usunięte
- Martwy blok CSS konsoli i 10 nieużywanych animacji (`b215faf`).

## [2026-06-11]

Źródło: 82 commity bezpośrednio na `master` z 2026-06-08 do 2026-06-11, bez PR.

### Dodane
- Karuzela projektów ze zrzutami i zakładkami Opis / Techniczne / Wyzwania (`662390d`).
- Sekcje „Data Science” (bento z pięcioma analizami) i „Otwarte narzędzia” (`c6c2d5a`, `2b6989e`, `beb3aab`).
- `llms.txt`, `manifest.webmanifest`, karta OG 1200×630, JSON-LD `@graph` i reguły dla botów AI w `robots.txt` (`481e36e`).
- Ikony GitHub i LinkedIn w menu, rok przy każdym projekcie, przycisk „Wszystkie repozytoria” (`8b574be`, `2768b4e`, `77f388d`).
- Wyróżnianie nazw technologii w opisach (`93961c6`).
- Przycisk pauzy autoodtwarzania karuzeli i obsługa klawiatury w zakładkach hero (`57516ca`).

### Zmienione
- Ciemny motyw jest domyślny (`43ba934`).
- Obrazy w WebP zamiast PNG (`481e36e`, `57516ca`).
- Opisy projektów mają liczby sprawdzone w repozytoriach i neutralny ton (`bc80f4b`, `63e32c4`).
- Easter egg z kotami działa przez `window.cats` i kod Konami (`57516ca`).
- Nowy favicon „kpw” (`bd8323b`, `75cf59e`).

### Usunięte
- Konsola prawna (ok. 650 linii JS), ok. 90 martwych reguł CSS i 12 nieużywanych plików PNG (`57516ca`).

### Bezpieczeństwo
- `/.well-known/security.txt` z adresem do zgłoszeń (`481e36e`).

## [2026-05-25]

Źródło: commity bezpośrednio na `master`, bez PR.

### Dodane
- Karta projektu upfor na pierwszym miejscu oraz znaczniki „W BUDOWIE” przy Majeranku i AIgets.me (`4a4b2d8`).

### Zmienione
- Niższe hero i trzy poziomy wielkości kart projektów (`4a4b2d8`).

## [2026-04-08]

Źródło: commity bezpośrednio na `master` z 2026-03-29 do 2026-04-08, bez PR.

### Dodane
- Przełącznik języka PL/EN z zapamiętaniem wyboru (`31ae180`).
- Własna domena karolwilczynski.com (`f2bcfdf`, `712026b`).

### Naprawione
- Hero nie wychodzi poza ekran telefonu i nie jest za szerokie na desktopie (`fcb2d0f`, `38e5b16`, `5d8968e`).

### Usunięte
- Sekcje README o lokalnym uruchamianiu i wdrożeniu (`ff71c82`).

## [2026-03-15]

Źródło: commity bezpośrednio na `master` z 2026-03-12 do 2026-03-15, bez PR. Commit `0715160` jest nowym początkiem historii `master`.

### Dodane
- Zakładki w hero: Doświadczenie, Wykształcenie, Kompetencje (`d2d3f47`, `c206656`).

### Zmienione
- Przebudowa strony: oś czasu zamiast konsoli w hero, kafle kontaktu, nowe opisy i kolejność projektów (`0715160`).
- Sekcje „O mnie”, „Kompetencje” i „Publikacje” są ukryte (`0715160`).
- Stopka z notą o prawach autorskich zamiast hasła „Prawo + AI + Kod” (`c206656`).

## [2026-03-05]

Źródło: PR #103.

### Dodane
- Strona 404 po polsku, `robots.txt` i `sitemap.xml` (#103).

### Usunięte
- Około 310 linii CSS po sekcji stosu technologii i dawnych kartach bloga oraz zdublowane obrazy (#103).

## [2026-02-13]

Źródło: PR #97-#102, wdrożenia 2026-02-12 i 2026-02-13.

### Dodane
- Plakietka ALPHA i złoty podtytuł przy JakiePrawo.pl (#101, #102).

### Zmienione
- Majeranek ma podtytuł i znacznik „Wkrótce” zamiast linku do repozytorium (#101, #102).

## [2026-02-08]

Źródło: PR #88-#96.

### Dodane
- Favicon z monogramem KPW na zielonym tle (#90).

### Zmienione
- Blog jako „Publikacje”: trzy zapowiedzi w siatce (#88-#90).
- W menu „Kontakt” zamiast „Blog” (#88).
- Spokojniejsze animacje i efekty po najechaniu (#88).
- Ciemny motyw: nazwisko i podtytuł w złocie, mniejsze elementy w zieleni (#89-#92).
- Szybsze rysowanie strony: fonty ładowane asynchronicznie, animacje poza ekranem wstrzymane (#94).

### Usunięte
- Sekcja „Narzędzia” ze stosem technologii i link do nieistniejącego newslettera (#88).
- Gradientowe plamy w tle (#96).

## [2026-02-02]

Źródło: PR #82-#87, wdrożenia 2026-02-01 i 2026-02-02.

### Zmienione
- Logo większe, z połyskiem zamiast neonu (#82).
- Konsola w hero pokazuje demo narzędzi (`ISAP.find`, `Claude.ask`, `prawo.art`), a `cats.show()` znika z listy pomocy (#83-#85).
- Projekt Whoisi nazywa się AIgets.me (`2e48437`, bez PR).
- Czytelniejszy ciemny motyw (#86, #87).

### Naprawione
- Żółty odcień zdjęcia profilowego (#85).

## [2026-01-31]

Źródło: PR #73-#81, wdrożenia 2026-01-30 i 2026-01-31.

### Dodane
- JSON-LD `Person` i wymiary zdjęcia w hero (#73).
- Burgundowe akcenty obok złota (#75).
- Efekt neonu i zmieniający się kolor kropki w logo (#81).

### Zmienione
- Jasny motyw z czytelniejszym powitaniem i zielonymi akcentami (#78-#80).
- Rozmyte teksty nie odsłaniają się po najechaniu (#78).

### Usunięte
- Pływające ikony w tle (#74).
- Link „Home” w menu (#80).
- Zdublowane zdjęcie profilowe, ok. 1 MB (#73).

## [2026-01-26]

Źródło: PR #53-#72, wdrożenia od 2026-01-23 do 2026-01-26.

### Dodane
- Meta tagi SEO, Open Graph i adres kanoniczny (#53).
- Link „przejdź do treści”, widoczny fokus klawiatury, obsługa `prefers-reduced-motion`, leniwe ładowanie obrazów (#53).
- CLAUDE.md z opisem repozytorium (#56).
- Tło dekoracyjne: pływające ikony, tekstura szumu i gradientowe plamy (#57-#71).
- Okno z kotami jako dialog z pułapką fokusu i klawiszem Escape (#72).

### Zmienione
- Kolor główny British Racing Green `#004d2b` zamiast granatu (#55).
- Ciemny motyw w ciepłych brązach zamiast granatu (#61).
- Paralaksa łączy ruch myszy i przewijanie (#72).

## [2026-01-19]

Źródło: PR #40-#52, wdrożenia od 2026-01-11 do 2026-01-19.

### Zmienione
- Projekty zaraz po hero i krótsze menu z linkiem „O mnie” (#41-#44).
- Paleta granat `#1a2744` i złoto `#c9a962`, kroje Playfair Display i DM Sans (#49).
- Projekty w dwóch poziomach: trzy duże karty (JakiePrawo.pl, Majeranek, Whoisi) i trzy mniejsze (#50).

### Naprawione
- Nagłówki sekcji nie chowają się pod przyklejonym menu (#43).

## [2026-01-10]

Źródło: PR #1-#39 bez niescalonego #31, wdrożenia od 2026-01-07 do 2026-01-10.

### Dodane
- Portfolio w miejscu ćwiczeniowej strony z 2019 r.: hero, „O mnie”, „Kompetencje”, stos technologii, projekty, blog i kontakt (#1-#4).
- Interaktywna konsola prawna w hero (#17-#19).
- Easter egg `cats.show()` ze zdjęciami kotów (#25).
- Przełącznik motywu jasny/ciemny z zapamiętaniem wyboru (#26).
- Zdjęcie profilowe, zrzuty projektów i obrazy w kafelkach publikacji (#11-#16, #29-#33, #38).
- Zegar w stopce (#5).
- README.md (#39).

### Zmienione
- Kolorystyka teal `#008080` z krojami Inter i JetBrains Mono (#5-#10).
- AutoMargiela zamiast ISAP Scraper na liście projektów (#24).
- Część tekstów celowo rozmyta (#20-#22, #28).

### Usunięte
- jQuery i kod strony ćwiczeniowej z 2019 r. (`2b52c7e`, #1).

### Bezpieczeństwo
- Adres e-mail ukryty przed automatami i odsłaniany kliknięciem (#28).

## Rozbieżności i luki

- **Brak tagów i wersji.** `git tag` nie zwraca nic, więc wydania to daty wdrożeń, a nie numery.
- **Daty w czasie polskim a UTC.** 12 PR scalono przed północą UTC, czyli po północy w Polsce; `mergedAt` z GitHub podaje dla nich dzień wcześniejszy: #13, #14, #50-#52, #57, #58, #101, #102, #107 i #109 (2026-10-25T23:43Z), #110 (2026-10-26T23:49Z). Dotyczy nagłówków 2026-01-19, 2026-02-13, 2026-10-26 i 2026-10-27.
- **Historia `master` zaczyna się 2026-03-12.** `master` ma 296 commitów (stan na 2026-12-27), najstarszy to `0715160`; commity scalające PR #1-#103 do niej nie należą. Wcześniejsze 303 commity (2019-02-28 do 2026-03-04) są osiągalne tylko z `origin/claude/review-changes-mm9sqyt4bgrh05gn-FVv6M` (`4039196`), bez wspólnego przodka z `master`, a commit scalający #103 (`2aa0692`) nie jest osiągalny z żadnej gałęzi. Drzewo `0715160` różni się od wyniku #103 tylko w `index.html`, `script.js` i `style.css`, więc przepisano historię, nie treść. Wpisy sprzed 2026-03-12 powstały z opisów PR i z tej gałęzi.
- **Rok 2019 bez wpisów.** 22 commity z 2019 r. (`5303a73` do `f09fa4b`, ćwiczeniowa strona CRUD z jQuery) nie są opisane.
- **Commity bezpośrednio na `master`.** Od `0715160` (2026-03-12) do `9da8a65` (2026-09-23) jest 112 commitów bez PR, w tym lokalne scalenie bez numeru (`4e17d4b`), wbrew zasadzie „PR workflow” z CLAUDE.md. Git nie zapisuje daty wypchnięcia, więc datą wydania jest data commita. W dawnej historii 40 commitów trafiło na `master` między PR (np. `2e48437`, `4902f74`).
- **Commity i PR bez opisu.** 11 commitów obecnej historii ma tematy typu „Add files via upload” albo „Delete assets/…” (np. `1ae2edb`, `a0bea5a`), w dawnej historii jest ich 36. 16 PR ma tytuł z nazwy gałęzi i pusty opis (#12, #19, #20, #21, #32, #35, #40, #61, #78, #87, #89, #90, #92, #95, #98, #102); ich treść odczytano z commitów.
- **Cofnięcia pominięte na listach zmian (styczeń i luty).** Style Windows 95 i Frutiger Aero (#5-#9, zastąpione w #10), oś czasu kariery i własny kursor (#26, usunięte w #27), styl CRT/VHS (#45, cofnięty w #46), efekty „premium” (#47, cofnięte w #48), AutoSequence Clicker (#51, cofnięty w #52), poprawka z-index (#59, cofnięta w #60), linie sieci neuronowej (#57, usunięte w #62), test widoczności ikon (#64, cofnięty w #65), jaskrawsze burgundowe akcenty (#76, cofnięte w #77), wideo po najechaniu na karty (#93, ukryte w #96), #97 i #98 (cofnięte przez #100 i #99).
- **Rozmycie tekstów.** Zdjęte w #53 i przywrócone w #54, potem zdjęte i przywrócone w obrębie #88 (`e7e1e5d`, `e422dee`); stan pośredni nie trafił na listy.
- **Cofnięcia w obecnej historii.** `bf465e3` i `a3ae8a7` (2026-10-24) oraz `bd5d967` i `1d1ef0a` (2026-10-25) cofają wcześniejsze commity tej samej gałęzi. Znak `§ { }` przenoszono 2026-10-25 cztery razy (`9f26b0b`, `1f5ee4a`, `853b315`, `56cd82d`), a tło marmuru miało sześć podejść (`52cfe28` do `33a54e1`). Światło kursora na kartach dodano i usunięto w obrębie #104 (`80deada`, `fbce3cf`).
- **PR #107 i #108.** #107 ma status scalonego bez własnego commita scalającego (`mergeCommit` to `b187b19`, ostatni commit jego gałęzi), dwie sekundy po #109. #108 zamknięto bez scalenia 2026-12-06, choć jego commity (`c6c7505`, `a5cb89c`) są na produkcji od #109.
- **Opis #107 a wdrożony stan.** Opis zapowiada sekcję „Studia przypadków” pod karuzelą, link w menu i linki ze slajdów; w chwili wdrożenia karuzeli już nie było (`a19a195`), a studia były wstrzymane (`b40a3d8`).
- **Opis #106.** Nazywa galerię Majeranka „AutoMargiela (Majeranek)”; zmienione pliki to `majeranek*.webp`.
- **Tytuł #103.** Brzmi „Remove tech stack section”, choć sekcję usunął #88, a #103 usuwa pozostały po niej CSS.
- **Data commita a data wdrożenia.** #109 wdrożył commity pisane od 2026-10-03, a #112 teksty i studia z 2026-11-07 i 2026-11-08 (`1e3c41b` do `41057b9`); na produkcji pojawiły się dopiero w dniu merge.
- **Zadanie 04 sprintu.** Nie ma trzeciego commita (hero na telefonie w ciemnym motywie), bo zmienia wygląd i czeka na decyzję autora.
- **Bilans PR (2026-12-27).** Scalonych jest 119 (#1-#121 bez #31 i #108) i każdy ma wydanie. Celowo pominięte: #31 (zamknięty bez scalenia 2026-01-09), #108 (zamknięty, treść w wydaniu 2026-10-26).
- **Niescalone warianty wyglądu.** Gałęzie `claude/gmach-2` do `claude/gmach-5`, `claude/material-v1` do `claude/material-v8`, `claude/wersja-zielona` i `claude/redesign-od-paragrafu` nie trafiły na produkcję i nie mają wpisów.
