// Site consistency checks. Run: deno task test (needs only --allow-read).
// "repo" tests run on the real files; a rule with its own parser also has a "negative" test on a string in memory.
import assert from "node:assert/strict";
import * as L from "./lib.js";
import { countMatches, languageSelectors, parseTree } from "./selector.js";

const ROOT = new URL("../../../", import.meta.url);
const read = (path) => L.normalize(Deno.readTextFileSync(new URL(path, ROOT)));
const exists = (path) => {
  try {
    Deno.statSync(new URL(path, ROOT));
    return true;
  } catch {
    return false;
  }
};

const casePages = L.casePagePaths(ROOT);
const articles = L.articlePagePaths(ROOT);
const assetPages = [...L.PAGES_WITH_ASSETS, ...casePages, ...articles];
const allPages = [...assetPages, "404.html"];

// ---------- 1. one ?v= value per file across all pages ----------
Deno.test("repo: style.css and script.js share one ?v= across pages", () => {
  for (const kind of ["style", "script"]) {
    /** @type {Map<string, string[]>} */
    const byValue = new Map();
    for (const p of assetPages) {
      const vals = L.cacheBusters(read(p))[kind];
      assert.equal(vals.length, 1, `${p}: ${kind} ?v= values: ${vals.join(", ") || "none"}`);
      byValue.set(vals[0], [...(byValue.get(vals[0]) ?? []), p]);
    }
    assert.equal(byValue.size, 1, `${kind === "style" ? "style.css" : "script.js"} ?v= differs: ${JSON.stringify(Object.fromEntries(byValue))}`);
  }
});
Deno.test("negative: two ?v= values in one page are seen", () => {
  const v = L.cacheBusters('<link href="/style.css?v=1"><link href="/style.css?v=2"><script src="/script.js?v=3">');
  assert.deepEqual(v, { style: ["1", "2"], script: ["3"] });
});

// ---------- 2. JSON-LD parses ----------
Deno.test("repo: JSON-LD parses on every page", () => {
  for (const p of assetPages) assert.doesNotThrow(() => L.jsonLd(read(p)), p);
  assert.ok(L.jsonLd(read("index.html")).length > 0, "index.html has JSON-LD");
});
Deno.test("negative: broken JSON-LD throws", () => {
  assert.throws(() => L.jsonLd('<script type="application/ld+json">{"a":1,}</script>'), /JSON-LD block 1/);
});

// ---------- 3. one date: sitemap = ProfilePage.dateModified = llms.txt ----------
Deno.test("repo: sitemap lastmod, ProfilePage dateModified and llms.txt date agree", () => {
  const home = L.profileDateModified(read("index.html"));
  const sitemap = L.sitemapDates(read("sitemap.xml"));
  const llms = L.llmsDate(read("llms.txt"));
  assert.ok(home, "ProfilePage.dateModified present");
  assert.equal(llms, home, "llms.txt Aktualizacja");
  // an article has its own date: a later change of the home page does not make the article newer
  const own = Object.fromEntries(articles.map((p) => { const ld = L.articleData(read(p)); return [ld.url, ld.dateModified]; }));
  for (const [url, date] of Object.entries(own)) {
    assert.ok(date, `${url}: dateModified`);
    assert.equal(sitemap[url], date, `sitemap.xml <lastmod> of ${url}`);
  }
  for (const [url, date] of Object.entries(sitemap)) if (!(url in own)) assert.equal(date, home, `sitemap.xml <lastmod> of ${url}`);
});
Deno.test("negative: date helpers read what they should", () => {
  assert.equal(L.profileDateModified('<script type="application/ld+json">{"@graph":[{"@type":"ProfilePage","dateModified":"2020-01-02"}]}</script>'), "2020-01-02");
  assert.deepEqual(L.sitemapLastmods("<url><lastmod>2020-01-01</lastmod></url>"), ["2020-01-01"]);
  assert.deepEqual(L.sitemapDates("<url><loc>https://a.pl/</loc>\n<lastmod>2020-01-01</lastmod></url><url><loc>https://a.pl/b/</loc></url>"), { "https://a.pl/": "2020-01-01", "https://a.pl/b/": null });
  assert.equal(L.llmsDate("# x\r\nAktualizacja: 2020-01-03\r\n"), "2020-01-03");
});

