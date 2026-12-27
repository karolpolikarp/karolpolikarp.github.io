#!/usr/bin/env python3
"""Ustawia konto Brevo pod zapis na /teksty/ (#22). Można puszczać wiele razy: pomija to, co już jest.

  python3 docs/brevo-ustaw.py            pokazuje, co jest i czego brakuje (nic nie zmienia)
  python3 docs/brevo-ustaw.py --zapisz   dodaje brakujące rzeczy

Klucz: BREVO_API_KEY w .env.local (poza gitem). Skrypt nigdy go nie wypisuje i nie wysyła żadnych maili
do zapisanych osób. Formularza nie da się założyć przez API, ten jeden krok zostaje w panelu Brevo.
"""
import json
import pathlib
import sys
import urllib.error
import urllib.request

API = "https://api.brevo.com/v3"
DOMENA = "karolwilczynski.com"
NADAWCA = {"name": "Karol Wilczyński", "email": "czesc@" + DOMENA}
LISTA = "Teksty i zaproszenia"
SZABLON = "Potwierdzenie zapisu"
# Każde value projektu w teksty/index.html musi być na liście PROJEKTY. „Zorza” nie ma już w formularzu
# (od 27.12.2026 Zorza zbiera tylko zapisy na newsletter), ale zostaje tutaj: mają ją dawne prośby w Brevo.
ATRYBUTY = {
    "NEWSLETTER": {"type": "boolean"},
    "PROJEKTY": {"type": "multiple-choice", "multiCategoryOptions": ["Zorza", "UpFor.pl", "Candor"]},
    "ZRODLO": {"type": "text"},
}
TRESC = """<!DOCTYPE html><html lang="pl"><body style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1a1a1a">
<p>Ktoś wpisał ten adres na karolwilczynski.com/teksty. Jeśli to Ty, kliknij, żeby potwierdzić zapis:</p>
<p><a href="{{ doubleoptin }}" style="display:inline-block;padding:12px 24px;background:#004d2b;color:#ffffff;text-decoration:none;border-radius:8px">Potwierdzam zapis</a></p>
<p>Będziesz dostawać tylko to, co zaznaczono w formularzu: newsletter najwyżej raz w miesiącu, zaproszenia do wybranych projektów albo jedno i drugie.</p>
<p>Jeśli to nie Ty, nic nie rób. Bez kliknięcia zapis jest nieważny.</p>
<p>Karol Wilczyński</p></body></html>"""


def klucz():
    plik = pathlib.Path(__file__).resolve().parent.parent / ".env.local"
    if plik.exists():
        for wiersz in plik.read_text().splitlines():
            if wiersz.startswith("BREVO_API_KEY="):
                return wiersz.split("=", 1)[1].strip().strip("\"'")
    sys.exit("Brak BREVO_API_KEY w .env.local")


KLUCZ = klucz()


def wolaj(metoda, sciezka, dane=None):
    zadanie = urllib.request.Request(
        API + sciezka, method=metoda, data=json.dumps(dane).encode() if dane is not None else None,
        headers={"api-key": KLUCZ, "accept": "application/json", "content-type": "application/json"})
    try:
        with urllib.request.urlopen(zadanie, timeout=20) as odp:
            return json.loads(odp.read() or b"{}")
    except urllib.error.HTTPError as blad:
        sys.exit(f"{metoda} {sciezka}: HTTP {blad.code} {blad.read().decode(errors='replace')[:300]}")


def main():
    zapisz = "--zapisz" in sys.argv

    def krok(nazwa, jest, sciezka, dane):
        print(("jest    " if jest else "dodaję  " if zapisz else "BRAK    ") + nazwa)
        return wolaj("POST", sciezka, dane) if zapisz and not jest else None

    wolaj("GET", "/account")
    atrybuty = {a["name"] for a in wolaj("GET", "/contacts/attributes").get("attributes", [])}
    for nazwa, opis in ATRYBUTY.items():
        krok(f"pole {nazwa}", nazwa in atrybuty, f"/contacts/attributes/normal/{nazwa}", opis)

    listy = wolaj("GET", "/contacts/lists?limit=50").get("lists") or []
    if not any(l["name"] == LISTA for l in listy):
        foldery = wolaj("GET", "/contacts/folders?limit=50&offset=0").get("folders") or []
        folder = foldery[0]["id"] if foldery else wolaj("POST", "/contacts/folders", {"name": "Strona"})["id"] if zapisz else 0
        krok(f"lista {LISTA}", False, "/contacts/lists", {"name": LISTA, "folderId": folder})
    else:
        krok(f"lista {LISTA}", True, "", None)

    domeny = {d.get("domain_name"): d for d in wolaj("GET", "/senders/domains").get("domains") or []}
    krok(f"domena {DOMENA}", DOMENA in domeny, "/senders/domains", {"name": DOMENA})
    if zapisz or DOMENA in domeny:
        stan = wolaj("GET", f"/senders/domains/{DOMENA}")
        print("domena potwierdzona:", "tak" if stan.get("authenticated") else "nie, wpisy do Cloudflare niżej")
        if not stan.get("authenticated"):
            print(json.dumps(stan.get("dns_records"), indent=2, ensure_ascii=False))

    nadawcy = {s["email"]: s for s in wolaj("GET", "/senders").get("senders") or []}
    krok(f"nadawca {NADAWCA['email']}", NADAWCA["email"] in nadawcy, "/senders", NADAWCA)

    # Szablon wymaga potwierdzonego nadawcy, więc wchodzi dopiero przy następnym przebiegu.
    if nadawcy.get(NADAWCA["email"], {}).get("active"):
        szablony = wolaj("GET", "/smtp/templates?limit=50").get("templates") or []
        krok(f"szablon {SZABLON}", any(s["name"] == SZABLON for s in szablony), "/smtp/templates",
             {"sender": NADAWCA, "templateName": SZABLON, "subject": "Potwierdź zapis", "htmlContent": TRESC,
              "tag": "optin", "isActive": True})
    else:
        print("CZEKA   szablon: najpierw nadawca musi być potwierdzony")


main()
