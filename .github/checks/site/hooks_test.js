// script.js and particles.js find their elements by id and class and quietly do nothing when an element
// is missing. A renamed class in the HTML would switch a feature off without any error, so these checks
// compare the selectors in the code with the pages. Run: deno task test (needs only --allow-read).
import assert from "node:assert/strict";
import * as L from "./lib.js";
import { countMatches, parseTree } from "./selector.js";

const ROOT = new URL("../../../", import.meta.url);
const read = (path) => L.normalize(Deno.readTextFileSync(new URL(path, ROOT)));
const casePages = L.casePagePaths(ROOT);
const teksty = ["teksty/index.html", ...L.articlePagePaths(ROOT)];

/** Literal selectors in a script: getElementById('x') as #x, querySelector(All)('…'), `selector: '…'`, ['.a', '.b'].forEach. */
export function literalSelectors(js) {
  const code = js.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const out = [...code.matchAll(/getElementById\('([\w-]+)'\)/g)].map((m) => `#${m[1]}`);
  for (const m of code.matchAll(/(?:querySelector(?:All)?\(\s*|\bselector:\s*)'((?:[^'\\]|\\.)+)'(?!\s*\+)/g)) out.push(...m[1].split(",").map((s) => s.trim()));
  for (const m of code.matchAll(/\[((?:\s*'\.[\w-]+',?)+)\s*\]\.forEach/g)) out.push(...[...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  return [...new Set(out)];
}

/** Kept on purpose although nothing matches today. */
const NOT_ON_A_PAGE = [
  /^\.showcase-/, // the former carousel (ProjectShowcase), see CLAUDE.md
  /^\.cat-easter-egg-overlay$/, // created by cats.show()
  /^:scope >/, /\^=/, // relative and prefix selectors, covered by the lists below
];

Deno.test("repo: every element script.js and particles.js look for exists on some page", () => {
  const trees = ["index.html", ...casePages].map((p) => parseTree(read(p)));
  const selectors = ["script.js", "particles.js"].flatMap((f) => literalSelectors(read(f)));
  assert.ok(selectors.length > 20, "selectors found in the scripts");
  const missing = selectors
    .filter((s) => !NOT_ON_A_PAGE.some((re) => re.test(s)))
    .filter((s) => !trees.some((t) => countMatches(t, s) > 0));
  assert.deepEqual(missing, []);
});

Deno.test("repo: the dust dims behind every kind of hero text (the `quiet` list in particles.js)", () => {
  const block = read("particles.js").match(/quiet: \{\s*selector: ([\s\S]*?),\s*factor:/)?.[1] ?? "";
  const selectors = [...block.matchAll(/'([^']*)'/g)].map((m) => m[1]).join("").split(",").map((s) => s.trim()).filter(Boolean);
  assert.ok(selectors.length >= 7, "quiet list found");
  // any tab can be the active one, and only one is in the HTML
  const tree = parseTree(read("index.html"));
  assert.deepEqual(selectors.map((s) => s.replace(".hero-tab-panel.active", ".hero-tab-panel")).filter((s) => countMatches(tree, s) === 0), []);
});
Deno.test("repo: particle scenes do not swallow errors without a trace", () => {
  assert.doesNotMatch(read("particles.js"), /catch\s*\{/, "catch without the error");
});

/** What each page needs for the shared controls to work. */
const EVERY_PAGE = ["#themeToggle", "#langToggle", ".nav-toggle", ".nav-links a", ".scroll-progress-bar", "#clock", "#nt-desc"];
const HOME = ["#emailLink", "#emailDisplay", ".hero-tab", ".hero-tab-panel", "#heroParticles", "#finaleParticles", "#wystapienia .talks-map svg", ".g-shot[data-video]", ".gablota-grid .g-tile", ".gablota-grid .g-tools", ".ds-bento .ds-tile"];
const CASE = [".case", ".case-decisions .case-decision", ".case-stat-value", ".case-pager"];

Deno.test("repo: the shared controls are on every page", () => {
  for (const [list, pages] of [[EVERY_PAGE, ["index.html", ...casePages, ...teksty]], [HOME, ["index.html"]], [CASE, casePages]]) {
    for (const p of pages) {
      const tree = parseTree(read(p));
      assert.deepEqual(list.filter((s) => countMatches(tree, s) === 0), [], p);
    }
  }
});
Deno.test("repo: every hero tab has its panel", () => {
  const all = L.tags(L.stripNonMarkup(read("index.html")));
  const tabs = all.map((t) => t.attrs["data-tab"]).filter(Boolean);
  const ids = new Set(all.map((t) => t.attrs.id));
  assert.ok(tabs.length > 0, "tabs found");
  assert.deepEqual(tabs.filter((t) => !ids.has(`panel-${t}`)), []);
});
Deno.test("negative: selectors are read from code, not from comments", () => {
  const js = "// document.getElementById('old')\nconst a = document.getElementById('menu');\na.querySelectorAll('.x, .y b');\nconst m = { selector: '.z p' };";
  assert.deepEqual(literalSelectors(js), ["#menu", ".x", ".y b", ".z p"]);
  assert.equal(countMatches(parseTree('<nav id="menu"><i class="y"><b></b></i></nav>'), ".x"), 0);
});