// ---------- 4. ItemList URLs = Gablota tiles ----------
Deno.test("repo: ItemList URLs equal the .g-main tile links (as sets)", () => {
  const { ld, tiles } = L.itemListVsTiles(read("index.html"));
  assert.ok(tiles.length > 0, "tiles found");
  assert.deepEqual(ld, tiles);
});
Deno.test("negative: a tile missing from ItemList is seen", () => {
  const html = '<script type="application/ld+json">{"@type":"ItemList","itemListElement":[{"item":{"url":"https://a.pl/"}}]}</script>' +
    '<a class="g-main" href="https://a.pl">A</a><a class="g-main x" href="https://b.pl">B</a>';
  const { ld, tiles } = L.itemListVsTiles(html);
  assert.notDeepEqual(ld, tiles);
  assert.deepEqual(tiles, ["https://a.pl", "https://b.pl"]);
});

Deno.test("repo: the list of projects names every tile, in the order of the tiles", () => {
  const { list, tiles } = L.projectListVsTiles(read("index.html"));
  assert.ok(tiles.length > 0, "tiles found");
  assert.deepEqual(list, tiles);
});
Deno.test("negative: a tile missing from the list of projects is seen", () => {
  const { list, tiles } = L.projectListVsTiles('<a href="#projekt-a">A</a><article class="g-tile x" id="projekt-a"></article><article class="g-tile"></article>');
  assert.deepEqual(list, ["projekt-a"]);
  assert.deepEqual(tiles, ["projekt-a", "(no id)"]);
});

// ---------- 5. local assets exist ----------
Deno.test("repo: local src/href/srcset/poster/data-* targets and manifest icons exist", () => {
  const missing = [];
  for (const p of allPages) {
    for (const ref of L.localRefs(read(p))) {
      const path = L.resolveRef(ref, p);
      if (!exists(path)) missing.push(`${p}: ${ref}`);
    }
  }
  for (const icon of L.manifestIcons(read("manifest.webmanifest"))) {
    if (!exists(L.resolveRef(icon, "manifest.webmanifest"))) missing.push(`manifest.webmanifest: ${icon}`);
  }
  assert.deepEqual(missing, []);
});
Deno.test("negative: local refs are collected and resolved", () => {
  const refs = L.localRefs('<img src="/a.webp?v=2" srcset="b.webp 1x, /c.webp 2x"><a href="https://x.pl">x</a><a href="#top">t</a><video poster="p.jpg" data-video="/v.mp4">');
  assert.deepEqual(refs, ["/a.webp", "b.webp", "/c.webp", "p.jpg", "/v.mp4"]);
  assert.equal(L.resolveRef("../../x.png", "case/zorza/index.html"), "x.png");
  assert.equal(L.resolveRef("/case/zorza/", "index.html"), "case/zorza/index.html");
});

// ---------- 6. anchors and aria references point at existing ids ----------
Deno.test("repo: #fragment, /#fragment and aria-* id references resolve", () => {
  const homeIds = new Set(L.ids(read("index.html")));
  const broken = [];
  for (const p of allPages) {
    const html = read(p);
    const own = new Set(L.ids(html));
    for (const r of L.fragmentRefs(html, { pageIsHome: p === "index.html" })) {
      const pool = r.page === "home" ? homeIds : own;
      if (!pool.has(r.id)) broken.push(`${p}: ${r.page === "home" ? "/" : ""}#${r.id}`);
    }
  }
  assert.deepEqual(broken, []);
});
Deno.test("negative: a dangling aria-controls is seen", () => {
  const html = '<button aria-controls="menu">m</button><a href="#top">t</a><div id="top"></div>';
  const own = new Set(L.ids(html));
  const broken = L.fragmentRefs(html, { pageIsHome: true }).filter((r) => !own.has(r.id)).map((r) => r.id);
  assert.deepEqual(broken, ["menu"]);
});

// ---------- 7. no duplicate ids ----------
Deno.test("repo: no duplicate ids", () => {
  for (const p of allPages) assert.deepEqual(L.duplicateIds(read(p)), [], p);
});
Deno.test("negative: duplicate id is seen (comments ignored)", () => {
  assert.deepEqual(L.duplicateIds('<a id="x"></a><b id="x"></b><!-- <i id="y"></i><i id="y"></i> -->'), ["x"]);
});

