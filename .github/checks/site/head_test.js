// What search engines, social cards and the browser read outside the visible page: robots, sitemap, CNAME,
// manifest, absolute addresses, JSON-LD and the two scripts written straight into the HTML.
// A slip here takes the site out of search or breaks the saved theme, and nobody sees it on the page.
// Run: deno task test (only --allow-read).
import assert from "node:assert/strict";
import * as L from "./lib.js";

const ROOT = new URL("../../../", import.meta.url);
const read = (path) => L.normalize(Deno.readTextFileSync(new URL(path, ROOT)));
const exists = (path) => { try { Deno.statSync(new URL(path, ROOT)); return true; } catch { return false; } };
const SITE = "https://karolwilczynski.com";
const casePages = L.casePagePaths(ROOT);
const articles = L.articlePagePaths(ROOT);
const teksty = ["teksty/index.html", ...articles];
const pages = ["index.html", ...casePages, ...teksty];
const meta = (html, key, name) => L.tags(L.stripNonMarkup(html)).find((t) => t.name === "meta" && t.attrs[key] === name)?.attrs.content ?? null;

// ---------- <head> ----------
Deno.test("repo: every page declares Polish, a mobile viewport and an English title", () => {
  for (const p of pages) {
    const all = L.tags(L.stripNonMarkup(read(p)));
    assert.equal(all.find((t) => t.name === "html").attrs.lang, "pl", p);
    assert.match(meta(read(p), "name", "viewport") ?? "", /width=device-width/, p);
    assert.ok(all.find((t) => t.name === "title").attrs["data-en"], `${p}: data-en of <title>`);
  }
});
Deno.test("repo: the home page, /teksty/ and the articles may be indexed, the 404 page may not", () => {
  for (const p of ["index.html", ...teksty]) assert.match(meta(read(p), "name", "robots"), /^index, follow/, p);
  assert.match(meta(read("404.html"), "name", "robots") ?? "", /noindex/);
});

// ---------- robots.txt, sitemap.xml, CNAME, manifest ----------
/** Whether a robots.txt group closes or opens the whole site: { agents, allowsAll, blocksAll }[]. */
export function robotsGroups(text) {
  return text.split(/\n\s*\n/).map((g) => ({
    agents: [...g.matchAll(/^User-agent:\s*(\S+)/gim)].map((m) => m[1]),
    allowsAll: /^Allow:\s*\/\s*$/im.test(g),
    blocksAll: /^Disallow:\s*\/\s*$/im.test(g),
  })).filter((g) => g.agents.length);
}
/** Scrapers kept out on purpose (see the comment in robots.txt); everyone else may read the site. */
const BLOCKED_ON_PURPOSE = ["Amazonbot", "Bytespider", "CCBot"];
Deno.test("repo: robots.txt lets search engines and AI assistants in, and blocks only three scrapers", () => {
  const groups = robotsGroups(read("robots.txt"));
  assert.ok(groups.some((g) => g.agents.includes("*")) && groups.some((g) => g.agents.includes("GPTBot")), "both groups found");
  const blocked = groups.filter((g) => g.blocksAll || !g.allowsAll).flatMap((g) => g.agents).sort();
  assert.deepEqual(blocked, BLOCKED_ON_PURPOSE);
  assert.match(read("robots.txt"), new RegExp(`^Sitemap: ${SITE}/sitemap\\.xml$`, "m"));
});
Deno.test("negative: a closed robots.txt is seen", () => {
  assert.deepEqual(robotsGroups("# note\n\nUser-agent: *\nDisallow: /\n"), [{ agents: ["*"], allowsAll: false, blocksAll: true }]);
  assert.equal(robotsGroups("User-agent: *\nAllow: /\nDisallow: /docs/\n")[0].blocksAll, false);
});
Deno.test("repo: sitemap.xml, CNAME and the manifest describe this site", () => {
  const xml = read("sitemap.xml");
  // the home page, /teksty/ and the articles; no case studies while they are on hold (see "Case studies" in CLAUDE.md)
  const expected = [`${SITE}/`, ...teksty.map((p) => `${SITE}/${p.replace(/index\.html$/, "")}`)];
  assert.deepEqual([...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]).sort(), expected.sort());
  assert.deepEqual(L.unbalancedTags(xml.replace(/<\?.*?\?>/, "").replace(/image:/g, "image-")), []);
  assert.equal(read("CNAME").trim(), new URL(SITE).host);
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.deepEqual([m.start_url, m.scope, m.theme_color], ["/", "/", meta(read("index.html"), "name", "theme-color")]);
});

