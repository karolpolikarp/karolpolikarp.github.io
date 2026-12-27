// Pure helpers for the site consistency checks (site_test.js).
// Every function takes text, not a path, so each check can be tested on a string in memory.

/** Pages checked: explicit list, no *.html glob (untracked HTML files live in the root). */
export const PAGES_WITH_ASSETS = ["index.html", "teksty/index.html"]; // case pages are appended from case/ at runtime
export const CASE_DIR = "case";

/** Case studies are on hold since 2026-10-26: noindex, out of sitemap, llms.txt and home links. */
export const CASE_STUDIES_ON_HOLD = true;

/** @param {string} text */
export const normalize = (text) => text.replace(/\r\n/g, "\n");

/** Remove HTML comments and the contents of <script> and <style> (tags stay, bodies go). */
export function stripNonMarkup(html) {
  return normalize(html)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b([^>]*)>[\s\S]*?<\/\1>/gi, "<$1$2></$1>");
}

/** Also drop <template> contents (inert markup, not rendered). */
export function stripTemplates(html) {
  return html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, "");
}

/** @param {string} tagText e.g. `<a href="x" class='y'>` */
export function attrs(tagText) {
  /** @type {Record<string, string>} */
  const out = {};
  const re = /([^\s=<>"'/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  const inner = tagText.replace(/^<\/?[a-zA-Z0-9-]+/, "").replace(/\/?>$/, "");
  let m;
  while ((m = re.exec(inner))) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return out;
}

/** All opening tags: [{ name, attrs, raw, index }]. Input should already be stripped. */
export function tags(html) {
  const out = [];
  const re = /<([a-zA-Z][a-zA-Z0-9-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/g;
  let m;
  while ((m = re.exec(html))) {
    out.push({ name: m[1].toLowerCase(), attrs: attrs(m[0]), raw: m[0], index: m.index });
  }
  return out;
}

/** Distinct values of `style.css?v=` and `script.js?v=` in one page. */
export function cacheBusters(html) {
  const text = normalize(html);
  const get = (file) => [...new Set([...text.matchAll(new RegExp(`${file.replace(".", "\\.")}\\?v=(\\d+)`, "g"))].map((m) => m[1]))];
  return { style: get("style.css"), script: get("script.js") };
}

/** Parsed JSON-LD blocks; throws with the block number on invalid JSON. */
export function jsonLd(html) {
  const blocks = [...normalize(html).matchAll(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/gi)];
  return blocks.map((m, i) => {
    try {
      return JSON.parse(m[1]);
    } catch (e) {
      throw new Error(`JSON-LD block ${i + 1}: ${/** @type {Error} */ (e).message}`);
    }
  });
}

/** Flat list of JSON-LD nodes (top-level objects and @graph members). */
export function jsonLdNodes(html) {
  return jsonLd(html).flatMap((d) => (Array.isArray(d["@graph"]) ? d["@graph"] : [d]));
}

const ofType = (node, type) => [].concat(node["@type"] ?? []).includes(type);

export function profileDateModified(html) {
  return jsonLdNodes(html).find((n) => ofType(n, "ProfilePage"))?.dateModified ?? null;
}

export function sitemapLastmods(xml) {
  return [...normalize(xml).matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1].trim());
}

export function llmsDate(text) {
  return normalize(text).match(/^Aktualizacja:\s*(\d{4}-\d{2}-\d{2})/m)?.[1] ?? null;
}

const normUrl = (u) => u.trim().replace(/\/+$/, "");

/** Sorted sets for comparison: ItemList item URLs and `.g-main` hrefs. */
export function itemListVsTiles(html) {
  const list = jsonLdNodes(html).find((n) => ofType(n, "ItemList"));
  const fromLd = (list?.itemListElement ?? []).map((e) => normUrl((e.item ?? e).url ?? ""));
  const fromTiles = tags(stripNonMarkup(html))
    .filter((t) => t.name === "a" && (t.attrs.class ?? "").split(/\s+/).includes("g-main"))
    .map((t) => normUrl(t.attrs.href ?? ""));
  return { ld: [...new Set(fromLd)].sort(), tiles: [...new Set(fromTiles)].sort() };
}

/** Local asset references (absolute or relative), without query or hash. */
export function localRefs(html) {
  const out = [];
  for (const t of tags(stripNonMarkup(html))) {
    for (const key of ["src", "href", "poster", "data-video", "data-src"]) {
      if (t.attrs[key] !== undefined) out.push(t.attrs[key]);
    }
    if (t.attrs.srcset) out.push(...t.attrs.srcset.split(",").map((s) => s.trim().split(/\s+/)[0]));
  }
  return out
    .filter((u) => u && !/^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i.test(u))
    .map((u) => u.replace(/[?#].*$/, ""))
    .filter((u) => u !== "" && u !== "/");
}

/**
 * Resolve a local reference to a repo path; directory URLs map to index.html.
 * @param {string} ref
 * @param {string} pagePath e.g. "case/zorza/index.html"
 */
export function resolveRef(ref, pagePath) {
  const base = pagePath.includes("/") ? pagePath.slice(0, pagePath.lastIndexOf("/") + 1) : "";
  const parts = (ref.startsWith("/") ? ref.slice(1) : base + ref).split("/");
  const stack = [];
  for (const p of parts) {
    if (p === "..") stack.pop();
    else if (p !== ".") stack.push(p);
  }
  let path = stack.join("/");
  if (path === "" || path.endsWith("/")) path += "index.html";
  return decodeURIComponent(path);
}

/** Ids defined in a page (markup only, templates included: they are cloned in). */
export function ids(html) {
  return tags(stripNonMarkup(html)).map((t) => t.attrs.id).filter((v) => v !== undefined);
}

export function duplicateIds(html) {
  const seen = new Set();
  const dup = new Set();
  for (const id of ids(html)) (seen.has(id) ? dup : seen).add(id);
  return [...dup];
}

/** Fragment targets referenced in a page: `#x`, `/#x` hrefs and aria-controls / aria-labelledby ids. */
export function fragmentRefs(html, { pageIsHome }) {
  const out = [];
  for (const t of tags(stripNonMarkup(html))) {
    const href = t.attrs.href;
    if (href !== undefined) {
      const m = href.match(/^#(.+)$/) ?? (pageIsHome ? href.match(/^\/#(.+)$/) : null);
      if (m) out.push({ id: decodeURIComponent(m[1]), page: "self" });
      else if (!pageIsHome && /^\/#.+/.test(href)) out.push({ id: href.slice(2), page: "home" });
    }
    for (const key of ["aria-controls", "aria-labelledby", "aria-describedby"]) {
      if (t.attrs[key]) for (const id of t.attrs[key].split(/\s+/)) out.push({ id, page: "self" });
    }
  }
  return out;
}

/** Elements carrying data-en (plain text swap) that also contain child elements. */
export function dataEnWithChildren(html) {
  const text = stripNonMarkup(html);
  const out = [];
  const re = /<([a-zA-Z][a-zA-Z0-9-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*?)\sdata-en\s*=\s*("[^"]*"|'[^']*')((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>/g;
  let m;
  while ((m = re.exec(text))) {
    if (/<[a-zA-Z]/.test(m[5])) out.push(m[0].slice(0, 80));
  }
  return out;
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const SVG_VOIDISH = /\/>$/;
// Elements HTML lets you leave open; not tracked.
const OPTIONAL_CLOSE = new Set(["li", "p", "dt", "dd", "option", "tr", "td", "th", "thead", "tbody", "tfoot", "colgroup", "html", "head", "body"]);

/** Unbalanced tags as messages ("unclosed <div>" / "stray </span>"). */
export function unbalancedTags(html) {
  const text = stripNonMarkup(html);
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/g;
  const stack = [];
  const problems = [];
  let m;
  while ((m = re.exec(text))) {
    const name = m[2].toLowerCase();
    if (VOID.has(name) || OPTIONAL_CLOSE.has(name) || name === "!doctype") continue;
    if (!m[1]) {
      if (!SVG_VOIDISH.test(m[0])) stack.push(name);
      continue;
    }
    const at = stack.lastIndexOf(name);
    if (at === -1) problems.push(`stray </${name}>`);
    else {
      for (const open of stack.splice(at)) if (open !== name) problems.push(`unclosed <${open}>`);
    }
  }
  return problems.concat(stack.map((n) => `unclosed <${n}>`));
}

export function robotsMeta(html) {
  return tags(stripNonMarkup(html)).find((t) => t.name === "meta" && t.attrs.name === "robots")?.attrs.content ?? null;
}

export function homeLinksToCase(html) {
  return tags(stripTemplates(stripNonMarkup(html)))
    .filter((t) => t.name === "a" && /^(https:\/\/karolwilczynski\.com)?\/case\//.test(t.attrs.href ?? ""))
    .map((t) => t.attrs.href);
}

/** Icon paths from a web manifest. */
export function manifestIcons(json) {
  return (JSON.parse(json).icons ?? []).map((i) => i.src);
}

// ---------- accessibility rules added in sprint task 05 (2026-12-14) ----------

const NOTICE = /nowa karta|nowej karcie|new tab|aria-describedby\s*=/i;

const decodeEntities = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/**
 * `target="_blank"` links that do not announce the new tab (aria-describedby, or "nowa karta" /
 * "nowej karcie" in the label or text). Also checks links inside `data-en-html` markup, which
 * replaces the Polish markup when the page switches to English.
 */
export function newTabLinksWithoutNotice(html) {
  const text = stripNonMarkup(html);
  const links = (src) => [...src.matchAll(/<a\b[^>]*target\s*=\s*["']_blank["'][^>]*>[\s\S]*?<\/a>/gi)].map((m) => m[0]);
  const english = [...text.matchAll(/data-en-html\s*=\s*"([^"]*)"/g)].map((m) => decodeEntities(m[1]));
  return [...links(text), ...english.flatMap(links)].filter((a) => !NOTICE.test(a)).map((a) => a.slice(0, 100));
}

/** The Start button label the screen reader hears (WCAG 2.5.3: contains the visible "Start"). */
export const START_LABEL = { pl: "Start: na górę strony", en: "Start: back to top" };

export function startButtonLabels(html) {
  return tags(stripNonMarkup(html))
    .filter((t) => t.name === "button" && (t.attrs.class ?? "").split(/\s+/).includes("start-button"))
    .map((t) => ({ pl: t.attrs["aria-label"] ?? null, en: t.attrs["data-en-aria"] ?? null }));
}

export const LINKEDIN_URL = "https://www.linkedin.com/in/karolpwilczynski/";

/** LinkedIn profile links that differ from LINKEDIN_URL. */
export function otherLinkedInUrls(html) {
  return tags(stripNonMarkup(html))
    .map((t) => t.attrs.href ?? "")
    .filter((h) => /linkedin\.com\/in\//i.test(h) && h !== LINKEDIN_URL);
}
