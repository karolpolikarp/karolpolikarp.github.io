# Roadmapa

Stan na 2026-12-27. Punkt wyjścia: audyt z 2026-12-18 (oznaczenia D1 do D10 to decyzje z jego listy, trzymanej lokalnie, #23) i backlog w `CLAUDE.md` (numery z `#`). Wielkość: S (do godziny), M (do jednego dnia), L (więcej niż dzień). Zadania z `BACKLOG.md` i z `CLAUDE.md` nie są tu powtarzane, jeśli nic się w nich nie zmieniło.

## Now: wdrożyć to, co gotowe

| Zadanie | Wielkość | Co to da |
|---|---|---|
| Wdrożenie poprawek z audytu (gałąź `claude/audyt-wdrozenie`, D1) | S | Goście dostają resztę poprawek, a testy pilnują całej strony |
| Strażnik numerów `?v=` (D2) | S | Zmiana CSS albo JS bez nowego numeru nie przejdzie na produkcję |
| Hero na telefonie w ciemnym motywie (D3) | S | Czytelniejszy tekst na marmurze |

## Next: studia przypadku i widoczność

| Zadanie | Wielkość | Co to da |
|---|---|---|
| Publikacja studiów przypadku (D8, #7) | M | 10 gotowych stron zaczyna pracować w wyszukiwarkach |
| Search Console, Bing, profile (#14) | S | Szybsze indeksowanie, spójne dane o autorze |
| Linki zwrotne w projektach (#13) | M | Projekty prowadzą do strony głównej |
| Test na prawdziwym telefonie, w Safari i Firefoksie (#8) | S | Sprawdzenie tego, czego audyt nie objął |
| Sprzątanie `style.css`, część bezpieczna (D10) | M | 88 deklaracji mniej, zmiana koloru działa od razu tam, gdzie się ją wpisze |

## Later: większe albo mniej pilne

| Zadanie | Wielkość | Co to da |
|---|---|---|
| Podstrona `projekty/`: wdrożyć, odłożyć albo wycofać (`BACKLOG.md`) | L | Koniec niepewności wokół nieśledzonego katalogu |
| Własne czcionki zamiast Google Fonts (SEC-6) | M | Brak zapytań do strony trzeciej, strona niezależna od jej awarii |
| Angielska wersja bez mignięcia polskiej (D5) | M | Spokojniejsze ładowanie dla gości z EN |
| Układ bez JavaScriptu (PERF-6) | M | Zakładki hero i menu dostępne zawsze |
| Typy w `script.js`, etapami (KOD-6) | M | Literówki w kodzie wychodzą przed wdrożeniem |
| Style po usuniętych układach (KOD-8) | S | Około 7,5 KB mniej, po sprawdzeniu `projekty/` |
| Odnowienie `security.txt` (D7), maj 2027 | S | Plik pozostaje ważny |
| Sprzątanie starych gałęzi (#6, #9, #10) | S | Lista gałęzi pokazuje tylko to, co żyje |