// ---------- files behind absolute addresses and CSS url() ----------
const OTHER_REPO = /^\/claude-usage-streamdeck\//; // a separate GitHub Pages project under the same domain
export function ownAddresses(text) {
  return [...text.matchAll(/https:\/\/karolwilczynski\.com(\/[^\s"'<>)\\]*)/g)].map((m) => m[1].replace(/[?#].*$/, "").replace(/[.,;:]+$/, "")).filter((p) => p !== "/" && !OTHER_REPO.test(p));
}
export function cssFiles(text) {
  return [...text.matchAll(/url\(\s*["']?(?!data:|#|https?:)([^"')]+)/g)].map((m) => m[1].replace(/[?#].*$/, ""));
}
Deno.test("repo: absolute addresses of this site and url() in CSS point at existing files", () => {
  const missing = [];
  const check = (file, list) => list.filter((p) => !exists(L.resolveRef(p, "index.html"))).forEach((p) => missing.push(`${file}: ${p}`));
  for (const f of [...pages, "404.html", "sitemap.xml", "llms.txt", "robots.txt"]) check(f, ownAddresses(read(f)));
  const styles = new Set(pages.flatMap((p) => [...read(p).matchAll(/<link rel="stylesheet" href="\/([^"?]+\.css)/g)].map((m) => m[1])));
  assert.ok(styles.has("style.css") && styles.has("teksty/artykul.css") && styles.has("teksty/teksty.css"), "stylesheets of the pages found");
  for (const f of [...styles, "404.html"]) check(f, cssFiles(read(f)));
  assert.deepEqual(missing, []);
});
Deno.test("negative: addresses are read without the query, data: and other sites are skipped", () => {
  assert.deepEqual(ownAddresses('"https://karolwilczynski.com/a.png?v=2", https://karolwilczynski.com/b/. https://karolwilczynski.com/ https://example.com/c'), ["/a.png", "/b/"]);
  assert.deepEqual(cssFiles("a{background:url('/x.webp?v=1')} b{background:url(data:image/png;base64,AA)} c{mask:url(#m)}"), ["/x.webp"]);
});

// ---------- JSON-LD and llms.txt ----------
const realDay = (d) => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d.slice(0, 10);
Deno.test("repo: every JSON-LD block is read by the checks and its dates are real days", () => {
  for (const p of pages) {
    const html = read(p);
    assert.ok(L.jsonLd(html).length > 0, p);
    assert.equal(L.jsonLd(html).length, html.match(/application\/ld\+json/g).length, `${p}: a block written differently would be skipped`);
    for (const n of L.jsonLdNodes(html)) for (const k of ["datePublished", "dateModified"]) if (n[k]) assert.ok(realDay(n[k]), `${p}: ${k} ${n[k]}`);
  }
  assert.ok(!realDay("2026-13-45") && !realDay("2026-02-30") && realDay("2026-02-28"));
});
Deno.test("repo: the person the project sites link to keeps the @id #person", () => {
  assert.ok(L.jsonLdNodes(read("index.html")).some((n) => n["@type"] === "Person" && n["@id"] === `${SITE}/#person`));
});
Deno.test("repo: every Gablota project is listed in llms.txt", () => {
  const llms = read("llms.txt");
  const { tiles } = L.itemListVsTiles(read("index.html"));
  assert.ok(tiles.length > 0, "tiles found");
  assert.deepEqual(tiles.filter((u) => !llms.includes(u)), []);
});

// ---------- scripts written into the HTML, which the linter does not read ----------
Deno.test("repo: the theme script in <head> restores the saved theme and survives blocked storage", () => {
  for (const p of pages) {
    const code = read(p).match(/<script>(try\{[\s\S]*?)<\/script>/)?.[1];
    assert.ok(code, p);
    const run = (getItem) => {
      const set = [];
      new Function("localStorage", "document", code)({ getItem }, { documentElement: { setAttribute: (k, v) => set.push([k, v]) } });
      return set;
    };
    assert.deepEqual(run((k) => (k === "theme" ? "light" : null)), [["data-theme", "light"]], p);
    assert.deepEqual(run(() => null), [], p);
    assert.deepEqual(run(() => { throw new Error("blocked"); }), [], p);
  }
});
Deno.test("repo: the Start button scrolls to the top, at once under reduced motion", () => {
  for (const p of pages) {
    const code = L.tags(L.stripNonMarkup(read(p))).find((t) => (t.attrs.class ?? "").split(/\s+/).includes("start-button")).attrs.onclick;
    const calls = [];
    const press = (reduce) => new Function("window", "matchMedia", code)({ scrollTo: (o) => calls.push(o) }, () => ({ matches: reduce }));
    press(false);
    press(true);
    assert.deepEqual(calls, [{ top: 0, behavior: "smooth" }, { top: 0, behavior: "auto" }], p);
  }
});

// ---------- the contact address ----------
Deno.test("repo: the address encoded in script.js is the one in security.txt", async () => {
  const { loadScript } = await import("../js/harness.js");
  const contact = read(".well-known/security.txt").match(/^Contact: mailto:(\S+)$/m)?.[1];
  // plain assert.ok: the message must not print either address
  assert.ok(contact && loadScript().mods.EmailProtection.decode() === contact, "the two addresses differ");
});