// ---------- 8. data-en never sits on an element with children ----------
Deno.test("repo: data-en only on leaf elements", () => {
  for (const p of allPages) assert.deepEqual(L.dataEnWithChildren(read(p)), [], p);
});
Deno.test("negative: data-en on an element with a child is seen", () => {
  assert.equal(L.dataEnWithChildren('<a href="#" data-en="Go"><svg></svg>Idź</a>').length, 1);
  assert.equal(L.dataEnWithChildren('<span data-en="Go">Idź</span><p data-en-html="<b>x</b>">y <b>z</b></p>').length, 0);
});

// ---------- 9. case studies on hold ----------
Deno.test("repo: case studies on hold (noindex, not in sitemap, llms.txt, home links)", () => {
  if (!L.CASE_STUDIES_ON_HOLD) return;
  for (const p of casePages) assert.match(L.robotsMeta(read(p)) ?? "", /noindex/, p);
  assert.doesNotMatch(read("sitemap.xml"), /\/case\//, "sitemap.xml");
  assert.doesNotMatch(read("llms.txt"), /\/case\//, "llms.txt");
  assert.deepEqual(L.homeLinksToCase(read("index.html")), [], "index.html links to /case/");
});
Deno.test("negative: hold helpers see robots and /case/ links", () => {
  assert.equal(L.robotsMeta('<meta name="robots" content="index, follow">'), "index, follow");
  assert.deepEqual(L.homeLinksToCase('<a href="/case/zorza/">z</a><template><a href="/case/x/">x</a></template>'), ["/case/zorza/"]);
});

// ---------- 10. tags are balanced ----------
Deno.test("repo: HTML tags are balanced", () => {
  for (const p of allPages) assert.deepEqual(L.unbalancedTags(read(p)), [], p);
});
Deno.test("negative: unclosed and stray tags are seen", () => {
  assert.deepEqual(L.unbalancedTags("<div><span>x</div>"), ["unclosed <span>"]);
  assert.deepEqual(L.unbalancedTags("<div></div></section>"), ["stray </section>"]);
  assert.deepEqual(L.unbalancedTags('<ul><li>a<li>b</ul><img src="x"><svg><path d="M0"/></svg><script>if (a<b) {}</script>'), []);
});

// ---------- extra: target=_blank has rel=noopener ----------
Deno.test("repo: target=_blank links carry rel=noopener", () => {
  for (const p of allPages) {
    const bad = L.tags(L.stripNonMarkup(read(p)))
      .filter((t) => t.attrs.target === "_blank" && !/\bnoopener\b|\bnoreferrer\b/.test(t.attrs.rel ?? ""))
      .map((t) => t.raw.slice(0, 80));
    assert.deepEqual(bad, [], p);
  }
});

// ---------- extra: LF and CRLF give the same result ----------
Deno.test("negative: CRLF and LF give the same parse", () => {
  const lf = '<div id="a">\n<span data-en="x">y</span>\n</div>\n<link href="/style.css?v=9">';
  const crlf = lf.replace(/\n/g, "\r\n");
  assert.deepEqual(L.ids(crlf), L.ids(lf));
  assert.deepEqual(L.unbalancedTags(crlf), L.unbalancedTags(lf));
  assert.deepEqual(L.cacheBusters(crlf), L.cacheBusters(lf));
});

// ---------- extra (sprint 05): new-tab notice, Start label, one LinkedIn URL ----------
Deno.test("repo: every target=_blank link announces the new tab (PL markup and data-en-html)", () => {
  for (const p of allPages) assert.deepEqual(L.newTabLinksWithoutNotice(read(p)), [], p);
});
Deno.test("negative: a new-tab link without notice is seen, also inside data-en-html", () => {
  const ok = '<a href="https://x.pl" target="_blank" rel="noopener" aria-describedby="nt-desc">x</a>' +
    '<a href="https://y.pl" target="_blank" rel="noopener" aria-label="Y (nowa karta)">y</a>';
  assert.deepEqual(L.newTabLinksWithoutNotice(ok), []);
  assert.equal(L.newTabLinksWithoutNotice('<a href="https://x.pl" target="_blank" rel="noopener">x</a>').length, 1);
  const en = '<p data-en-html="see &lt;a href=&quot;https://x.pl&quot; target=&quot;_blank&quot;&gt;x&lt;/a&gt;">' + ok + "</p>";
  assert.equal(L.newTabLinksWithoutNotice(en).length, 1);
});

Deno.test("repo: Start button carries the same PL/EN label on every page", () => {
  for (const p of assetPages) {
    const labels = L.startButtonLabels(read(p));
    assert.ok(labels.length > 0, `${p}: no .start-button`);
    for (const l of labels) assert.deepEqual(l, L.START_LABEL, p);
  }
});
Deno.test("negative: an old Start label is seen", () => {
  assert.deepEqual(L.startButtonLabels('<button class="start-button" aria-label="Na górę strony">Start</button>'), [{ pl: "Na górę strony", en: null }]);
});

Deno.test("repo: one LinkedIn profile URL on every page", () => {
  for (const p of allPages) assert.deepEqual(L.otherLinkedInUrls(read(p)), [], p);
});
Deno.test("negative: an old LinkedIn URL is seen", () => {
  assert.deepEqual(L.otherLinkedInUrls(`<a href="https://linkedin.com/in/karolpwilczynski">x</a><a href="${L.LINKEDIN_URL}">y</a>`), ["https://linkedin.com/in/karolpwilczynski"]);
});

// ---------- extra: one English spelling of the job title ----------
Deno.test("repo: job title spelled 'Counsellor' everywhere (no American 'Counselor')", () => {
  for (const p of [...allPages, "script.js", "llms.txt"]) assert.doesNotMatch(read(p), /\bCounselor\b/, p);
  assert.match(read("index.html"), /Counsellor, Implementation Division/);
});

// ---------- extra: the English text of a job or a school stands next to the Polish one ----------
// It used to live in script.js, matched by position on the list: a new first job took over the titles
// of the next one in the English version, and every selector still matched.
Deno.test("repo: English texts are not matched to list items by their position", () => {
  const { text } = languageSelectors(read("script.js"));
  assert.deepEqual(text.filter((s) => /:nth/.test(s)), []);
});
Deno.test("repo: every job and school on the timeline carries its English text", () => {
  assert.deepEqual(L.timelineWithoutEnglish(read("index.html")), []);
  assert.ok((read("index.html").match(/class="(emp|edu)-title"/g) ?? []).length >= 11, "timeline found");
});
Deno.test("negative: a timeline entry without English is seen, a bare year range is fine", () => {
  const html = '<div id="panel-employment"><ul><span class="emp-date">2026–obecnie</span><span class="edu-date">2013–2018</span><span class="emp-title" data-en="Law">Prawo</span><span class="edu-school">Uniwersytet</span><span class="emp-company" data-en="">Urząd</span></ul></div>';
  assert.deepEqual(L.timelineWithoutEnglish(html), ["2026–obecnie", "Uniwersytet", "Urząd"]);
});

// ---------- extra: LanguageManager selectors still hit something on the home page ----------

/** attrTranslations kept with the former carousel code (ProjectShowcase), whose markup is gone on purpose. */
const KEPT_FOR_CAROUSEL = new Set([".showcase-prev", ".showcase-next", ".showcase-dots", ".showcase-carousel"]);

Deno.test("repo: every LanguageManager selector matches an element in index.html", () => {
  const tree = parseTree(read("index.html"));
  const { text, attr } = languageSelectors(read("script.js"));
  assert.ok(text.length > 0 && attr.length > 0, "selectors found in script.js");
  const dead = [...text, ...attr.filter((s) => !KEPT_FOR_CAROUSEL.has(s))].filter((s) => countMatches(tree, s) === 0);
  assert.deepEqual(dead, []);
});
Deno.test("negative: selector engine counts and misses as it should", () => {
  const tree = parseTree('<section id="p"><h2 class="t x">A</h2><ul><li><b class="e">1</b><li><b class="e">2</b></ul><a href="#k">k</a></section>');
  assert.equal(countMatches(tree, "#p .t"), 1);
  assert.equal(countMatches(tree, "#p li:nth-child(2) .e"), 1);
  assert.equal(countMatches(tree, 'a[href="#k"]'), 1);
  assert.equal(countMatches(tree, "#q .t"), 0);
  assert.throws(() => countMatches(tree, "a > b"), /unsupported/);
});

// ---------- extra: sign-up form on /teksty/ ----------
Deno.test("repo: sign-up form posts nowhere or to the mailing list provider, and nothing is pre-ticked", () => {
  const form = read("teksty/index.html").match(/<form[\s\S]*?<\/form>/)?.[0] ?? "";
  assert.match(form, /action="(https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\/[^"]+)?"/);
  assert.doesNotMatch(form, /\schecked\b/, "consent must be the reader's own action");
  assert.match(form, /name="NEWSLETTER"/);
});
