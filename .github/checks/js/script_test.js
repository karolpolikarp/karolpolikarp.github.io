// Tests for script.js logic in a fake browser (harness.js). Run: deno task test
import assert from "node:assert/strict";
import { FakeElement, loadScript } from "./harness.js";

// ---------- robustness: a page without any of the elements must not throw ----------
const variants = {
  "default": {},
  "reduced motion": { reducedMotion: true },
  "localStorage throws": { storageThrows: true },
};
for (const [name, opts] of Object.entries(variants)) {
  Deno.test(`robust: script.js loads on an empty page (${name})`, () => {
    const page = loadScript(opts);
    assert.equal(typeof page.mods.LanguageManager.setLanguage, "function");
    assert.equal(typeof page.window.cats?.show, "function");
  });
}
Deno.test("robust: script.js loads on an empty page (no IntersectionObserver)", () => {
  const page = loadScript({ withIntersectionObserver: false });
  assert.equal(typeof page.window.cats?.show, "function");
});
Deno.test("robust: without IntersectionObserver .fade-in-up elements are shown at once", () => {
  const el = new FakeElement();
  loadScript({ withIntersectionObserver: false, elements: { ".fade-in-up": [el] } });
  assert.ok(el.classList.contains("animated"));
});

Deno.test("robust: load, scroll and two language switches on an empty page", () => {
  const page = loadScript();
  page.window.fire("load");
  page.window.fire("scroll");
  page.mods.LanguageManager.setLanguage("en", true);
  page.mods.LanguageManager.setLanguage("pl", true);
  assert.equal(page.html.lang, "pl");
  assert.equal(page.store.get("lang"), "pl");
});

// ---------- Konami code ----------
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
function konamiPage(source) {
  const page = loadScript(source ? { source } : {});
  let shown = 0;
  page.mods.cats.show = () => { shown++; };
  return { page, shown: () => shown };
}
Deno.test("konami: the exact sequence opens the cats", () => {
  const { page, shown } = konamiPage();
  KONAMI.forEach((k) => page.key(k));
  assert.equal(shown(), 1);
});
Deno.test("konami: three Ups at the start still work", () => {
  const { page, shown } = konamiPage();
  ["ArrowUp", ...KONAMI].forEach((k) => page.key(k));
  assert.equal(shown(), 1);
});
Deno.test("konami: incomplete sequence does nothing", () => {
  const { page, shown } = konamiPage();
  KONAMI.slice(0, -1).forEach((k) => page.key(k));
  page.key("x");
  assert.equal(shown(), 0);
});
Deno.test("konami: capital B A (Caps Lock) still works", () => {
  const { page, shown } = konamiPage();
  [...KONAMI.slice(0, 8), "B", "A"].forEach((k) => page.key(k));
  assert.equal(shown(), 1);
});
Deno.test("konami: typed twice in a row opens twice", () => {
  const { page, shown } = konamiPage();
  [...KONAMI, ...KONAMI].forEach((k) => page.key(k));
  assert.equal(shown(), 2);
});

// ---------- TechHighlighter regex ----------
Deno.test("tech highlighter: whole terms only", () => {
  const { TechHighlighter } = loadScript().mods;
  const hits = (s) => [...s.matchAll(TechHighlighter.re)].map((m) => m[0]);
  assert.deepEqual(hits("Claude Code i Python w Next.js"), ["Claude Code", "Python", "Next.js"]);
  assert.deepEqual(hits("model GPT-4o-mini"), []);
  assert.deepEqual(hits("Claude’a"), []);
  assert.deepEqual(hits("Stream Decka, nie Stream Deck"), ["Stream Decka", "Stream Deck"]);
});

// ---------- EmailProtection.decode ----------
Deno.test("email protection: decodes to an address on the site domain", () => {
  const email = loadScript().mods.EmailProtection.decode();
  assert.match(email, /^[a-z0-9._-]+@[a-z0-9-]+\.[a-z]{2,}$/);
  assert.ok(email.endsWith("@karolwilczynski.com"));
});

// ---------- NumberScramble.play ----------
Deno.test("number scramble: keeps length and separators, cleans up after the last frame", () => {
  const page = loadScript();
  const el = new FakeElement({ text: "1 234,5%" });
  page.mods.NumberScramble.play(el);
  assert.ok(el.classList.contains("is-rolling"));
  page.runFrames(50, 3);
  const roll = el.dataset.roll;
  assert.equal(Array.from(roll).length, Array.from("1 234,5%").length);
  assert.equal(roll[1], " ");
  assert.equal(roll[5], ",");
  assert.equal(roll[7], "%");
  page.runFrames(100);
  assert.equal(el.classList.contains("is-rolling"), false);
  assert.equal("roll" in el.dataset, false);
  assert.equal(el.textContent, "1 234,5%");
});

