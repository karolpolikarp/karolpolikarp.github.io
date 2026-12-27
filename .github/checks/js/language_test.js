// The PL/EN switch as a whole: click, saved choice, toggle label, page title and meta, alt, the event.
// (script_test.js covers the swap of texts and the e-mail label.)
import assert from "node:assert/strict";
import { FakeElement, loadScript, readRepo } from "./harness.js";

function page(storage = {}) {
  const toggle = new FakeElement({ id: "langToggle", attrs: { "aria-label": "PL EN: switch to English" } });
  const title = new FakeElement({ text: "Tytuł", attrs: { "data-en": "Title" } });
  const meta = new FakeElement({ attrs: { content: "Opis", "data-en-content": "Description" } });
  const img = new FakeElement({ attrs: { alt: "Zrzut", "data-en-alt": "Screenshot" } });
  const tab = new FakeElement({ text: "Wykształcenie" });
  const p = loadScript({
    storage,
    byId: { langToggle: toggle },
    elements: {
      "[data-en], [data-en-html]": [title],
      "[data-en-content]": [meta],
      "[data-en-alt]": [img],
      '.hero-tab[data-tab="education"]': [tab],
    },
  });
  const events = [];
  p.document.addEventListener("languagechange", (e) => events.push(e.detail.lang));
  return { p, toggle, title, meta, img, tab, events, click: () => toggle.listeners.click.forEach((fn) => fn()) };
}
const texts = (x) => [x.title.textContent, x.meta.getAttribute("content"), x.img.getAttribute("alt"), x.tab.textContent];
const PL = ["Tytuł", "Opis", "Zrzut", "Wykształcenie"];
const EN = ["Title", "Description", "Screenshot", "Education"];

Deno.test("language switch: one click turns the whole page English, the next one back", () => {
  const x = page();
  assert.deepEqual(texts(x), PL);
  x.click();
  assert.deepEqual(texts(x), EN);
  assert.equal(x.p.html.lang, "en");
  x.click();
  assert.deepEqual(texts(x), PL);
  assert.equal(x.p.html.lang, "pl");
});
Deno.test("language switch: the choice is saved and the rest of the page is told", () => {
  const x = page();
  x.click();
  assert.equal(x.p.store.get("lang"), "en");
  x.click();
  assert.equal(x.p.store.get("lang"), "pl");
  assert.deepEqual(x.events, ["en", "pl"]);
});
Deno.test("language switch: the button names the language it switches to", () => {
  const x = page();
  x.click();
  assert.ok(x.toggle.classList.contains("lang-en"));
  assert.equal(x.toggle.getAttribute("aria-label"), "PL EN: przełącz na polski");
  x.click();
  assert.equal(x.toggle.classList.contains("lang-en"), false);
  assert.equal(x.toggle.getAttribute("aria-label"), "PL EN: switch to English");
});
Deno.test("language switch: a page opened in English returns to the Polish originals", () => {
  const x = page({ lang: "en" });
  assert.deepEqual(texts(x), EN);
  assert.ok(x.toggle.classList.contains("lang-en"));
  x.click();
  assert.deepEqual(texts(x), PL);
});
Deno.test("language switch: an unknown saved value leaves the page Polish", () => {
  const x = page({ lang: "de" });
  assert.deepEqual(texts(x), PL);
  assert.equal(x.p.html.lang, "pl");
});

Deno.test("language switch: the hidden e-mail link is named in the current language", () => {
  const emailLink = new FakeElement({ id: "emailLink", attrs: { "aria-label": "E-mail: pokaż adres" } });
  const page = loadScript({ byId: { emailLink }, elements: { "#emailLink": [emailLink] } });
  page.mods.LanguageManager.setLanguage("en", false);
  assert.equal(emailLink.getAttribute("aria-label"), "Email: reveal address");
  page.mods.LanguageManager.setLanguage("pl", false);
  assert.equal(emailLink.getAttribute("aria-label"), "E-mail: pokaż adres");
});

// On /teksty/ the hidden address has its own words (data-en, data-en-aria), not the „[kliknij]” of the home page.
function emailWithOwnWords() {
  const emailLink = new FakeElement({ id: "emailLink", attrs: { "aria-label": "E-mail: pokaż adres", "data-en-aria": "Email: show address" } });
  const emailDisplay = new FakeElement({ id: "emailDisplay", text: "pokaż adres", attrs: { "data-en": "show address" } });
  const p = loadScript({ byId: { emailLink, emailDisplay }, elements: { "[data-en], [data-en-html]": [emailDisplay], "[data-en-aria]": [emailLink], "#emailLink": [emailLink] } });
  const shown = () => `${emailDisplay.textContent} | ${emailLink.getAttribute("aria-label")}`;
  return { shown, set: (lang) => p.mods.LanguageManager.setLanguage(lang, false), reveal: () => emailLink.listeners.click.forEach((fn) => fn({ preventDefault() {} })) };
}
Deno.test("language switch: a hidden e-mail address with its own data-en shows those words", () => {
  const x = emailWithOwnWords();
  x.set("en");
  assert.equal(x.shown(), "show address | Email: show address");
  x.set("pl");
  assert.equal(x.shown(), "pokaż adres | E-mail: pokaż adres");
});
Deno.test("language switch: a revealed e-mail address stays on the page, also when it has a data-en", () => {
  const x = emailWithOwnWords();
  x.reveal();
  const address = x.shown().split(" | ")[0];
  assert.match(address, /^[^\s@]+@[^\s@]+$/);
  x.set("en");
  assert.equal(x.shown(), `${address} | Email: ${address}`);
  x.set("pl");
  assert.equal(x.shown(), `${address} | E-mail: ${address}`);
});

// ---------- the same element must not get its English text from two places ----------
Deno.test("repo: texts listed in LanguageManager.translations have no data-en of their own", async () => {
  const { languageSelectors, parseTree, countMatches } = await import("../site/selector.js");
  const tree = parseTree(readRepo("index.html"));
  const { text } = languageSelectors(readRepo("script.js"));
  const withOwn = text.filter((s) => countMatches(tree, `${s}[data-en]`) + countMatches(tree, `${s}[data-en-html]`) > 0);
  assert.deepEqual(withOwn, []);
});
