// Pomiar strony: która podstrona jest otwarta, jak długo, jak daleko przewinięta i co kliknięto.
//
// Czego tu nie ma: plików cookie, zapisu na urządzeniu (localStorage, sessionStorage), tekstu z ekranu,
// wartości pól formularzy i adresu IP w zapisie. Numer odsłony jest losowy i żyje tylko w pamięci karty,
// więc druga podstrona to nowa, niepowiązana odsłona. Przeglądarka, która prosi o brak śledzenia
// (Global Privacy Control albo Do Not Track), nie wysyła niczego. Robot, który przedstawia się z nazwy, też nie.
//
// Dane idą do tego samego serwera pomiaru co gra „Ostatni gasi światło” (ogs.karolwilczynski.com/api/dane,
// repo karmaul, packages/swiatlo). Lista zdarzeń i ich kształt muszą się zgadzać z ZDARZENIA_STRONY
// w packages/swiatlo/src/pomiar/zdarzenia.ts: czego tam nie ma, tego serwer nie przyjmie.
// Odczyt: w repo karmaul `node packages/swiatlo/scripts/zywo.mjs` i `scripts/dane.mjs 7 --strona kw`.
(function (okno) {
  "use strict";

  const ADRES = "https://ogs.karolwilczynski.com/api/dane";
  const HOSTY = ["karolwilczynski.com", "www.karolwilczynski.com"];
  /** Pierwsza paczka idzie szybko, bo wiele odsłon trwa kilka sekund; następne co pół minuty. */
  const PIERWSZA_MS = 4000;
  const NASTEPNE_MS = 30000;
  /** Po tylu milisekundach ciszy widoczna karta wysyła znak życia. */
  const PULS_MS = 120000;
  /** Kto nie ruszał strony dłużej, ten znaku życia nie wysyła (karta zostawiona na noc). */
  const BEZCZYNNY_MS = 600000;
  const NAJWIECEJ_W_PACZCE = 40;
  const NAJWIECEJ_W_ODSLONIE = 400;
  const PROGI = [25, 50, 75, 100];

  // ---- czyste funkcje (sprawdzane w .github/checks/js/pomiar_test.js) ----

  /** Tylko małe litery, cyfry i kilka znaków: nic, co mogłoby być czyimś tekstem. */
  function czysc(v, wzor, dlugosc) {
    return String(v).toLowerCase().replace(wzor, "-").replace(/-{2,}/g, "-").replace(/^-+|-+$/g, "").slice(0, dlugosc);
  }

  /** Adres podstrony bez parametrów; dziwny adres zostaje jako strona główna. */
  function sciezka(v) {
    const s = String(v).split(/[?#]/)[0].toLowerCase();
    return /^\/[a-z0-9/._-]{0,80}$/.test(s) ? s : "/";
  }

  /** Znacznik z linku: ?z=linkedin albo zwykłe ?utm_source=linkedin. */
  function zrodlo(szukaj) {
    const m = /[?&](?:z|utm_source)=([^&#]*)/.exec(String(szukaj));
    let v = "";
    try {
      v = m ? decodeURIComponent(m[1]) : "";
    } catch (_e) {
      v = "";
    }
    return v.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24);
  }

  /** Domena strony, z której ktoś przyszedł; pusta przy przejściu między własnymi podstronami. */
  function odsylacz(ref, wlasny) {
    const m = /^https?:\/\/([^/:?#]+)/i.exec(String(ref));
    const host = m ? m[1].toLowerCase() : "";
    return host === wlasny || HOSTY.indexOf(host) >= 0 || !/^[a-z0-9.-]{1,60}$/.test(host) ? "" : host;
  }

  /** Rodzina przeglądarki i systemu, bez numerów wersji. `dotyk` odróżnia iPada od Maca. */
  function kto(ua, dotyk) {
    const przegladarki = [
      [/Messenger|FB_IAB\/MESSENGER|FBAN\/Messenger/i, "messenger"], [/Instagram/i, "instagram"], [/FBAN|FBAV|FB_IAB/i, "facebook"],
      [/LinkedInApp/i, "linkedin"], [/TikTok|musical_ly|BytedanceWebview/i, "tiktok"],
      [/SamsungBrowser/i, "samsung"], [/Edg(?:e|A|iOS)?\//, "edge"], [/OPR\/|Opera/i, "opera"], [/Firefox\/|FxiOS/i, "firefox"],
      [/Chrome\/|CriOS|Chromium/i, "chrome"], [/Safari\//i, "safari"],
    ];
    let p = "inna";
    for (let i = 0; i < przegladarki.length; i++) {
      if (przegladarki[i][0].test(ua)) {
        p = przegladarki[i][1];
        break;
      }
    }
    const s = /Android/i.test(ua) ? "android"
      : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && dotyk) ? "ios"
      : /Windows/i.test(ua) ? "windows"
      : /Macintosh|Mac OS X/i.test(ua) ? "mac"
      : /Linux|CrOS|X11/i.test(ua) ? "linux" : "inny";
    return p + "/" + s;
  }

  /** Dokąd prowadzi odnośnik: własna podstrona, kotwica, cudza domena (bez reszty adresu), poczta albo telefon. */
  function celOdnosnika(href, strona) {
    const h = String(href || "");
    if (/^mailto:/i.test(h)) return "mailto";
    if (/^tel:/i.test(h)) return "tel";
    const kotwica = (/#[^#]*$/.exec(h) || [""])[0];
    const bez = h.split(/[?#]/)[0];
    const m = /^(?:https?:)?\/\/([^/:]+)(?::\d+)?(.*)$/i.exec(bez);
    if (m && HOSTY.indexOf(m[1].toLowerCase()) < 0) return czysc(m[1], /[^a-z0-9.-]+/g, 60);
    let droga = m ? m[2] || "/" : bez;
    if (!droga) return czysc(kotwica, /[^a-z0-9#._-]+/g, 60) || "#"; // sama kotwica albo pusty adres
    if (droga.charAt(0) !== "/") droga = strona.replace(/[^/]*$/, "") + droga;
    return czysc(droga + kotwica, /[^a-z0-9/#._-]+/g, 60) || "/";
  }

  /**
   * Nazwa klikniętego miejsca: rodzaj elementu, to, co wpisano w kodzie strony (adres odnośnika, id, klasa),
   * i sekcja. Nigdy tekst z ekranu ani wartość pola.
   */
  function nazwaMiejsca(cel, strona) {
    let sekcja = "";
    let nazwa = "";
    for (let e = cel; e && e.tagName; e = e.parentElement) {
      const tag = e.tagName.toUpperCase();
      if (!nazwa) {
        const jawna = e.getAttribute("data-pomiar");
        if (jawna) nazwa = "b:" + czysc(jawna, /[^a-z0-9._-]+/g, 40);
        else if (tag === "A") nazwa = "a:" + celOdnosnika(e.getAttribute("href"), strona);
        else if (tag === "BUTTON" || tag === "SUMMARY" || e.getAttribute("role") === "button") {
          nazwa = "b:" + (czysc(e.id || e.getAttribute("aria-controls") || String(e.getAttribute("class") || "").split(/\s+/)[0] || tag, /[^a-z0-9._-]+/g, 40) || "przycisk");
        } else if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
          nazwa = "pole:" + (czysc(e.getAttribute("name") || e.id || e.getAttribute("type") || tag, /[^a-z0-9._-]+/g, 40) || "pole");
        } else if (tag === "LABEL" && e.getAttribute("for")) return null; // przeglądarka sama kliknie pole
      }
      if (!sekcja) {
        if ((tag === "SECTION" || tag === "ARTICLE" || tag === "ASIDE" || tag === "DIALOG") && e.id) sekcja = czysc(e.id, /[^a-z0-9._-]+/g, 24);
        else if (tag === "NAV" || tag === "HEADER" || tag === "FOOTER") sekcja = tag.toLowerCase();
      }
    }
    return ((nazwa || "inne") + (sekcja ? "@" + sekcja : "")).slice(0, 90);
  }

  /** Progi przewinięcia, które właśnie zostały przekroczone. */
  function noweProgi(dol, wysokosc, najdalej) {
    const procent = wysokosc > 0 ? Math.min(100, Math.floor((100 * dol) / wysokosc + 0.5)) : 100;
    return PROGI.filter(function (p) { return p > najdalej && procent >= p; });
  }

  /** Rodzaj błędu i miejsce w pliku, bez treści komunikatu. */
  function opisAwarii(nazwa, plik, wiersz, kolumna) {
    const rodzaj = String(nazwa || "").replace(/[^A-Za-z]/g, "").slice(0, 30) || "Error";
    const ostatni = String(plik || "").split(/[?#]/)[0].split("/").pop() || "";
    const liczba = function (n) { return Math.min(9999999, Math.max(0, n | 0)); };
    return rodzaj + "@" + ostatni.replace(/[^\w.-]/g, "").slice(0, 60) + ":" + liczba(wiersz) + ":" + liczba(kolumna);
  }

  if (okno.__POMIAR_TEST__) {
    okno.__POMIAR_TEST__ = { sciezka: sciezka, zrodlo: zrodlo, odsylacz: odsylacz, kto: kto, celOdnosnika: celOdnosnika, nazwaMiejsca: nazwaMiejsca, noweProgi: noweProgi, opisAwarii: opisAwarii };
    return;
  }

  // ---- strona ----

  const dok = okno.document;
  const nav = okno.navigator;
  if (!dok || !nav || HOSTY.indexOf(okno.location.hostname) < 0) return; // kopia lokalna i podglądy nie liczą się do ruchu
  if (nav.webdriver || nav.globalPrivacyControl === true || nav.doNotTrack === "1") return;
  if (/bot\b|crawl|spider|slurp|headless|lighthouse/i.test(nav.userAgent)) return; // ten sam wzór co w klient/pomiar.js w repo statystyki

  const start = okno.performance && okno.performance.timeOrigin ? okno.performance.timeOrigin : Date.now();
  const teraz = function () { return Date.now() - start; };
  const sek = function () { return Math.max(0, Math.round(teraz() / 1000)); };
  const bajty = new Uint8Array(8);
  okno.crypto.getRandomValues(bajty);
  const numer = Array.prototype.map.call(bajty, function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join("");
  const strona = sciezka(okno.location.pathname);
  const dotyk = nav.maxTouchPoints > 1;
  const gruby = okno.matchMedia && okno.matchMedia("(pointer: coarse)").matches;
  const odslona = {
    w: numer,
    j: /^en/i.test(dok.documentElement.lang) ? "en" : "pl",
    u: !gruby ? "komputer" : Math.min(okno.screen.width, okno.screen.height) < 600 ? "telefon" : "tablet",
    z: zrodlo(okno.location.search),
    o: odsylacz(dok.referrer, okno.location.hostname),
    p: 0,
    s: "kw",
    sc: strona,
  };

  let kolejka = [];
  let nr = 0;
  let wyslano = false;
  let ostatnio = 0;
  let zegar = null;
  let ruch = teraz();
  let najdalej = 0;
  let awarii = 0;

  function oproznij() {
    if (zegar !== null) okno.clearTimeout(zegar);
    zegar = null;
    if (wyslano && kolejka.length === 0) return;
    const tresc = JSON.stringify({ w: odslona.w, j: odslona.j, u: odslona.u, z: odslona.z, o: odslona.o, p: 0, s: "kw", sc: odslona.sc, e: kolejka, t: sek() });
    kolejka = [];
    wyslano = true;
    ostatnio = teraz();
    try {
      // tekst bez własnych nagłówków to „proste” żądanie: przeglądarka nie pyta serwera o zgodę przed wysyłką
      if (!nav.sendBeacon || !nav.sendBeacon(ADRES, tresc)) {
        okno.fetch(ADRES, { method: "POST", body: tresc, keepalive: true, mode: "no-cors", credentials: "omit" }).catch(function () {});
      }
    } catch (_e) {
      // pomiar nie może przeszkodzić stronie
    }
  }

  function zaplanuj() {
    if (zegar === null) zegar = okno.setTimeout(oproznij, wyslano ? NASTEPNE_MS : PIERWSZA_MS);
  }

  function zapisz(co, szczegol, ile) {
    if (nr >= NAJWIECEJ_W_ODSLONIE) return;
    kolejka.push([++nr, sek(), co, szczegol || "", ile === undefined ? null : ile]);
    if (kolejka.length >= NAJWIECEJ_W_PACZCE) oproznij();
    else zaplanuj();
  }

  /** Powtórzone kliknięcie w to samo miejsce podnosi liczbę zamiast dokładać wiersz. */
  function dolicz(co, szczegol) {
    for (let i = 0; i < kolejka.length; i++) {
      if (kolejka[i][2] === co && kolejka[i][3] === szczegol) {
        kolejka[i][4] = Math.min(999, kolejka[i][4] + 1);
        return;
      }
    }
    zapisz(co, szczegol, 1);
  }

  function przewiniecie() {
    const el = dok.documentElement;
    const progi = noweProgi((okno.scrollY || el.scrollTop || 0) + okno.innerHeight, Math.max(el.scrollHeight, dok.body ? dok.body.scrollHeight : 0), najdalej);
    for (let i = 0; i < progi.length; i++) {
      najdalej = progi[i];
      zapisz("przewinal", "", najdalej);
    }
  }

  zapisz("kto", kto(nav.userAgent, dotyk), Math.min(20000, Math.max(0, Math.round(okno.innerWidth))));
  zaplanuj();

  dok.addEventListener("click", function (z) {
    ruch = teraz();
    const nazwa = nazwaMiejsca(z.target, strona);
    if (nazwa) dolicz("klik", nazwa);
    // odnośnik zaraz zabierze kartę gdzie indziej: kliknięcie musi wyjść, zanim strona zniknie
    if (nazwa && nazwa.indexOf("a:") === 0) oproznij();
  }, true);
  dok.addEventListener("keydown", function () { ruch = teraz(); }, true);
  let czekaPrzewiniecie = false;
  okno.addEventListener("scroll", function () {
    ruch = teraz();
    if (czekaPrzewiniecie) return;
    czekaPrzewiniecie = true;
    okno.setTimeout(function () {
      czekaPrzewiniecie = false;
      przewiniecie();
    }, 250);
  }, { passive: true });
  okno.addEventListener("load", function () { okno.setTimeout(przewiniecie, 500); });
  dok.addEventListener("visibilitychange", function () {
    zapisz(dok.hidden ? "schowana" : "wraca", "");
    oproznij();
  });
  okno.addEventListener("pagehide", oproznij);
  okno.addEventListener("error", function (z) {
    if (awarii++ >= 5) return;
    zapisz("awaria", opisAwarii(z.error && z.error.name, z.filename, z.lineno, z.colno));
  });
  okno.setInterval(function () {
    if (dok.hidden || teraz() - ruch > BEZCZYNNY_MS || teraz() - ostatnio < PULS_MS) return;
    zapisz("puls", "");
    oproznij();
  }, 30000);
})(globalThis);
