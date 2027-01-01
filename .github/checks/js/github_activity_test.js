// GitHubActivity (script.js): the contribution grid of #github-activity, in the fake browser.
// Run: deno test --allow-read .github/checks/js/github_activity_test.js
import assert from "node:assert/strict";
import { FakeElement, loadScript } from "./harness.js";

/** Give an element its own querySelector answers. */
function withQuery(el, map) {
  el.querySelector = (sel) => (map[sel] ?? [])[0] ?? null;
  el.querySelectorAll = (sel) => map[sel] ?? [];
  return el;
}
const settle = () => new Promise((r) => setTimeout(r, 0));
const NBSP = "\u00a0";

/** A year as the deploy writes it: starts on a Sunday, like GitHub's calendar. */
function year() {
  const counts = Array.from({ length: 365 }, (_, i) => (i % 9 === 0 ? 0 : (i * 7) % 40));
  return {
    user: "karolpolikarp",
    updated: "2026-12-20T12:00:00Z", // noon UTC: the same calendar day in any time zone
    total: 10484,
    start: "2025-12-21",
    counts,
    levels: counts.map((c) => (c === 0 ? 0 : Math.min(4, 1 + Math.floor(c / 10)))),
  };
}

function page({ data = year(), ok = true, reducedMotion = false, fail = false } = {}) {
  const graph = new FakeElement();
  const stats = new FakeElement();
  const asof = new FakeElement();
  const section = withQuery(new FakeElement({ id: "github-activity" }), { ".gh-graph": [graph], ".gh-stats": [stats], ".gh-asof": [asof] });
  section.hidden = true;
  const requests = [];
  const p = loadScript({
    reducedMotion,
    byId: { "github-activity": section },
    fetch: (url) => {
      requests.push(url);
      return fail ? Promise.reject(new Error("offline")) : Promise.resolve({ ok, status: ok ? 200 : 404, json: () => Promise.resolve(data) });
    },
  });
  return { ...p, section, graph, stats, asof, requests, gh: p.mods.GitHubActivity };
}

Deno.test("github activity: Monday-first weeks, a short first month loses its label", () => {
  const gh = loadScript().mods.GitHubActivity;
  const v = gh.layout("2025-12-21", 365); // a Sunday: six empty slots before it
  assert.equal(v.lead, 6);
  assert.equal(v.weeks, 53);
  assert.equal(v.months.length, 12, "December 2025 shows one week and gets no label");
  assert.equal(v.months[0].col, 3);
  assert.equal(v.months[0].date.toISOString().slice(0, 10), "2026-01-05", "the first Monday column of January");
  assert.equal(v.months.at(-1).date.getUTCMonth(), 11);
  assert.equal(gh.layout("2026-06-01", 14).lead, 0, "a Monday starts the first column");
  assert.equal(gh.layout("2026-06-01", 14).weeks, 2);
});

Deno.test("github activity: active days, the longest streak and the busiest day", () => {
  const gh = loadScript().mods.GitHubActivity;
  assert.deepEqual(gh.stats([0, 1, 2, 0, 3, 4, 5, 0]), { active: 5, longest: 3, peak: 5, peakAt: 6 });
  assert.deepEqual(gh.stats([0, 0]), { active: 0, longest: 0, peak: 0, peakAt: -1 });
});

