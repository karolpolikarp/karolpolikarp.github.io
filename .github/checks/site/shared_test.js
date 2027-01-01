// The site has no build step, so the navigation, footer, fonts and texts of <head> are copied by hand to
// every page, and a few numbers live both in script.js and style.css. These checks keep the copies equal.
// Run: deno task test (only --allow-read). "repo" tests read the files, "negative" ones work in memory.
import assert from "node:assert/strict";
import * as L from "./lib.js";

const ROOT = new URL("../../../", import.meta.url);
const read = (path) => L.normalize(Deno.readTextFileSync(new URL(path, ROOT)));
const casePages = L.casePagePaths(ROOT);
const teksty = ["teksty/index.html", ...L.articlePagePaths(ROOT)];
const subpages = [...casePages, ...teksty];
const pages = ["index.html", ...subpages];

/** The text from `start` to the first `end` after it; throws when a page has no such block. */
export function block(html, start, end) {
  const a = html.indexOf(start);
  const b = a < 0 ? -1 : html.indexOf(end, a);
  if (b < 0) throw new Error(`no block ${start} … ${end}`);
  return html.slice(a, b + end.length);
}
const BLOCKS = { navigation: ['<nav class="nav"', "</nav>"], footer: ["<footer", "</footer>"], fonts: ["<!-- Fonts", "</noscript>"], "theme script": ["<script>", "</script>"] };

/** The navigation differs in one attribute: which entry is the current page (its own test below). */
const withoutCurrent = (html) => html.replace(/ aria-current="[a-z]+"/g, "");

Deno.test("repo: navigation, footer, fonts and theme script are the same on every subpage", () => {
  for (const [name, [start, end]] of Object.entries(BLOCKS)) {
    const first = block(read(casePages[0]), start, end);
    for (const p of subpages) assert.equal(withoutCurrent(block(read(p), start, end)), first, `${name}: ${p} differs from ${casePages[0]}`);
  }
});
Deno.test("repo: only the pages of /teksty/ mark a menu entry as the current one, and it is „Teksty”", () => {
  const current = (p) => L.tags(block(read(p), ...BLOCKS.navigation)).filter((t) => t.attrs["aria-current"]).map((t) => `${t.attrs.href} ${t.attrs["aria-current"]}`);
  for (const p of ["index.html", ...casePages]) assert.deepEqual(current(p), [], p);
  for (const p of teksty) assert.deepEqual(current(p), [`/teksty/ ${p === "teksty/index.html" ? "page" : "true"}`], p);
});
Deno.test("repo: footer, fonts and theme script of the home page equal those of the case pages", () => {
  for (const name of ["footer", "fonts", "theme script"]) {
    assert.equal(block(read("index.html"), ...BLOCKS[name]), block(read(casePages[0]), ...BLOCKS[name]), name);
  }
});

/** Links of the navigation: ["#projekty Projekty", "teksty/ Teksty", …]; a subpage points to the home page ("/#…"). */
export function menu(html) {
  const links = block(html, 'class="nav-links"', "</ul>");
  return [...links.matchAll(/<a href="\/?(#[^"]+|teksty\/)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => `${m[1]} ${m[2].replace(/<[^>]*>/g, "").trim()}`);
}
Deno.test("repo: the menu lists the same entries, „Teksty” included, on the home page and on the subpages", () => {
  const home = menu(read("index.html"));
  assert.ok(home.length >= 3, "menu found");
  assert.ok(home.includes("teksty/ Teksty"), "„Teksty” is the only way from the home page to the articles");
  for (const p of subpages) assert.deepEqual(menu(read(p)), home, p);
});
Deno.test("negative: a menu entry missing on one page is seen", () => {
  const nav = (items) => `<ul class="nav-links">${items.map(([h, t]) => `<li><a href="${h}"><span data-en="x">${t}</span></a></li>`).join("")}</ul>`;
  assert.deepEqual(menu(nav([["/#a", "A"], ["/#b", "B"]])), ["#a A", "#b B"]);
  assert.notDeepEqual(menu(nav([["/#a", "A"]])), menu(nav([["#a", "A"], ["#b", "B"]])));
  assert.notDeepEqual(menu(nav([["/#a", "A"], ["/teksty/", "Teksty"]])), menu(nav([["#a", "A"]])));
});

// ---------- one title and one description per page, repeated for search engines and social cards ----------
export function headTexts(html) {
  const all = L.tags(L.stripNonMarkup(html));
  const meta = (key, name) => all.find((t) => t.name === "meta" && t.attrs[key] === name)?.attrs.content ?? null;
  const ld = L.jsonLdNodes(html).find((n) => /^(TechArticle|BlogPosting)$/.test([].concat(n["@type"])[0]));
  return {
    titles: [html.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? null, meta("property", "og:title"), meta("name", "twitter:title")],
    descriptions: [meta("name", "description"), meta("property", "og:description"), meta("name", "twitter:description"), ...(ld ? [ld.description] : [])],
  };
}
Deno.test("repo: title and description are the same in <head>, og:, twitter: and JSON-LD", () => {
  for (const p of pages) {
    for (const [what, values] of Object.entries(headTexts(read(p)))) {
      assert.ok(values[0], `${p}: ${what} found`);
      assert.deepEqual(values, values.map(() => values[0]), `${p}: ${what}`);
    }
  }
});

