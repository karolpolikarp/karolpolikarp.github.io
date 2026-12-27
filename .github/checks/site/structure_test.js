// Facts repeated in several places of the site that must agree. Run: deno task test (only --allow-read).
// The same convention as in site_test.js: a "repo" test on the real files, a "negative" one in memory.
import assert from "node:assert/strict";
import * as L from "./lib.js";

const ROOT = new URL("../../../", import.meta.url);
const read = (path) => L.normalize(Deno.readTextFileSync(new URL(path, ROOT)));
const ORIGIN = "https://karolwilczynski.com";

const slugs = L.casePagePaths(ROOT).map((p) => p.split("/")[1]);
const casePage = (slug) => `${L.CASE_DIR}/${slug}/index.html`;
const pages = ["index.html", ...slugs.map(casePage), "teksty/index.html", ...L.articlePagePaths(ROOT)];
const hasClass = (t, c) => (t.attrs.class ?? "").split(/\s+/).includes(c);

// ---------- canonical = og:url = JSON-LD url = the address the page is served at ----------
export function pageUrls(html) {
  const all = L.tags(L.stripNonMarkup(html));
  const main = L.jsonLdNodes(html).find((n) => /^(TechArticle|BlogPosting|ProfilePage|CollectionPage)$/.test([].concat(n["@type"])[0]));
  return {
    canonical: all.find((t) => t.name === "link" && t.attrs.rel === "canonical")?.attrs.href ?? null,
    og: all.find((t) => t.name === "meta" && t.attrs.property === "og:url")?.attrs.content ?? null,
    ld: main?.url ?? null,
  };
}
Deno.test("repo: canonical, og:url and the JSON-LD url name the page's own address", () => {
  for (const p of pages) {
    const url = `${ORIGIN}/${p.replace(/index\.html$/, "")}`;
    assert.deepEqual(pageUrls(read(p)), { canonical: url, og: url, ld: url }, p);
  }
});
Deno.test("negative: a canonical copied from another page is seen", () => {
  const u = pageUrls('<link rel="canonical" href="https://a.pl/x/"><meta property="og:url" content="https://a.pl/y/">');
  assert.deepEqual(u, { canonical: "https://a.pl/x/", og: "https://a.pl/y/", ld: null });
});

// ---------- case-study pager: one closed ring through every page ----------
/** @param {Record<string, string>} htmlBySlug @returns {string[]} problems */
export function pagerProblems(htmlBySlug) {
  const all = Object.keys(htmlBySlug);
  const problems = [];
  /** @type {Record<string, { prev?: string, next?: string }>} */
  const links = {};
  for (const s of all) {
    const found = L.tags(L.stripNonMarkup(htmlBySlug[s])).filter((t) => hasClass(t, "case-pager-link"));
    const slugOf = (t) => t?.attrs.href?.match(/^\/case\/([^/]+)\/$/)?.[1];
    if (found.length !== 2) problems.push(`${s}: ${found.length} pager links`);
    links[s] = { prev: slugOf(found.find((t) => !hasClass(t, "case-pager-link--next"))), next: slugOf(found.find((t) => hasClass(t, "case-pager-link--next"))) };
  }
  for (const s of all) {
    const next = links[s].next;
    if (!next || !links[next]) problems.push(`${s}: next leads nowhere (${next})`);
    else if (links[next].prev !== s) problems.push(`${s}: next is ${next}, but its previous is ${links[next].prev}`);
  }
  if (problems.length === 0) {
    const seen = new Set();
    for (let s = all[0]; !seen.has(s); s = links[s].next) seen.add(s);
    if (seen.size !== all.length) problems.push(`ring covers ${seen.size} of ${all.length} pages`);
  }
  return problems;
}
const pager = (prev, next) => `<a class="case-pager-link" href="/case/${prev}/"></a><a class="case-pager-link case-pager-link--next" href="/case/${next}/"></a>`;
Deno.test("repo: the case-study pager is one ring through every page", () => {
  assert.deepEqual(pagerProblems(Object.fromEntries(slugs.map((s) => [s, read(casePage(s))]))), []);
});
Deno.test("negative: a page left out of the pager ring is seen", () => {
  assert.deepEqual(pagerProblems({ a: pager("c", "b"), b: pager("a", "c"), c: pager("b", "a") }), []);
  assert.deepEqual(pagerProblems({ a: pager("b", "b"), b: pager("a", "a"), c: pager("b", "a") }), ["c: next is a, but its previous is b"]);
  assert.deepEqual(pagerProblems({ a: pager("b", "b"), b: pager("a", "a"), c: pager("d", "d"), d: pager("c", "c") }), ["ring covers 2 of 4 pages"]);
});

// ---------- images reserve their space (no layout shift) and have an alt ----------
export function imagesWithoutSizeOrAlt(html) {
  return L.tags(L.stripTemplates(L.stripNonMarkup(html)))
    .filter((t) => t.name === "img" && !(/^\d+$/.test(t.attrs.width ?? "") && /^\d+$/.test(t.attrs.height ?? "") && t.attrs.alt !== undefined))
    .map((t) => t.attrs.src);
}
Deno.test("repo: every rendered img has width, height and alt", () => {
  for (const p of [...pages, "404.html"]) assert.deepEqual(imagesWithoutSizeOrAlt(read(p)), [], p);
});
Deno.test("negative: an img without a size or alt is seen, one inside <template> is not", () => {
  const html = '<img src="a" width="1" height="2" alt=""><img src="b" width="1" alt="b"><img src="c" width="1" height="2"><template><img src="d"></template>';
  assert.deepEqual(imagesWithoutSizeOrAlt(html), ["b", "c"]);
});

