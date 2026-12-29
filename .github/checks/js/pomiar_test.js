// Tests for pomiar.js (visit measurement). Run: deno task test
//
// The server that receives the data lives in another repo (karmaul, packages/swiatlo). It drops every event
// that does not fit its list, so the patterns below are a copy of ZDARZENIA_STRONY and SCIEZKA from
// packages/swiatlo/src/pomiar/zdarzenia.ts. Change them only together with that file.
import assert from "node:assert/strict";
import { readRepo } from "./harness.js";

const KLIK = /^[a-z0-9:/._#@-]{1,90}$/;
const KTO = /^(?:chrome|safari|firefox|edge|samsung|opera|facebook|messenger|instagram|linkedin|tiktok|inna)\/(?:android|ios|windows|mac|linux|inny)$/;
const AWARIA = /^[A-Za-z]{1,30}@[\w.-]{0,60}:\d{1,7}:\d{1,7}$/;
const SCIEZKA = /^\/[a-z0-9/._-]{0,80}$/;
const ZDARZENIA = new Set(["klik", "przewinal", "schowana", "wraca", "puls", "kto", "awaria"]);

const kod = readRepo("pomiar.js");
const ROOT = new URL("../../../", import.meta.url);

/** Pure helpers of pomiar.js, taken through its test hook. */
function helpers() {
  const okno = { __POMIAR_TEST__: true };
  new Function("globalThis", kod)(okno);
  return okno.__POMIAR_TEST__;
}

/** Element with what the page's code knows about it. No text: names must never come from text. */
function el(tag, attrs = {}, parent = null) {
  return { tagName: tag, id: attrs.id ?? "", parentElement: parent, getAttribute: (n) => attrs[n] ?? null };
}

/** A fake browser on the production host; collects what pomiar.js sends. */
function browser({ host = "karolwilczynski.com", path = "/case/zorza/", search = "", referrer = "", nav = {}, lang = "pl" } = {}) {
  const sent = [];
  const listeners = { document: {}, window: {} };
  const timers = [];
  let now = 1_000_000;
  const dok = {
    documentElement: { lang, scrollTop: 0, scrollHeight: 4000 },
    body: { scrollHeight: 4000 },
    referrer,
    hidden: false,
    addEventListener: (t, f) => (listeners.document[t] ??= []).push(f),
  };
  const okno = {
    document: dok,
    navigator: { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36", maxTouchPoints: 0, sendBeacon: (url, body) => (sent.push({ url, body: JSON.parse(body) }), true), ...nav },
    location: { hostname: host, pathname: path, search },
    performance: { timeOrigin: now },
    crypto: { getRandomValues: (a) => a.fill(171) },
    matchMedia: () => ({ matches: false }),
    screen: { width: 1440, height: 900 },
    innerWidth: 1440,
    innerHeight: 900,
    scrollY: 0,
    addEventListener: (t, f) => (listeners.window[t] ??= []).push(f),
    setTimeout: (f, ms) => (timers.push({ f, at: now + ms }), timers.length),
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].f = null; },
    setInterval: (f, ms) => (timers.push({ f, at: now + ms, every: ms }), timers.length),
    fetch: () => Promise.resolve(),
  };
  const realNow = Date.now;
  const run = (fn) => {
    Date.now = () => now;
    try {
      return fn();
    } finally {
      Date.now = realNow;
    }
  };
  run(() => new Function("globalThis", kod)(okno));
  return {
    sent,
    okno,
    dok,
    fire: (where, type, event = {}) => run(() => (listeners[where][type] ?? []).forEach((f) => f(event))),
    /** Move the clock and run the timers that came due, in order. */
    advance(ms) {
      const end = now + ms;
      run(() => {
        for (;;) {
          const due = timers.filter((t) => t.f && t.at <= end).sort((a, b) => a.at - b.at)[0];
          if (!due) break;
          now = Math.max(now, due.at);
          const f = due.f;
          if (due.every) due.at += due.every;
          else due.f = null;
          f();
        }
        now = end;
      });
    },
    events: () => sent.flatMap((s) => s.body.e),
  };
}