// ---------- names of the same thing ----------
/** Visible text of the first element with a class. */
export const textOf = (html, cls) => [...html.matchAll(new RegExp(`class="${cls}"[^>]*>([^<]*)<`, "g"))].map((m) => m[1].replace(/&nbsp;/g, " ").trim());

/** Old names the author has not decided to change yet (docs/SPRINT.md, task 05). Remove the entry together with the label. */
const OLD_NAME_KEPT = { "case/aigets/": "AIgets.me" };
Deno.test("repo: the pager names a case study the way its own page does", () => {
  for (const p of casePages) {
    const html = read(p);
    const pager = html.slice(html.indexOf('class="case-pager"'));
    const links = [...pager.matchAll(/href="\/(case\/[\w-]+\/)"[\s\S]*?class="case-pager-title"[^>]*>([^<]*)</g)];
    assert.equal(links.length, 2, `${p}: previous and next`);
    for (const [, dir, name] of links) {
      const title = OLD_NAME_KEPT[dir] ?? textOf(read(`${dir}index.html`), "case-title")[0];
      assert.equal(name.replace(/&nbsp;/g, " ").trim(), title, `${p} links to ${dir}`);
    }
  }
});
Deno.test("repo: the logo's accessible name contains its visible text, kpw (WCAG 2.5.3)", () => {
  for (const p of pages) {
    const logo = L.tags(L.stripNonMarkup(read(p))).find((t) => (t.attrs.class ?? "") === "nav-logo");
    assert.ok(logo, p);
    for (const attr of ["aria-label", "data-en-aria"]) {
      if (logo.attrs[attr] !== undefined) assert.match(logo.attrs[attr], /\bkpw\b/, `${p}: ${attr}`);
    }
  }
});

// ---------- 404.html has its own styles ----------
/** Custom properties of the first :root block: { "--name": "value" }. */
export function rootTokens(css) {
  return Object.fromEntries([...block(css, ":root", "}").matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
Deno.test("repo: a colour token of 404.html means the same colour as in style.css", () => {
  const css = read("style.css");
  const own = rootTokens(read("404.html"));
  assert.ok(Object.keys(own).length > 0, "tokens found");
  for (const [name, value] of Object.entries(own)) {
    const values = [...css.matchAll(new RegExp(`${name}:\\s*([^;]+);`, "g"))].map((m) => m[1].trim());
    assert.ok(values.includes(value), `${name}: ${value} in 404.html, ${values.join(" / ") || "nothing"} in style.css`);
  }
});

/** Stylesheets of other sites that hold back the first paint (no media="print" trick, not in <noscript>). */
export function blockingStylesheets(html) {
  return L.tags(L.stripNonMarkup(html).replace(/<noscript>[\s\S]*?<\/noscript>/g, ""))
    .filter((t) => t.name === "link" && t.attrs.rel === "stylesheet" && /^(https?:)?\/\//.test(t.attrs.href ?? "") && t.attrs.media !== "print")
    .map((t) => t.attrs.href);
}
Deno.test("repo: no page waits for the Google Fonts stylesheet before the first paint", () => {
  for (const p of [...pages, "404.html"]) assert.deepEqual(blockingStylesheets(read(p)), [], p);
});
Deno.test("negative: a blocking stylesheet is seen, the print trick and <noscript> are fine", () => {
  const url = "https://fonts.example/css";
  assert.deepEqual(blockingStylesheets(`<link href="${url}" rel="stylesheet">`), [url]);
  assert.deepEqual(blockingStylesheets(`<link href="${url}" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="${url}" rel="stylesheet"></noscript><link rel="stylesheet" href="/style.css">`), []);
});

// ---------- numbers written both in script.js and in style.css ----------
Deno.test("repo: the stacked decision cards and the talks map use the same sizes in JS and CSS", () => {
  const js = read("script.js");
  const css = read("style.css");
  const inJs = (re) => Number(js.match(re)?.[1]);
  const inCss = (re) => Number(css.match(re)?.[1]);
  assert.equal(inJs(/innerHeight - (\d+) - cards\.length \* \d+/), inCss(/--stack-top:\s*(\d+)px/), "--stack-top");
  assert.equal(inJs(/innerHeight - \d+ - cards\.length \* (\d+)/), inCss(/--stack-step:\s*(\d+)px/), "--stack-step");
  const media = (text, after) => Number(text.slice(0, text.indexOf(after)).match(/\(min-width: (\d+)px\)(?![\s\S]*\(min-width)/)?.[1]);
  assert.equal(media(js, "innerHeight - "), media(css, "--stack-top:"), "breakpoint of the stack");
  const map = js.slice(js.indexOf("initWide(section) {")).match(/matchMedia\('\(min-width: (\d+)px\)'\)/)?.[1];
  assert.equal(Number(map), media(css, "#wystapienia .talks-layout { display: block"), "breakpoint of the wide talks map");
});

// ---------- parts that wait for scrolling on the screen have to be visible on paper ----------
Deno.test("repo: the print styles show everything that scripts hide until it is scrolled to", () => {
  const shown = block(read("style.css").replace(/\/\*[\s\S]*?\*\//g, ""), "@media print {", "}");
  for (const s of [".fade-in-up", ".reveal", ".section-header", ".g-tile", ".g-tools", ".ds-tile", ".tm-pin-in", ".gh-cell", ".cc-value", ".cc-dot"]) {
    assert.match(shown, new RegExp(`\\${s}(?![\\w-])`), `${s} in @media print`);
  }
  assert.match(shown, /opacity: 1 !important/);
});