// ---------- LanguageManager ----------
function langPage({ revealed = false } = {}) {
  const text = new FakeElement({ text: "Cześć", attrs: { "data-en": "Hello" } });
  const rich = new FakeElement({ html: "<b>Projekty</b>", attrs: { "data-en-html": "<b>Projects</b>" } });
  const aria = new FakeElement({ attrs: { "aria-label": "Zamknij", "data-en-aria": "Close" } });
  const emailLink = new FakeElement({ id: "emailLink", attrs: { "aria-label": "E-mail: pokaż adres" } });
  const emailDisplay = new FakeElement({ id: "emailDisplay", text: "[kliknij]" });
  const page = loadScript({
    elements: {
      "[data-en], [data-en-html]": [text, rich],
      "[data-en-aria]": [aria],
      "#emailLink": [emailLink],
    },
    byId: { emailLink, emailDisplay },
  });
  if (revealed) {
    emailLink.dataset.revealed = "true";
    emailDisplay.textContent = "adres@example.org";
  }
  return { page, text, rich, aria, emailLink, emailDisplay };
}
Deno.test("language: PL -> EN -> PL restores text, markup and aria-label", () => {
  const { page, text, rich, aria, emailDisplay } = langPage();
  const L = page.mods.LanguageManager;
  L.setLanguage("en", false);
  assert.equal(text.textContent, "Hello");
  assert.equal(rich.innerHTML, "<b>Projects</b>");
  assert.equal(aria.getAttribute("aria-label"), "Close");
  assert.equal(emailDisplay.textContent, "[click]");
  assert.equal(page.html.lang, "en");
  L.setLanguage("pl", false);
  assert.equal(text.textContent, "Cześć");
  assert.equal(rich.innerHTML, "<b>Projekty</b>");
  assert.equal(aria.getAttribute("aria-label"), "Zamknij");
  assert.equal(emailDisplay.textContent, "[kliknij]");
});
Deno.test("language: a revealed e-mail keeps its address in the label and display", () => {
  const { page, emailLink, emailDisplay } = langPage({ revealed: true });
  page.mods.LanguageManager.setLanguage("en", false);
  assert.equal(emailLink.getAttribute("aria-label"), "Email: adres@example.org");
  assert.equal(emailDisplay.textContent, "adres@example.org");
  page.mods.LanguageManager.setLanguage("pl", false);
  assert.equal(emailLink.getAttribute("aria-label"), "E-mail: adres@example.org");
});
Deno.test("language: saved 'en' is applied on load", () => {
  const page = loadScript({ storage: { lang: "en" } });
  assert.equal(page.mods.LanguageManager.currentLang, "en");
  assert.equal(page.html.lang, "en");
});

// ---------- module isolation ----------
Deno.test("isolation: a module whose init() throws does not stop the modules after it", () => {
  // EmailProtection.init reads #emailLink; make that lookup throw, then check a later module still ran.
  const page = loadScript({
    byId: new Proxy({}, { get: (_t, id) => { if (id === "emailLink") throw new Error("boom"); return undefined; } }),
    allowInitErrors: true,
  });
  assert.deepEqual(page.logs.error.map(([msg]) => msg), ["EmailProtection.init failed"]);
  assert.equal(typeof page.mods.TechHighlighter.re, "object", "TechHighlighter.init ran after the failure");
  assert.equal(typeof page.window.cats?.show, "function");
});

// ---------- SafeStorage ----------
Deno.test("safe storage: reads and writes, and swallows a throwing localStorage", () => {
  const ok = loadScript().mods.SafeStorage;
  ok.set("k", "v");
  assert.equal(ok.get("k"), "v");
  const broken = loadScript({ storageThrows: true }).mods.SafeStorage;
  assert.doesNotThrow(() => broken.set("k", "v"));
  assert.equal(broken.get("k"), null);
});

// ---------- ThemeManager ----------
Deno.test("theme: toggle flips data-theme, aria-pressed and saves the choice", () => {
  const toggle = new FakeElement({ id: "themeToggle" });
  const page = loadScript({ byId: { themeToggle: toggle } });
  assert.equal(toggle.getAttribute("aria-pressed"), "true", "dark on load");
  toggle.listeners.click[0]();
  assert.equal(page.html.getAttribute("data-theme"), "light");
  assert.equal(toggle.getAttribute("aria-pressed"), "false");
  assert.equal(page.store.get("theme"), "light");
  toggle.listeners.click[0]();
  assert.equal(page.html.getAttribute("data-theme"), "dark");
  assert.equal(page.store.get("theme"), "dark");
});

// ---------- HeroTabs ----------
function tabsPage() {
  const names = ["employment", "education", "skills"];
  const tabs = names.map((n, i) => {
    const t = new FakeElement({ dataset: { tab: n } });
    if (i === 0) t.classList.add("active");
    return t;
  });
  const panels = names.map((n) => new FakeElement({ id: `panel-${n}` }));
  const byId = Object.fromEntries(panels.map((p) => [p.id, p]));
  loadScript({ elements: { ".hero-tab": tabs, ".hero-tab-panel": panels }, byId });
  const key = (tab, k) => tab.listeners.keydown[0]({ key: k, preventDefault() {} });
  const state = () => tabs.map((t) => t.getAttribute("aria-selected") === "true" ? 1 : 0).join("");
  return { tabs, panels, key, state };
}
Deno.test("hero tabs: roving tabindex on load", () => {
  const { tabs } = tabsPage();
  assert.deepEqual(tabs.map((t) => t.getAttribute("tabindex")), ["0", "-1", "-1"]);
});
Deno.test("hero tabs: arrows wrap, Home and End jump, panel follows", () => {
  const { tabs, panels, key, state } = tabsPage();
  key(tabs[0], "ArrowRight");
  assert.equal(state(), "010");
  assert.ok(panels[1].classList.contains("active"));
  assert.equal(panels[0].classList.contains("active"), false);
  key(tabs[1], "End");
  assert.equal(state(), "001");
  key(tabs[2], "ArrowRight");
  assert.equal(state(), "100", "wraps to the first");
  key(tabs[0], "ArrowLeft");
  assert.equal(state(), "001", "wraps to the last");
  key(tabs[2], "Home");
  assert.equal(state(), "100");
  assert.deepEqual(tabs.map((t) => t.getAttribute("tabindex")), ["0", "-1", "-1"]);
});
Deno.test("hero tabs: other keys do nothing, click activates", () => {
  const { tabs, key, state } = tabsPage();
  key(tabs[0], "a");
  assert.equal(state(), "000", "no change before any activation");
  tabs[2].listeners.click[0]();
  assert.equal(state(), "001");
});