Deno.test("pomiar: a click is named from the page's code, never from its text", () => {
  const h = helpers();
  const section = el("SECTION", { id: "projekty" }, el("MAIN", {}, el("BODY")));
  const name = (e, strona = "/") => h.nazwaMiejsca(e, strona);
  assert.equal(name(el("A", { href: "/case/zorza/" }, section)), "a:/case/zorza/@projekty");
  assert.equal(name(el("SPAN", {}, el("A", { href: "https://github.com/karolpolikarp/parawan?tab=readme#x" }, section))), "a:github.com@projekty");
  assert.equal(name(el("A", { href: "https://karolwilczynski.com/teksty/?utm=1#dane" }, el("FOOTER", {}, el("BODY")))), "a:/teksty/#dane@footer");
  assert.equal(name(el("A", { href: "#kontakt" }, el("NAV", {}, el("HEADER", {}, el("BODY"))))), "a:#kontakt@nav");
  assert.equal(name(el("A", { href: "meat-api/" }, section), "/teksty/"), "a:/teksty/meat-api/@projekty");
  assert.equal(name(el("A", { href: "mailto:ktos@example.com" }, section)), "a:mailto@projekty");
  assert.equal(name(el("A", { href: "#", id: "emailLink" }, section)), "a:#@projekty");
  assert.equal(name(el("BUTTON", { id: "themeToggle", class: "theme-toggle" }, el("NAV", {}, el("BODY")))), "b:themetoggle@nav");
  assert.equal(name(el("BUTTON", { class: "start-button big" }, el("FOOTER", {}, el("BODY")))), "b:start-button@footer");
  assert.equal(name(el("BUTTON", { "data-pomiar": "Zapis" }, section)), "b:zapis@projekty");
  assert.equal(name(el("INPUT", { name: "EMAIL", type: "email" }, el("FORM", {}, el("SECTION", { id: "zapis" }, el("BODY"))))), "pole:email@zapis");
  assert.equal(name(el("P", {}, section)), "inne@projekty");
  assert.equal(name(el("DIV", {}, el("BODY"))), "inne");
  assert.equal(name(el("LABEL", { for: "email" }, section)), null, "the browser clicks the field itself");
  for (const e of [el("A", { href: "/Żółć i spacje/?x=1" }, section), el("BUTTON", { id: "Ąę!!" }, section), el("A", { href: `https://${"a".repeat(200)}.pl/` }, section), el("A", {}, section)]) {
    assert.match(name(e), KLIK);
  }
});

Deno.test("pomiar: page address, source tag, referrer and browser family fit what the server accepts", () => {
  const h = helpers();
  assert.equal(h.sciezka("/Case/Zorza/?x=1#opis"), "/case/zorza/");
  assert.equal(h.sciezka("/coś dziwnego"), "/");
  assert.equal(h.sciezka(`/${"a".repeat(100)}`), "/");
  for (const p of ["/", "/teksty/meat-api/", "/case/urzednik-i-ai/index.html"]) assert.match(h.sciezka(p), SCIEZKA);
  assert.equal(h.zrodlo("?z=LinkedIn!&x=1"), "linkedin");
  assert.equal(h.zrodlo("?utm_source=hacker-news"), "hacker-news");
  assert.equal(h.zrodlo("?z=%E0%A4%A"), "");
  assert.equal(h.zrodlo(""), "");
  assert.equal(h.odsylacz("https://www.linkedin.com/feed/?x=1", "karolwilczynski.com"), "www.linkedin.com");
  assert.equal(h.odsylacz("https://karolwilczynski.com/teksty/", "karolwilczynski.com"), "");
  assert.equal(h.odsylacz("https://www.karolwilczynski.com/", "karolwilczynski.com"), "");
  assert.equal(h.odsylacz("", "karolwilczynski.com"), "");
  assert.equal(h.kto("Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.31", true), "linkedin/ios");
  assert.equal(h.kto("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Safari/605.1.15", false), "safari/mac");
  for (const ua of ["", "x", "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0"]) assert.match(h.kto(ua, false), KTO);
  assert.match(h.opisAwarii("TypeError", "https://karolwilczynski.com/script.js?v=69", 10, 5), AWARIA);
  assert.match(h.opisAwarii(undefined, undefined, NaN, 1e12), AWARIA);
});

Deno.test("pomiar: scroll depth is reported once per quarter", () => {
  const h = helpers();
  assert.deepEqual(h.noweProgi(900, 4000, 0), []);
  assert.deepEqual(h.noweProgi(2100, 4000, 0), [25, 50]);
  assert.deepEqual(h.noweProgi(2100, 4000, 50), []);
  assert.deepEqual(h.noweProgi(4000, 4000, 50), [75, 100]);
  assert.deepEqual(h.noweProgi(900, 800, 0), [25, 50, 75, 100], "a page shorter than the window is seen whole");
});