// ---------- talks: the count in the year heading and the pins on the map ----------
/** Per year: the count in Polish, in English and the number of <li class="talk"> in the list below. */
export function talkCounts(html) {
  return L.stripNonMarkup(html).split(/<h3 class="talks-year"/).slice(1).map((part) => {
    const list = part.slice(0, part.indexOf("</ol>"));
    const count = list.match(/class="talks-year-count" data-en="(\d+) events?">(\d+) wydarze/);
    return { pl: Number(count?.[2]), en: Number(count?.[1]), listed: L.tags(list).filter((t) => t.name === "li" && hasClass(t, "talk")).length };
  });
}
Deno.test("repo: the number of events in each year heading equals the list", () => {
  const years = talkCounts(read("index.html"));
  assert.ok(years.length > 0, "year headings found");
  for (const y of years) assert.deepEqual([y.pl, y.en], [y.listed, y.listed]);
});
Deno.test("negative: a talk added without updating the count is seen", () => {
  const html = '<h3 class="talks-year"><span class="talks-year-count" data-en="1 events">1 wydarzeń</span></h3><ol><li class="talk">a</li><li class="talk talk--gold">b</li></ol>';
  assert.deepEqual(talkCounts(html), [{ pl: 1, en: 1, listed: 2 }]);
});
Deno.test("repo: every city of a talk has a pin on the map, and every pin has a talk", () => {
  const all = L.tags(L.stripNonMarkup(read("index.html"))).filter((t) => t.attrs["data-city"]);
  const cities = (onMap) => [...new Set(all.filter((t) => hasClass(t, "talk") !== onMap).map((t) => t.attrs["data-city"]))].sort();
  assert.ok(cities(true).length > 0, "pins found");
  assert.deepEqual(cities(true), cities(false));
});

// ---------- rel=noopener in the English markup (site_test.js checks the Polish one) ----------
export function englishLinksWithoutNoopener(html) {
  const decode = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  return L.tags(L.stripNonMarkup(html))
    .flatMap((t) => (t.attrs["data-en-html"] ? L.tags(decode(t.attrs["data-en-html"])) : []))
    .filter((t) => t.attrs.target === "_blank" && !/\b(noopener|noreferrer)\b/.test(t.attrs.rel ?? ""))
    .map((t) => t.raw);
}
Deno.test("repo: target=_blank links inside data-en-html carry rel=noopener", () => {
  for (const p of pages) assert.deepEqual(englishLinksWithoutNoopener(read(p)), [], p);
});
Deno.test("negative: an English link without rel is seen", () => {
  const html = "<p data-en-html=\"<a href='https://x.pl' target='_blank'>x</a> <a href='https://y.pl' target='_blank' rel='noopener'>y</a>\">z</p>";
  assert.equal(englishLinksWithoutNoopener(html).length, 1);
});

// ---------- style.css: braces are balanced (an unclosed block silently drops everything after it) ----------
Deno.test("repo: braces in style.css are balanced", () => {
  assert.equal(L.braceBalance(read("style.css")), 0);
});
Deno.test("negative: an unclosed and a stray brace are seen, comments and strings are skipped", () => {
  assert.equal(L.braceBalance("a { b: c; /* } */ @media x { d { content: '}'; } }"), 1);
  assert.equal(L.braceBalance("a { } } b { "), -1);
  assert.equal(L.braceBalance('a::after { content: "{"; }'), 0);
});

// ---------- module imports: script.js swallows a failed import of the particles on purpose ----------
/** Local modules imported by a script (static and dynamic): [{ path, v }]. */
export function moduleImports(js) {
  const code = js.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  return [...code.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)(["'])(\.?\/[^"'?]+)(?:\?v=(\d+))?\1/g)].map((m) => ({ path: m[2].replace(/^\.?\//, ""), v: m[3] ?? null }));
}
Deno.test("repo: imported modules exist and carry a ?v=", () => {
  const imports = ["script.js", "particles.js", "particle-morph.js"].flatMap((f) => moduleImports(read(f)));
  assert.deepEqual(imports.map((i) => i.path).sort(), ["particle-morph.js", "particles.js"]);
  for (const i of imports) {
    assert.ok(Deno.statSync(new URL(i.path, ROOT)).isFile, i.path);
    assert.ok(i.v, `${i.path} is imported without ?v=, so browsers keep the old file`);
  }
});
Deno.test("negative: static and dynamic imports are read, comments are not", () => {
  const js = "// import('/old.js?v=1')\nimport { a } from './a.js?v=2';\nimport('/b.js').catch(() => {});\n/* from './c.js' */";
  assert.deepEqual(moduleImports(js), [{ path: "a.js", v: "2" }, { path: "b.js", v: null }]);
});
