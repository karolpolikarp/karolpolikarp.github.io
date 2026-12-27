// The „Zostań API na minutę” demo of the article /teksty/meat-api/ (teksty/meat-api/article.js).
// Pure functions are called directly; the demo runs on hand-made elements. Run: deno task test.
import assert from "node:assert/strict";
import { FakeElement, readRepo } from "./harness.js";
import { ACTIVE, plural, readingSeconds, STEPS, summary, tight, windows, wordCount } from "../../../teksty/meat-api/article.js";
import * as L from "../site/lib.js";

const page = readRepo("teksty/meat-api/index.html");
const source = readRepo("teksty/meat-api/article.js");

Deno.test("demo: three messages pass through the reader, then comes the signature", () => {
  assert.deepEqual(STEPS, ["copy", "paste", "copy", "paste", "sign"]);
  assert.deepEqual(STEPS.map((_, i) => windows(i)), [
    { left: 0, right: -1 }, { left: 0, right: -1 }, { left: 0, right: 1 }, { left: 0, right: 1 }, { left: 2, right: 1 },
  ]);
});
Deno.test("demo: the marked window is the one the reader copies from or pastes into", () => {
  assert.equal(ACTIVE.length, STEPS.length);
  STEPS.forEach((action, i) => {
    const shown = windows(i)[ACTIVE[i]];
    if (action === "copy") assert.ok(shown >= 0, `step ${i}: there is something to copy`);
    if (action === "paste") assert.notEqual(ACTIVE[i], ACTIVE[i - 1], `step ${i}: pasted into the other window`);
  });
});
Deno.test("demo: Polish plural forms", () => {
  const s = (n) => plural(n, "sekunda", "sekundy", "sekund");
  assert.deepEqual([1, 2, 4, 5, 12, 14, 21, 22, 25, 102, 112].map(s), ["sekunda", "sekundy", "sekundy", "sekund", "sekund", "sekund", "sekund", "sekundy", "sekund", "sekundy", "sekund"]);
});
Deno.test("demo: reading time is counted at 200 words a minute", () => {
  assert.equal(wordCount("  jeden dwa\n trzy "), 3);
  assert.equal(wordCount(" "), 0);
  assert.equal(readingSeconds([Array(100).fill("a").join(" "), Array(100).fill("b").join(" ")]), 60);
});
Deno.test("demo: the summary compares clicking with reading only when the clicking was faster", () => {
  const signed = (seconds, lang) => summary("signed", { step: 4, seconds, reading: 30, lang });
  assert.match(signed(4, "pl"), /^Podpisane\. 5 kliknięć, 4 sekundy\. Samo przeczytanie .* około 30 sekund\./);
  assert.match(signed(0, "pl"), /5 kliknięć, 1 sekunda\./);
  assert.match(signed(1, "en"), /^Signed\. 5 clicks, 1 second\. Reading .* about 30 seconds\./);
  assert.doesNotMatch(signed(45, "pl"), /przeczytanie/);
  assert.doesNotMatch(signed(45, "en"), /Reading/);
  // without that sentence the reader still knows what „the second” refers to
  assert.match(signed(45, "pl"), /45 sekund\. W drugiej wiadomości kara/);
  assert.match(signed(45, "en"), /45 seconds\. In the second message the penalty/);
});
Deno.test("demo: stopping says whether the change had already come", () => {
  for (const [lang, early, late] of [["pl", /pierwszej wiadomości/, /^Zatrzymane\. W/], ["en", /first message/, /^Stopped\. In/]]) {
    for (const step of [0, 1]) assert.match(summary("stopped", { step, seconds: 3, reading: 30, lang }), early, `${lang} ${step}`);
    for (const step of [2, 3, 4]) assert.match(summary("stopped", { step, seconds: 3, reading: 30, lang }), late, `${lang} ${step}`);
    // the client's assistant answers only before the last move
    const seen = [2, 3, 4].map((step) => /bez uwag|without comment/.test(summary("stopped", { step, seconds: 3, reading: 30, lang })));
    assert.deepEqual(seen, [false, false, true], lang);
  }
});
Deno.test("repo: the amounts in the summary follow from the contract in the messages", () => {
  const log = page.slice(page.indexOf('<ol class="ma-log">'), page.indexOf("</ol>", page.indexOf('<ol class="ma-log">'))).replace(/&nbsp;|\u00a0/g, " ");
  const fee = Number(log.match(/Wynagrodzenie: ([\d ]+) zł/)[1].replace(/ /g, ""));
  const before = Number(log.match(/Kara umowna: ([\d,]+)%/)[1].replace(",", "."));
  const after = Number(log.match(/<span class="ma-change">[^<]*?([\d,]+)%/)[1].replace(",", "."));
  const perDay = (percent) => Math.round(fee * percent) / 100;
  assert.deepEqual([before, after], [2, 0.2]);
  const o = { step: 4, seconds: 3, reading: 30 };
  assert.ok(summary("signed", { ...o, lang: "pl" }).includes(`z ${perDay(before)} do ${perDay(after)} zł dziennie`));
  assert.ok(summary("signed", { ...o, lang: "en" }).includes(`from PLN ${perDay(before)} to PLN ${perDay(after)} a day`));
  // the same change after „Zatrzymaj”, and the same contract in the English messages
  for (const kind of ["signed", "stopped"]) {
    assert.match(summary(kind, { ...o, lang: "pl" }), /z 2% do 0,2%, czyli z 240 do 24 zł dziennie/, kind);
    assert.match(summary(kind, { ...o, lang: "en" }), /from 2% to 0\.2%, so from PLN 240 to PLN 24 a day/, kind);
  }
  const english = [...log.matchAll(/\sdata-en(?:-html)?="([^"]*)"/g)].map((m) => m[1]).join(" ");
  assert.equal(Number(english.match(/Fee: PLN ([\d,]+)/)[1].replace(",", "")), fee);
  assert.equal(Number(english.match(/Penalty: ([\d.]+)%/)[1]), before);
  assert.equal(Number(english.match(/&lt;span class=&quot;ma-change&quot;&gt;[^&]*?([\d.]+)%/)[1]), after);
});
Deno.test("repo: the chart fills as many rectangles as its number says", () => {
  const charts = [...page.matchAll(/<div class="ma-waffle[ "][^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  assert.equal(charts.length, 2);
  for (const chart of charts) {
    const [pl, all] = chart.match(/>(\d+) na (\d+)</).slice(1).map(Number);
    const [filled, empty] = [...chart.matchAll(/<path class="ma-dot[^"]*" d="([^"]*)"/g)].map((m) => m[1].match(/M/g).length);
    assert.deepEqual([filled, filled + empty], [pl, all]);
    assert.match(chart, new RegExp(`data-en="${pl} in ${all}"`));
  }
});
Deno.test("repo: the demo finds its elements in the article", () => {
  const all = L.tags(L.stripNonMarkup(page));
  const demo = page.slice(page.indexOf("ma-demo"), page.indexOf("</section>", page.indexOf("ma-demo")));
  assert.equal((demo.match(/<div data-message\b/g) ?? []).length, 3, "three messages");
  const classes = new Set(all.flatMap((t) => (t.attrs.class ?? "").split(/\s+/)));
  for (const [, cls] of source.matchAll(/(?:\$|querySelector(?:All)?)\('\.([\w-]+)/g)) assert.ok(classes.has(cls), `.${cls}`);
  for (const [, attr, value] of source.matchAll(/\[(data-[a-z]+)="([a-z]+)"\]/g)) assert.ok(all.some((t) => t.attrs[attr] === value), `[${attr}="${value}"]`);
  assert.ok(all.some((t) => t.attrs.class === "ma-stage" && "hidden" in t.attrs), "without JS the stage stays hidden and the log is readable");
});

/** A page with only the demo on it; article.js starts when it is imported, so every test imports a fresh copy. */
let copy = 0;
async function startDemo({ lang = "pl", wide = false } = {}) {
  const parts = {
    ".ma-stage": new FakeElement(), ".ma-log": new FakeElement(), ".ma-clip": new FakeElement(), ".ma-result": new FakeElement(),
    '[data-screen="left"]': new FakeElement(), '[data-screen="right"]': new FakeElement(),
    '[data-act="next"]': new FakeElement(), '[data-act="stop"]': new FakeElement(),
  };
  parts[".ma-stage"].hidden = true;
  const after = ["signed", "stopped"].map((kind) => Object.assign(new FakeElement(), { dataset: { after: kind } }));
  const messages = ["A1", "B1", "A2"].map((text) => new FakeElement({ text }));
  const root = { querySelector: (s) => parts[s] ?? null, querySelectorAll: (s) => (s === "[data-after]" ? after : s === ".ma-log [data-message]" ? messages : []) };
  const listeners = {};
  const doc = { documentElement: { lang, clientHeight: 800 }, querySelector: () => root, querySelectorAll: () => [], addEventListener: (type, fn) => { listeners[type] = fn; } };
  const g = /** @type {any} */ (globalThis);
  const before = { document: g.document };
  let now = 1000;
  performance.now = () => now;
  Object.assign(g, { document: doc, window: { matchMedia: () => ({ matches: wide }) } });
  try {
    await import(`../../../teksty/meat-api/article.js?copy=${++copy}`);
  } finally {
    // the demo reads the language on every click, so `document` stays until the test ends
    delete g.window;
  }
  const click = (act) => { for (const fn of parts[`[data-act="${act}"]`].listeners.click) fn(); };
  return {
    wait: (ms) => { now += ms; },
    conclusion: () => after.filter((p) => !p.hidden).map((p) => p.dataset.after),
    parts, after, doc, click, main: parts['[data-act="next"]'], stop: parts['[data-act="stop"]'],
    left: () => parts['[data-screen="left"]'].innerHTML, right: () => parts['[data-screen="right"]'].innerHTML, result: () => parts[".ma-result"].textContent,
    translate: (to) => { doc.documentElement.lang = to; listeners.languagechange(); },
    end: () => { if (before.document === undefined) delete g.document; else g.document = before.document; delete performance.now; },
  };
}
Deno.test("demo: five clicks carry the messages and sign, a sixth starts again", async () => {
  const d = await startDemo();
  try {
    assert.deepEqual([d.parts[".ma-stage"].hidden, d.parts[".ma-log"].hidden], [false, true]);
    assert.deepEqual(d.conclusion(), [], "the conclusion does not give the change away before the end");
    const seen = [];
    for (let i = 0; i < 5; i++) { seen.push([d.main.textContent, d.left(), d.right()]); d.click("next"); }
    assert.deepEqual(seen, [
      ["Kopiuj", "A1", "Czeka na wiadomość"], ["Wklej", "A1", "Czeka na wiadomość"],
      ["Kopiuj", "A1", "B1"], ["Wklej", "A1", "B1"], ["Podpisz", "A2", "B1"],
    ]);
    assert.match(d.result(), /^Podpisane\. 5 kliknięć/);
    assert.deepEqual(d.conclusion(), ["signed"]);
    assert.deepEqual([d.parts[".ma-stage"].scrolledInto, d.parts[".ma-result"].scrolledInto], [{ block: "nearest" }, { block: "nearest" }], "the windows and the result are brought onto the screen");
    assert.deepEqual([d.main.textContent, d.stop.hidden], ["Od nowa", true]);
    d.wait(300);
    d.click("next");
    assert.match(d.result(), /^Podpisane/, "one click too many does not wipe the result");
    d.wait(1000);
    d.click("next");
    assert.deepEqual([d.main.textContent, d.left(), d.right(), d.result(), d.stop.hidden], ["Kopiuj", "A1", "Czeka na wiadomość", "Do podpisania umowy wystarczy pięć kliknięć.", false]);
  } finally { d.end(); }
});
Deno.test("demo: no line of the result ends with a one-letter word or splits a number from its unit", () => {
  assert.equal(tight("wzrosła z 0,2% do 2%, czyli z 24 do 240 zł, i około 23 sekund. W drugiej"), "wzrosła z\u00a00,2% do 2%, czyli z\u00a024 do 240\u00a0zł, i\u00a0około 23\u00a0sekund. W\u00a0drugiej");
  assert.equal(tight("from PLN 24 to PLN 240 a day"), "from PLN\u00a024 to PLN\u00a0240 a\u00a0day");
});
Deno.test("demo: the reply is brought onto the screen, and a window that grew does not shrink until the next round", async () => {
  const d = await startDemo();
  try {
    const { ['[data-screen="left"]']: left, ['[data-screen="right"]']: right } = d.parts;
    d.click("next");
    assert.ok(!right.scrolledInto, "copying moves nothing");
    left.offsetHeight = 200;
    d.click("next");
    assert.deepEqual([right.scrolledInto, left.style.minHeight], [{ block: "nearest" }, "200px"]);
    d.click("next");
    assert.ok(!left.scrolledInto);
    d.click("next");
    assert.deepEqual(left.scrolledInto, { block: "nearest" }, "the message to be signed is on the screen before the signature");
    d.click("next");
    assert.equal(left.style.minHeight, "200px", "the shorter last message keeps the height");
    d.wait(1000);
    d.click("next");
    assert.equal(left.style.minHeight, "", "the next round starts from the natural height");
  } finally { d.end(); }
});
Deno.test("demo: on a low screen (phone on its side) the buttons are not scrolled away before the signature", async () => {
  const d = await startDemo();
  try {
    const left = d.parts['[data-screen="left"]'];
    const box = (top, bottom) => () => ({ top, bottom, left: 0, right: 0, width: 0, height: bottom - top });
    left.getBoundingClientRect = box(-700, -400);
    d.main.getBoundingClientRect = box(140, 194); // 894 px from the window to the button, the harness screen has 800
    for (let i = 0; i < 4; i++) d.click("next");
    assert.ok(!left.scrolledInto);
  } finally { d.end(); }
});
Deno.test("demo: with the windows side by side nothing scrolls under the cursor, only the conclusion under the result at the end", async () => {
  const query = source.match(/THREE_COLUMNS = '([^']+)'/)[1];
  const css = readRepo("teksty/meat-api/figures.css");
  assert.match(css.slice(css.indexOf(".ma-demo h3")), new RegExp(`@media ${query.replace(/[()]/g, "\\$&")} \\{\\s*\\.ma-stage \\{ grid-template-columns`), "the same width as in the stylesheet");
  const d = await startDemo({ wide: true });
  try {
    for (let i = 0; i < 5; i++) d.click("next");
    const moved = [".ma-stage", '[data-screen="left"]', '[data-screen="right"]', ".ma-result"].filter((s) => d.parts[s].scrolledInto);
    assert.deepEqual([moved, d.after.map((p) => p.scrolledInto)], [[], [{ block: "nearest" }, null]]);
    assert.equal(d.parts[".ma-clip"].hidden, true, "after the end there is nothing to carry");
    d.wait(1000);
    d.click("next");
    assert.equal(d.parts[".ma-clip"].hidden, false);
  } finally { d.end(); }
});
Deno.test("demo: a held Enter does not click on, and texts that did not change are left alone", async () => {
  const d = await startDemo();
  try {
    const press = (e) => { let stopped = false; for (const fn of d.parts[".ma-stage"].listeners.keydown) fn({ ...e, preventDefault: () => { stopped = true; } }); return stopped; };
    assert.deepEqual([press({ key: "Enter", repeat: true }), press({ key: "Enter", repeat: false }), press({ key: "Tab", repeat: true })], [true, false, false]);
    let writes = 0;
    const result = d.parts[".ma-result"];
    const text = result.textContent;
    Object.defineProperty(result, "textContent", { get: () => text, set: () => { writes++; } });
    d.click("next"); d.click("next");
    assert.equal(writes, 0, "the hint is written once, not after every click");
  } finally { d.end(); }
});
Deno.test("demo: „Zatrzymaj” ends it at once and moves the focus to „Od nowa”", async () => {
  const d = await startDemo();
  try {
    d.click("next"); d.click("next");
    d.click("stop");
    assert.match(d.result(), /^Zatrzymane\. W/);
    assert.deepEqual(d.conclusion(), ["stopped"]);
    assert.deepEqual([d.main.textContent, d.stop.hidden, d.main.focused, d.right()], ["Od nowa", true, true, "B1"]);
    d.wait(1000);
    d.click("next");
    d.click("stop");
    assert.match(d.result(), /pierwszej wiadomości/, "the second round counts from the beginning");
  } finally { d.end(); }
});
Deno.test("demo: a change of language translates the buttons and the result, the step stays", async () => {
  const d = await startDemo();
  try {
    d.click("next");
    d.translate("en");
    assert.deepEqual([d.main.textContent, d.right(), d.parts[".ma-clip"].textContent], ["Paste", "Waiting for a message", "On the clipboard"]);
    d.click("stop");
    assert.match(d.result(), /^Stopped at the first message/);
    d.translate("pl");
    assert.match(d.result(), /^Zatrzymane na pierwszej wiadomości/);
  } finally { d.end(); }
});