Deno.test("pomiar: one page view sends who, clicks, scroll depth and tab hiding, in the server's format", () => {
  const b = browser({ search: "?z=linkedin", referrer: "https://www.linkedin.com/feed/" });
  assert.equal(b.sent.length, 0, "nothing leaves before the first batch");
  b.advance(4000);
  assert.equal(b.sent.length, 1);
  const first = b.sent[0];
  assert.equal(first.url, "https://ogs.karolwilczynski.com/api/dane");
  assert.deepEqual({ ...first.body, e: undefined }, { w: "ab".repeat(8), j: "pl", u: "komputer", z: "linkedin", o: "www.linkedin.com", p: 0, s: "kw", sc: "/case/zorza/", e: undefined, t: 4 });
  assert.deepEqual(first.body.e, [[1, 0, "kto", "chrome/windows", 1440]]);

  const section = el("SECTION", { id: "opis" }, el("BODY"));
  b.advance(2000);
  b.fire("document", "click", { target: el("P", {}, section) });
  b.fire("document", "click", { target: el("P", {}, section) });
  b.okno.scrollY = 1300;
  b.fire("window", "scroll");
  b.advance(300);
  assert.equal(b.sent.length, 1, "background clicks and scrolling wait for the next batch");
  b.fire("document", "click", { target: el("A", { href: "https://zorza.karolwilczynski.com/" }, section) });
  assert.equal(b.sent.length, 2, "a link click leaves at once, the page may be gone a moment later");
  assert.deepEqual(b.sent[1].body.e, [[2, 6, "klik", "inne@opis", 2], [3, 6, "przewinal", "", 25], [4, 6, "przewinal", "", 50], [5, 6, "klik", "a:zorza.karolwilczynski.com@opis", 1]]);

  b.dok.hidden = true;
  b.fire("document", "visibilitychange");
  b.fire("window", "pagehide");
  assert.deepEqual(b.sent.slice(2).map((s) => s.body.e), [[[6, 6, "schowana", "", null]]]);
  for (const [, , co, szczegol] of b.events()) {
    assert.ok(ZDARZENIA.has(co), co);
    if (co === "klik") assert.match(szczegol, KLIK);
  }
  assert.ok(b.sent.every((s) => JSON.stringify(s.body).length < 8000 && s.body.e.length <= 60));
});

Deno.test("pomiar: a visible tab that stays quiet sends a sign of life, a forgotten one stops", () => {
  const b = browser();
  b.advance(4000);
  b.fire("document", "keydown");
  // the check runs every 30 s and waits for 2 minutes of silence since the last batch
  b.advance(146_000);
  assert.deepEqual(b.events().map((e) => e[2]), ["kto", "puls"]);
  b.advance(3_600_000);
  const pulses = b.events().filter((e) => e[2] === "puls").length;
  assert.ok(pulses >= 3 && pulses <= 6, `signs of life stop ten minutes after the last movement, got ${pulses}`);
});

Deno.test("pomiar: nothing is sent off the production host, under automation or when the browser asks not to be tracked", () => {
  for (const opts of [{ host: "localhost" }, { host: "karolwilczynski.com.example.org" }, { nav: { webdriver: true } }, { nav: { globalPrivacyControl: true } }, { nav: { doNotTrack: "1" } }]) {
    const b = browser(opts);
    b.fire("document", "click", { target: el("A", { href: "/" }, el("BODY")) });
    b.advance(60_000);
    assert.equal(b.sent.length, 0, JSON.stringify(opts));
  }
  assert.equal(browser({ host: "www.karolwilczynski.com" }).sent.length, 0);
});

Deno.test("pomiar: robots that give their name are not counted, people are", () => {
  const count = (userAgent) => {
    const b = browser({ nav: { userAgent } });
    b.advance(60_000);
    return b.sent.length;
  };
  for (const ua of [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/143.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse",
    "Mozilla/5.0 (compatible; Yahoo! Slurp; http://help.yahoo.com/help/us/ysearch/slurp)",
    "Baiduspider/2.0", "SomeCrawler/1.0",
  ]) assert.equal(count(ua), 0, ua);
  for (const ua of [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.31",
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
  ]) assert.ok(count(ua) > 0, ua);
});

Deno.test("pomiar: no cookies, no storage, no text from the page, no field values", () => {
  const code = kod.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const forbidden of [/\bcookie\b/i, /localStorage/, /sessionStorage/, /indexedDB/, /textContent/, /innerText/, /innerHTML/, /\.value\b/]) assert.doesNotMatch(code, forbidden);
});

Deno.test("pomiar: every page loads the same pomiar.js version and links to the privacy page, which describes it", () => {
  const pages = ["index.html", "teksty/index.html"];
  for (const dir of ["case", "teksty"]) {
    for (const e of Deno.readDirSync(new URL(`${dir}/`, ROOT))) {
      if (!e.isDirectory) continue;
      try {
        Deno.statSync(new URL(`${dir}/${e.name}/index.html`, ROOT));
        pages.push(`${dir}/${e.name}/index.html`);
      } catch {
        // an empty folder is not a page
      }
    }
  }
  const versions = new Set();
  for (const p of pages) {
    const html = readRepo(p);
    const tags = [...html.matchAll(/<script src="\/pomiar\.js\?v=(\d+)" defer><\/script>/g)];
    assert.equal(tags.length, 1, `${p}: pomiar.js tags`);
    versions.add(tags[0][1]);
    assert.match(html, /<a class="footer-privacy" href="\/prywatnosc\/" data-en="Privacy">Prywatność<\/a>/, `${p}: footer link`);
  }
  assert.equal(versions.size, 1, `pomiar.js ?v= differs: ${[...versions]}`);
  const privacy = readRepo("prywatnosc/index.html");
  for (const must of ["nie używa plików cookie", "kliknięcia", "jak daleko przewinięto", "Global Privacy Control", "błędy skryptów", "kopię na własnych urządzeniach", "uses no cookies", "clicks:", "how far the page was scrolled", "errors in the page's scripts", "copy of it on his own devices"]) assert.ok(privacy.includes(must), must);
});
