// Articles (teksty/<slug>/index.html): the parts the other checks do not know about.
// Run: deno task test (only --allow-read).
import assert from "node:assert/strict";
import * as L from "./lib.js";

const ROOT = new URL("../../../", import.meta.url);
const read = (path) => L.normalize(Deno.readTextFileSync(new URL(path, ROOT)));
const articles = L.articlePagePaths(ROOT);
const markup = (p) => L.stripNonMarkup(read(p));
const WORDS_PER_MINUTE = 200;

/** Styles and scripts of the articles: { "/teksty/artykul.css": ["1"] }, with every ?v= found for a file. */
export function ownFiles(htmls) {
  /** @type {Record<string, string[]>} */
  const out = {};
  for (const html of htmls) {
    for (const m of html.matchAll(/(?:href|src)="(\/teksty\/[^"?]+\.(?:css|js))(?:\?v=(\d+))?"/g)) {
      out[m[1]] = [...new Set([...(out[m[1]] ?? []), m[2] ?? "none"])];
    }
  }
  return out;
}

/** The date as the reader sees it in both languages: ["25 grudnia 2026", "25 December 2026"]. */
export function shownDate(iso) {
  return ["pl-PL", "en-GB"].map((l) => new Intl.DateTimeFormat(l, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso)));
}

/** `<time>` of a piece of markup: [datetime, Polish text, English text]. */
export function timeTag(html) {
  const m = html.match(/<time datetime="([^"]+)" data-en="([^"]+)">([^<]+)</);
  return m ? [m[1], m[3].replace(/&nbsp;/g, " "), m[2]] : null;
}

/** Words the reader reads: the text of <article> without demos, code, sources, the author's note and drawings. */
export function readingWords(html) {
  const body = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
  const text = body
    .replace(/<section class="[^"]*\b(?:art-sources|ma-demo)\b[\s\S]*?<\/section>|<(aside|footer|svg|pre|nav)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&[a-z]+;/g, "");
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

Deno.test("repo: there is at least one article", () => {
  assert.ok(articles.length > 0);
});
Deno.test("repo: styles and scripts of the articles carry one ?v= each, and their braces are balanced", () => {
  const files = ownFiles(articles.map(markup));
  assert.ok(Object.keys(files).length >= 3, "files found");
  for (const [file, versions] of Object.entries(files)) {
    assert.ok(versions.length === 1 && versions[0] !== "none", `${file}: ?v= ${versions.join(", ")}`);
    if (file.endsWith(".css")) assert.equal(L.braceBalance(read(file.slice(1))), 0, file);
  }
});
Deno.test("negative: a file without ?v= and two versions of one file are seen", () => {
  assert.deepEqual(ownFiles(['<link href="/teksty/a.css?v=1"><script src="/teksty/x/a.js"></script>', '<link href="/teksty/a.css?v=2">']), { "/teksty/a.css": ["1", "2"], "/teksty/x/a.js": ["none"] });
});
Deno.test("repo: the date and the reading time shown in an article are the ones in its JSON-LD", () => {
  for (const p of articles) {
    const html = markup(p);
    const ld = L.articleData(read(p));
    assert.deepEqual(timeTag(html), [ld.datePublished, ...shownDate(ld.datePublished)], `${p}: <time>`);
    const minutes = Math.round(ld.wordCount / WORDS_PER_MINUTE);
    assert.match(html, new RegExp(`data-en="${minutes} min read">${minutes} min czytania<`), `${p}: ${minutes} min`);
    assert.equal(ld.wordCount, readingWords(html), `${p}: wordCount`);
  }
});
Deno.test("negative: reading words skip demos, sources, code and drawings; dates are written out in both languages", () => {
  const html = '<article><p data-en="One two">Raz&nbsp;dwa, trzy.</p><section class="art-full ma-demo"><p>demo</p></section><svg><text>x</text></svg><pre>kod</pre><section class="art-sources">z</section></article>';
  assert.equal(readingWords(html), 3);
  assert.deepEqual(shownDate("2026-01-05"), ["5 stycznia 2026", "5 January 2026"]);
  assert.deepEqual(timeTag('<time datetime="2026-01-05" data-en="6 January 2026">5&nbsp;stycznia 2026</time>'), ["2026-01-05", "5 stycznia 2026", "6 January 2026"]);
});
Deno.test("repo: the head of an article agrees with its JSON-LD, and the page links to no case study on hold", () => {
  for (const p of articles) {
    const html = markup(p);
    const ld = L.articleData(read(p));
    assert.equal(html.match(/<meta property="article:published_time" content="([^"]+)"/)?.[1], ld.datePublished, `${p}: published_time`);
    assert.equal(html.match(/<title[^>]*>([^<]+)</)?.[1], ld.headline, `${p}: <title>`);
    if (L.CASE_STUDIES_ON_HOLD) assert.deepEqual(L.homeLinksToCase(html), [], `${p}: links to /case/`);
  }
});
Deno.test("repo: every article ends with a link to the newsletter sign-up, and the sign-up is there", () => {
  assert.ok(L.tags(markup("teksty/index.html")).some((tag) => tag.attrs.id === "zapis"), "/teksty/#zapis exists");
  for (const p of articles) {
    const html = markup(p);
    const end = html.slice(html.lastIndexOf("art-key--main"), html.indexOf("art-sources"));
    assert.equal(L.tags(end).filter((tag) => tag.attrs.href === "/teksty/#zapis").length, 1, p);
  }
});
Deno.test("repo: scripts of the articles are loaded as modules, because they export functions to the tests", () => {
  for (const p of articles) {
    const own = L.tags(markup(p)).filter((t) => t.name === "script" && (t.attrs.src ?? "").startsWith("/teksty/"));
    assert.deepEqual(own.filter((t) => t.attrs.type !== "module").map((t) => t.raw), [], p);
  }
});

