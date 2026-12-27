// A very small CSS selector engine over a parsed HTML tree, enough for the selectors in
// LanguageManager (script.js): descendant combinator, tag, #id, .class, [attr] / [attr="v"],
// :nth-child(n). Anything else throws, so an unsupported selector is noticed, not skipped.
import { stripNonMarkup } from "./lib.js";

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** Parse markup into a tree of { name, attrs, classes, children, parent }; the root also has `all` (document order). */
export function parseTree(html) {
  const root = { name: "#root", attrs: {}, classes: [], children: [], parent: null, all: [] };
  let cur = root;
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  const markup = stripNonMarkup(html);
  let m;
  while ((m = re.exec(markup))) {
    const name = m[2].toLowerCase();
    if (m[1]) {
      for (let n = cur; n && n !== root; n = n.parent) {
        if (n.name === name) { cur = n.parent; break; }
      }
      continue;
    }
    const attrs = {};
    for (const a of m[3].matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? "";
    }
    // an open <li> / <p> closes at the next sibling of the same kind
    if ((name === "li" || name === "p") && cur.name === name) cur = cur.parent;
    const node = { name, attrs, classes: (attrs.class ?? "").split(/\s+/), children: [], parent: cur };
    cur.children.push(node);
    root.all.push(node);
    if (!VOID.has(name) && !/\/\s*$/.test(m[3])) cur = node;
  }
  return root;
}

function parseCompound(part) {
  const c = { tag: null, id: null, classes: [], attrs: [], nth: null };
  const re = /^([a-zA-Z][a-zA-Z0-9-]*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]|:nth-child\((\d+)\)/g;
  let pos = 0;
  let m;
  while ((m = re.exec(part)) && m.index === pos) {
    if (m[1]) c.tag = m[1].toLowerCase();
    else if (m[2]) c.id = m[2];
    else if (m[3]) c.classes.push(m[3]);
    else if (m[4]) c.attrs.push([m[4], m[5]]);
    else c.nth = Number(m[6]);
    pos = re.lastIndex;
  }
  if (pos !== part.length) throw new Error(`unsupported selector part: ${part}`);
  return c;
}

function matches(node, c) {
  if (c.tag && node.name !== c.tag) return false;
  if (c.id && node.attrs.id !== c.id) return false;
  if (!c.classes.every((x) => node.classes.includes(x))) return false;
  if (!c.attrs.every(([k, v]) => (v === undefined ? k in node.attrs : node.attrs[k] === v))) return false;
  if (c.nth !== null && node.parent.children.indexOf(node) + 1 !== c.nth) return false;
  return true;
}

/** A test for one selector without commas ("a b"): node => does it match. */
export function matcher(sel) {
  const parts = sel.split(/\s+/).map(parseCompound);
  const last = parts.pop();
  return (node) => {
    if (!matches(node, last)) return false;
    let i = parts.length - 1;
    for (let a = node.parent; a && i >= 0; a = a.parent) if (matches(a, parts[i])) i--;
    return i < 0;
  };
}

/** Number of elements matching a selector list ("a b, c"). */
export function countMatches(tree, selectorList) {
  let total = 0;
  for (const sel of selectorList.split(",").map((s) => s.trim())) total += tree.all.filter(matcher(sel)).length;
  return total;
}

/** Selectors used by LanguageManager.translations and .attrTranslations in script.js. */
export function languageSelectors(scriptText) {
  const grab = (name) => {
    const start = scriptText.indexOf(`${name}: [`);
    if (start < 0) throw new Error(`${name} not found in script.js`);
    const end = scriptText.indexOf("\n    ],", start);
    return [...scriptText.slice(start, end).matchAll(/^\s*\['((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1].replace(/\\'/g, "'"));
  };
  return { text: grab("translations"), attr: grab("attrTranslations") };
}