Deno.test("github activity: Polish and English plural forms after a number", () => {
  const gh = loadScript().mods.GitHubActivity;
  const forms = gh.words.pl.count;
  const pl = (n) => gh.plural(n, forms, "pl");
  assert.deepEqual([1, 2, 4, 5, 12, 14, 22, 25, 112, 10484].map(pl),
    ["kontrybucja", "kontrybucje", "kontrybucje", "kontrybucji", "kontrybucji", "kontrybucji", "kontrybucje", "kontrybucji", "kontrybucji", "kontrybucje"]);
  assert.equal(gh.plural(1, gh.words.en.count, "en"), "contribution");
  assert.equal(gh.plural(3, gh.words.en.count, "en"), "contributions");
  assert.equal(gh.plural(1, gh.words.pl.streak, "pl"), "dzień w najdłuższej serii");
  assert.equal(gh.plural(68, gh.words.pl.streak, "pl"), "dni w najdłuższej serii");
  assert.deepEqual([1, 2, 5, 22, 286].map((n) => gh.plural(n, gh.words.pl.active, "pl")),
    ["aktywny dzień z ", "aktywne dni z ", "aktywnych dni z ", "aktywne dni z ", "aktywnych dni z "]);
  assert.equal(gh.plural(1, gh.words.en.active, "en"), "active day out of ");
  assert.equal(gh.plural(286, gh.words.en.active, "en"), "active days out of ");
});

Deno.test("negative: a file the grid cannot use is refused", () => {
  const gh = loadScript().mods.GitHubActivity;
  const good = year();
  assert.ok(gh.parse(good));
  assert.equal(gh.parse({ ...good, total: undefined }).total, good.counts.reduce((a, b) => a + b, 0), "no total: the sum of the days");
  for (const [why, bad] of [
    ["no file", null],
    ["no counts", { ...good, counts: undefined }],
    ["date not YYYY-MM-DD", { ...good, start: "21.12.2025" }],
    ["day not on the calendar", { ...good, start: "2025-02-30" }],
    ["month 13", { ...good, start: "2025-13-01" }],
    ["levels of another length", { ...good, levels: good.levels.slice(1) }],
    ["level above 4", { ...good, levels: good.levels.map(() => 5) }],
    ["negative count", { ...good, counts: good.counts.map((c, i) => (i ? c : -1)) }],
    ["fractional count", { ...good, counts: good.counts.map((c, i) => (i ? c : 1.5)) }],
    ["too many days", { ...good, counts: [...good.counts, ...good.counts], levels: [...good.levels, ...good.levels] }],
  ]) assert.equal(gh.parse(bad), null, why);
});

const HOUR = 60 * 60 * 1000;
const UPDATED = Date.parse("2026-12-20T12:00:00Z");