/** Translations that lost their text or a link: an empty data-en, or a data-en-html with another number of links. */
export function brokenTranslations(html) {
  const empty = [...html.matchAll(/<[a-z][^>]*\sdata-en(?:-[a-z]+)?="\s*"[^>]*>/g)].map((m) => m[0]);
  const links = (s) => (s.match(/<a /g) ?? []).length;
  const uneven = [...html.matchAll(/<(p|li|figcaption|span)\b[^>]*\sdata-en-html="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)]
    .filter((m) => links(m[2].replace(/&lt;/g, "<")) !== links(m[3])).map((m) => m[3].slice(0, 80));
  return [...empty, ...uneven];
}
Deno.test("repo: no translation of an article is empty or short of a link", () => {
  for (const p of articles) assert.deepEqual(brokenTranslations(markup(p)), [], p);
});
Deno.test("negative: an empty translation and a lost link are seen", () => {
  assert.equal(brokenTranslations('<p data-en="">a</p><p data-en-html="b">a <a href="x">c</a></p>').length, 2);
  assert.deepEqual(brokenTranslations('<p data-en-html="&lt;a href=&quot;y&quot;&gt;b&lt;/a&gt;"><a href="x">c</a></p>'), []);
});

/** Classes an article uses that no stylesheet knows; `hooks` are the ones only a script looks for. */
export function unstyledClasses(html, script, css) {
  const used = L.tags(html).flatMap((t) => (t.attrs.class ?? "").split(/\s+/)).filter((c) => /^(art|ma)-/.test(c));
  const states = [...script.matchAll(/classList\.(?:toggle|add)\('([\w-]+)'/g)].map((m) => m[1]);
  const hooks = new Set([...script.matchAll(/querySelector(?:All)?\('\.([\w-]+)/g)].map((m) => m[1]));
  const styled = new Set([...css.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]));
  return [...new Set([...used, ...states])].filter((c) => !styled.has(c) && !(hooks.has(c) && used.includes(c)));
}
Deno.test("repo: every class of an article, and every state its script sets, has a rule in the stylesheets", () => {
  for (const p of articles) {
    const html = markup(p);
    const files = Object.keys(ownFiles([html])).map((f) => f.slice(1));
    const text = (ext) => files.filter((f) => f.endsWith(ext)).map(read).join("\n");
    assert.deepEqual(unstyledClasses(html, text(".js"), text(".css").replace(/\/\*[\s\S]*?\*\//g, "")), [], p);
  }
});
Deno.test("negative: a renamed class and a renamed state are seen, a hook of the script is not", () => {
  const script = "querySelectorAll('.ma-live'); x.classList.toggle('is-done', true)";
  assert.deepEqual(unstyledClasses('<p class="art-key ma-live"></p>', script, ".art-kez {} .is-finished {}"), ["art-key", "is-done"]);
});
Deno.test("repo: every article is listed in llms.txt under its own title", () => {
  const llms = read("llms.txt");
  for (const p of articles) {
    const { url, headline } = L.articleData(read(p));
    assert.ok(llms.includes(`[${headline}](${url})`), `${p}: [${headline}](${url})`);
  }
});

/** Articles listed on /teksty/, in their order; links to other sites (case studies) do not count. */
export function listedArticles(html) {
  return [...html.matchAll(/<a class="tekst-link" href="(\/teksty\/[^"]+)">([\s\S]*?)<\/a>/g)].map((m) => {
    const title = m[2].match(/class="tekst-tytul" data-en="([^"]+)">([^<]*)</);
    return {
      path: m[1], title: [title?.[2].replace(/&nbsp;/g, " "), title?.[1]],
      time: timeTag(m[2]), minutes: m[2].match(/data-en="(\d+) min read">(\d+) min czytania</)?.slice(1).map(Number),
    };
  });
}
Deno.test("repo: /teksty/ lists every article once, newest first, with the article's title, date and reading time", () => {
  const expected = articles.map((p) => {
    const ld = L.articleData(read(p));
    const minutes = Math.round(ld.wordCount / WORDS_PER_MINUTE);
    const title = [ld.headline, markup(p).match(/<title data-en="([^"]+)"/)?.[1]];
    return { path: new URL(ld.url).pathname, title, time: [ld.datePublished, ...shownDate(ld.datePublished)], minutes: [minutes, minutes] };
  }).sort((a, b) => b.time[0].localeCompare(a.time[0]));
  assert.deepEqual(listedArticles(markup("teksty/index.html")), expected);
});
Deno.test("negative: a repeated entry is seen, a case study on another site is not an article", () => {
  const entry = (href) => `<a class="tekst-link" href="${href}"><span class="tekst-tytul" data-en="X">Iks</span></a>`;
  assert.equal(listedArticles(entry("/teksty/x/") + entry("/teksty/x/")).length, 2);
  assert.deepEqual(listedArticles(entry("https://zorza.karolwilczynski.com/x")), []);
});
Deno.test("repo: an article is served where it says, is in the sitemap, may be indexed and marks its tab in the menu", () => {
  const sitemap = L.sitemapDates(read("sitemap.xml"));
  for (const p of articles) {
    const html = markup(p);
    const url = `https://karolwilczynski.com/${p.replace(/index\.html$/, "")}`;
    const all = L.tags(html);
    assert.equal(L.articleData(read(p)).url, url, `${p}: JSON-LD url`);
    assert.equal(all.find((t) => t.attrs.rel === "canonical")?.attrs.href, url, `${p}: canonical`);
    assert.equal(all.find((t) => t.attrs.property === "og:url")?.attrs.content, url, `${p}: og:url`);
    assert.ok(url in sitemap, `${p}: sitemap.xml`);
    assert.match(L.robotsMeta(html) ?? "", /^index, follow/, `${p}: robots`);
    assert.deepEqual(all.filter((t) => t.name === "a" && t.attrs["aria-current"]).map((t) => t.attrs.href), ["/teksty/"], `${p}: menu`);
    const image = all.find((t) => t.attrs.property === "og:image")?.attrs.content ?? "";
    assert.ok(Deno.statSync(new URL(new URL(image).pathname.slice(1), ROOT)).isFile, `${p}: og:image`);
  }
});

Deno.test("repo: sources of an article are links, and every drawing is named or hidden from screen readers", () => {
  for (const p of articles) {
    const html = markup(p);
    const sources = html.slice(html.indexOf('class="art-sources'));
    const items = sources.slice(0, sources.indexOf("</ol>")).split(/<li\b/).slice(1);
    assert.ok(items.length > 0, `${p}: sources found`);
    assert.deepEqual(items.filter((li) => !/<a href="https:/.test(li)), [], p);
    const drawings = L.tags(html.slice(html.indexOf("<article"), html.indexOf("</article>"))).filter((t) => t.name === "svg");
    assert.ok(drawings.length > 0, `${p}: drawings found`);
    assert.deepEqual(drawings.filter((t) => !(t.attrs.role === "img" && t.attrs["aria-label"]) && t.attrs["aria-hidden"] !== "true").map((t) => t.raw), [], p);
  }
});

const plain = (s) => (s ?? "").replace(/&nbsp;/g, " ").trim();
/** Contents of an article: [anchor, Polish title, English title] of every link. */
export function contents(html) {
  const toc = html.match(/<nav class="art-toc"[\s\S]*?<\/nav>/)?.[0] ?? "";
  return [...toc.matchAll(/<a href="#([^"]+)"><b data-en="([^"]+)">([^<]+)<\/b>/g)].map((m) => [m[1], plain(m[3]), m[2]]);
}
/** Numbered parts of an article in the same shape; a part with a wrong numeral shows it instead of its anchor. */
export function parts(html) {
  return [...html.matchAll(/<section class="art-sec" id="([^"]+)" aria-labelledby="([^"]+)">\s*<header class="art-row"><div class="art-chapter"><b><span class="sr-only" data-en="Part">Część<\/span> (\d+)<\/b> <h2 id="([^"]+)" data-en="([^"]+)">([^<]+)</g)]
    .map((m, i) => [Number(m[3]) === i + 1 && m[2] === m[4] ? m[1] : `${m[1]}: ${m[3]}`, plain(m[6]), m[5]]);
}
Deno.test("repo: the contents of an article list its numbered parts, in order and under the same titles", () => {
  for (const p of articles) {
    const html = markup(p);
    assert.ok(parts(html).length > 1, `${p}: parts found`);
    assert.equal(parts(html).length, (html.match(/<section class="art-sec"/g) ?? []).length, `${p}: every part opens the same way`);
    assert.deepEqual(contents(html), parts(html), p);
  }
});
Deno.test("negative: a renamed part, a wrong numeral, a wrong order and a part without its heading band are seen", () => {
  const part = (n, title, id = "a", en = "A") =>
    `<section class="art-sec" id="${id}" aria-labelledby="t-${id}"><header class="art-row"><div class="art-chapter"><b><span class="sr-only" data-en="Part">Część</span> ${n}</b> <h2 id="t-${id}" data-en="${en}">${title}</h2>`;
  const toc = '<nav class="art-toc"><a href="#a"><b data-en="A">Raz&nbsp;dwa</b></a></nav>';
  assert.deepEqual(contents(toc), parts(part(1, "Raz dwa")));
  assert.notDeepEqual(contents(toc), parts(part(1, "Raz")));
  assert.notDeepEqual(contents(toc), parts(part(1, "Raz dwa", "a", "B")));
  assert.notDeepEqual(contents(toc), parts(part(2, "Raz dwa")));
  const two = '<nav class="art-toc"><a href="#a"><b data-en="A">Raz</b></a><a href="#b"><b data-en="B">Dwa</b></a></nav>';
  assert.deepEqual(contents(two), parts(part(1, "Raz") + part(2, "Dwa", "b", "B")));
  assert.notDeepEqual(contents(two), parts(part(1, "Dwa", "b", "B") + part(2, "Raz")));
  assert.equal(parts('<section class="art-sec" id="a" aria-labelledby="t-a"><h2 id="t-a" data-en="A">Raz</h2>').length, 0);
});
