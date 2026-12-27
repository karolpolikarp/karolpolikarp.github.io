// Text added without data-en stays Polish in the English version and nothing reports it, so every page is
// searched for Polish text outside the translated elements. Run: deno task test (only --allow-read).
import assert from "node:assert/strict";
import * as L from "./lib.js";
import { languageSelectors, matcher } from "./selector.js";

const ROOT = new URL("../../../", import.meta.url);
const read = (p) => L.normalize(Deno.readTextFileSync(new URL(p, ROOT)));
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const NOT_PROSE = new Set(["title", "pre", "code", "script", "style"]);
const NAME = /^(©.*)?(Karol( Polikarp)? )?Wilczyński$/;
const words = (t) => t.toLowerCase().replace(/&[a-z#0-9]+;/g, " ").match(/\p{L}{3,}/gu) ?? [];

/**
 * Words that are Polish for sure: they stand on the Polish side of some data-en pair and in no English text.
 * Learned from the pages, so nobody has to keep a list ("Projekty", "Koszt", "Decyzja" have no Polish letters).
 */
export function polishVocabulary(htmls) {
  const pl = new Set(), en = new Set();
  for (const html of htmls) {
    const text = L.stripTemplates(L.stripNonMarkup(html));
    for (const m of text.matchAll(/\sdata-en="([^"]*)"[^>]*>([^<]+)</g)) words(m[2]).forEach((w) => pl.add(w));
    for (const m of text.matchAll(/\sdata-en(?:-[a-z]+)?="([^"]*)"/g)) words(m[1].replace(/<[^>]*>/g, " ")).forEach((w) => en.add(w));
  }
  return new Set([...pl].filter((w) => !en.has(w)));
}

/**
 * Polish text with no English version: outside data-en, data-en-html and the elements translated from script.js.
 * "Polish" means Polish letters, a common function word or a word of `vocabulary`. A text made only of words that
 * no other text uses slips through. Code, the author's name, hidden sections and samples marked lang="pl"
 * (meant to stay Polish) are skipped.
 */
export function polishWithoutEnglish(html, translated = [], vocabulary = new Set()) {
  const out = [], stack = [];
  const covers = translated.map(matcher);
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
  let m;
  const text = L.stripTemplates(L.stripNonMarkup(html)).replace(/<!DOCTYPE[^>]*>/i, "");
  while ((m = re.exec(text))) {
    if (m[4]) {
      const t = m[4].replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
      if (NAME.test(t) || !(/[ąćęłńóśźż]|(^|\s)(i|w|z|na|do|nie|oraz|dla|od|po|przez)\s/i.test(t) || words(t).some((w) => vocabulary.has(w)))) continue;
      const covered = stack.some((s) => /display:\s*none/.test(s.attrs.style ?? "") || "data-en" in s.attrs || "data-en-html" in s.attrs || (s.attrs.lang === "pl" && s.name !== "html") ||
        NOT_PROSE.has(s.name) || covers.some((matches) => matches(s)));
      if (!covered) out.push(t.slice(0, 80));
      continue;
    }
    const name = m[2].toLowerCase();
    if (m[1]) { const i = stack.findLastIndex((s) => s.name === name); if (i >= 0) stack.splice(i); continue; }
    if (VOID.has(name) || /\/\s*$/.test(m[3])) continue;
    if ((name === "li" || name === "p") && stack.at(-1)?.name === name) stack.pop();
    const attrs = L.attrs(m[0]);
    stack.push({ name, attrs, classes: (attrs.class ?? "").split(/\s+/), children: [], parent: stack.at(-1) ?? null });
  }
  return out;
}
const pages = ["index.html", ...L.casePagePaths(ROOT), "teksty/index.html", ...L.articlePagePaths(ROOT)];
/** #emailDisplay: its text is replaced by EmailProtection (script.js) in both languages. */
const FROM_SCRIPT = [...languageSelectors(read("script.js")).text, "#emailDisplay"];
Deno.test("repo: no Polish text without an English version", () => {
  const vocabulary = polishVocabulary(pages.map(read));
  assert.ok(vocabulary.has("projekty") && !vocabulary.has("python"), "vocabulary learned from the pages");
  // one list for all pages, so one run shows everything that is missing
  assert.deepEqual(pages.flatMap((p) => polishWithoutEnglish(read(p), FROM_SCRIPT, vocabulary).map((t) => `${p}: ${t}`)), []);
});
Deno.test("negative: Polish text without data-en is seen", () => {
  assert.deepEqual(polishWithoutEnglish('<p>Zażółć gęślą jaźń</p><p data-en="x">Zażółć</p><pre>z kodu ż</pre><p lang="pl">Próbka w języku polskim</p>'), ["Zażółć gęślą jaźń"]);
  const known = polishVocabulary(['<h2 data-en="Projects">Projekty</h2><p data-en="Python code">Kod Python</p>']);
  assert.deepEqual([...known], ["projekty", "kod"]);
  assert.deepEqual(polishWithoutEnglish('<h2>Projekty</h2><p>Python</p><ul class="nav"><li><a href="#p">Projekty</a></li></ul>', ['.nav a[href="#p"]'], known), ["Projekty"]);
});

// ---------- the same for names read only by screen readers ----------
/** aria-label / alt with no English version next to it (data-en-aria, data-en-alt); `ids` are translated from script.js. */
const SAME_IN_ENGLISH = new Set(["GitHub", "LinkedIn", "Menu", "Karol Polikarp Wilczyński"]);
export function namesWithoutEnglish(html, ids) {
  const pairs = [["aria-label", "data-en-aria"], ["alt", "data-en-alt"]];
  return L.tags(L.stripTemplates(L.stripNonMarkup(html))).flatMap((t) =>
    pairs.filter(([pl, en]) => t.attrs[pl] && !(en in t.attrs) && !ids.has(t.attrs.id) && !SAME_IN_ENGLISH.has(t.attrs[pl])).map(([pl]) => `${t.name} ${pl}="${t.attrs[pl].slice(0, 60)}"`));
}
Deno.test("repo: every aria-label and alt has an English version", () => {
  const ids = new Set(["langToggle", ...languageSelectors(read("script.js")).attr.filter((s) => s.startsWith("#")).map((s) => s.slice(1))]);
  assert.deepEqual(pages.flatMap((p) => namesWithoutEnglish(read(p), ids).map((t) => `${p}: ${t}`)), []);
});
Deno.test("negative: a label without English is seen, an empty alt is fine", () => {
  const html = '<button aria-label="Motyw"></button><img alt=""><img alt="Zrzut" data-en-alt="Screenshot"><a id="emailLink" aria-label="E-mail"></a>';
  assert.deepEqual(namesWithoutEnglish(html, new Set(["emailLink"])), ['button aria-label="Motyw"']);
});