Deno.test("github activity: data shows the section with stats, cells and the date, in both languages", async () => {
  const t = page();
  t.gh.now = () => UPDATED + HOUR; // the test must not depend on today's date
  await settle();
  assert.deepEqual(t.requests, ["/assets/data/github-contributions.json"]);
  assert.equal(t.section.hidden, false);
  assert.match(t.stats.innerHTML, new RegExp(`10${NBSP}484</span> <span>kontrybucje w ostatnich 12 miesiącach`));
  assert.match(t.stats.innerHTML, /316<\/span> <span>aktywnych dni z 365</);
  const grid = t.graph.find(".gh-grid");
  assert.ok(grid, "grid built");
  assert.equal((grid.innerHTML.match(/data-i="/g) ?? []).length, 365, "one cell per day");
  assert.equal((grid.innerHTML.match(/is-pad/g) ?? []).length, 6, "empty slots before the first Sunday");
  assert.equal(grid.getAttribute("role"), "img");
  // the busiest day of the fixture: 39 on day 17, 7 January 2026
  assert.equal(grid.getAttribute("aria-label"), `Kontrybucje dzień po dniu z ostatnich 12 miesięcy, razem 10${NBSP}484. Najwięcej, 39, było 7 stycznia 2026.`);
  assert.equal(t.asof.textContent, "Stan na 20.12.2026 · odświeżane codziennie");
  assert.match(t.graph.find(".gh-months").innerHTML, />sty</);

  t.html.lang = "en";
  t.document.fire("languagechange");
  assert.match(t.stats.innerHTML, /10,484<\/span> <span>contributions in the last 12 months/);
  assert.match(t.stats.innerHTML, /316<\/span> <span>active days out of 365</);
  assert.equal(grid.getAttribute("aria-label"), "Contributions day by day over the last 12 months, 10,484 in total. The busiest day was 7 January 2026, with 39.");
  assert.equal(t.asof.textContent, "As of 20 Dec 2026 · refreshed daily");
  assert.match(t.graph.find(".gh-days").innerHTML, />Mon</);
});

Deno.test("github activity: a missing or broken file keeps the section hidden", async () => {
  for (const opts of [{ ok: false }, { fail: true }, { data: { counts: "no" } }]) {
    const t = page(opts);
    await settle();
    assert.equal(t.section.hidden, true, JSON.stringify(opts));
    assert.equal(t.graph.children.length, 0);
  }
});

Deno.test("github activity: the wave waits for the grid on screen, never under reduced motion", async () => {
  const t = page();
  await settle();
  assert.ok(t.graph.classList.contains("is-armed"));
  assert.ok(!t.graph.classList.contains("is-drawn"));
  t.io.instances.at(-1).cb([{ isIntersecting: true }]);
  assert.ok(t.graph.classList.contains("is-drawn"));

  const still = page({ reducedMotion: true });
  await settle();
  assert.equal(still.section.hidden, false);
  assert.ok(!still.graph.classList.contains("is-armed"), "drawn at once");
});

Deno.test("github activity: the tooltip names the count and the day", async () => {
  const t = page();
  await settle();
  const cell = new FakeElement({ dataset: { i: "1" } }); // 22.12.2025, a Monday
  t.gh.tip(cell);
  const tip = t.graph.find(".gh-tip");
  assert.equal(tip.textContent, `7 kontrybucji · poniedziałek, 22 grudnia 2025`);
  assert.ok(tip.classList.contains("is-on") && cell.classList.contains("is-hot"));
  t.gh.tip(new FakeElement({ dataset: { i: "0" } }));
  assert.equal(tip.textContent, "Brak kontrybucji · niedziela, 21 grudnia 2025");
  assert.ok(!cell.classList.contains("is-hot"), "one day lit at a time");
  t.gh.hideTip();
  assert.ok(!tip.classList.contains("is-on"));
});

Deno.test("github activity: data older than three days shows its date without promising a daily refresh", async () => {
  const t = page();
  t.gh.now = () => UPDATED + 72 * HOUR + 1;
  await settle();
  assert.equal(t.asof.textContent, "Stan na 20.12.2026");
  t.html.lang = "en";
  t.document.fire("languagechange");
  assert.equal(t.asof.textContent, "As of 20 Dec 2026");
});

Deno.test("github activity: a month label in the last columns stays inside the grid", async () => {
  // Monday 5 January 2026 + 29 days: five week columns, February begins in the last one
  const counts = Array.from({ length: 29 }, (_, i) => i % 3);
  const t = page({ data: { updated: "2026-02-02T12:00:00Z", total: 28, start: "2026-01-05", counts, levels: counts } });
  await settle();
  const months = t.graph.find(".gh-months").innerHTML;
  const places = [...months.matchAll(/grid-column:(\d+) \/ span (\d+)">([^<]+)</g)].map((m) => [m[3], Number(m[1]), Number(m[2])]);
  assert.deepEqual(places, [["sty", 1, 3], ["lut", 3, 3]], "February moved two columns left, not past column 5");
  for (const [, from, span] of places) assert.ok(from + span - 1 <= 5, "no column past the grid");
});

Deno.test("github activity: a year without activity reads as zero, with no busiest day", async () => {
  const counts = Array(365).fill(0);
  const t = page({ data: { ...year(), total: 0, counts, levels: counts } });
  await settle();
  assert.equal(t.section.hidden, false);
  assert.match(t.stats.innerHTML, /0<\/span> <span>kontrybucji w ostatnich 12 miesiącach/);
  assert.match(t.stats.innerHTML, /0<\/span> <span>dni w najdłuższej serii/);
  assert.equal(t.graph.find(".gh-grid").getAttribute("aria-label"), "Kontrybucje dzień po dniu z ostatnich 12 miesięcy, razem 0.");
});
