// Small page effects of script.js that had only a "does it load" test: nav background, clock, scroll progress,
// reveal on scroll, the observer of NumberScramble, TechHighlighter.mark and the particles loader.
import assert from "node:assert/strict";
import { FakeElement, loadScript, readRepo } from "./harness.js";

const scrollTo = (page, y) => { page.window.scrollY = page.window.pageYOffset = y; page.window.fire("scroll"); page.runFrames(); };
/** The observer that watches for `el` (the fake IntersectionObserver does not record targets by itself). */
function withObserverLog(run) {
  const page = run();
  for (const io of page.io.instances) io.unobserved = [];
  for (const io of page.io.instances) io.unobserve = (el) => io.unobserved.push(el);
  return page;
}

Deno.test("nav: the background appears below 100 px and goes away at the top", () => {
  const nav = new FakeElement();
  const page = loadScript({ elements: { ".nav": [nav] } });
  scrollTo(page, 100);
  assert.equal(nav.classList.contains("nav-scrolled"), false, "exactly 100 px");
  scrollTo(page, 101);
  assert.ok(nav.classList.contains("nav-scrolled"));
  scrollTo(page, 0);
  assert.equal(nav.classList.contains("nav-scrolled"), false);
});
Deno.test("nav: many scroll events before a frame cost one frame", () => {
  const page = loadScript({ elements: { ".nav": [new FakeElement()] } });
  for (let i = 0; i < 20; i++) page.window.fire("scroll");
  assert.equal(page.runFrames(), 1);
});

Deno.test("clock: shows the local time as HH:MM at once", () => {
  for (const [time, shown] of [["09:05", "09:05"], ["23:59", "23:59"], ["00:00", "00:00"]]) {
    const clock = new FakeElement({ id: "clock" });
    loadScript({ byId: { clock }, clock: `2026-01-02T${time}:00` });
    assert.equal(clock.textContent, shown);
  }
});

function progressPage(o = {}) {
  const bar = new FakeElement();
  const page = loadScript({ elements: { ".scroll-progress-bar": [bar] }, ...o });
  page.html.scrollHeight = 1800; // window.innerHeight is 800, so 1000 px to scroll
  return { bar, page };
}
Deno.test("scroll progress: the bar follows the page and never exceeds its width", () => {
  const { bar, page } = progressPage();
  scrollTo(page, 250);
  assert.equal(bar.style.transform, "scaleX(0.25)");
  scrollTo(page, 5000);
  assert.equal(bar.style.transform, "scaleX(1)");
  page.html.scrollHeight = 800;
  page.window.fire("resize");
  assert.equal(bar.style.transform, "scaleX(0)", "nothing to scroll");
});
Deno.test("scroll progress: off under reduced motion", () => {
  const { bar, page } = progressPage({ reducedMotion: true });
  scrollTo(page, 250);
  assert.equal(bar.style.transform, undefined);
});

Deno.test("reveal: an element shows once it is on screen, not before, and is then left alone", () => {
  const el = new FakeElement();
  const page = withObserverLog(() => loadScript({ elements: { ".fade-in-up": [el] } }));
  const io = page.io.instances.find((x) => x.options?.rootMargin === "0px 0px -100px 0px");
  io.cb([{ target: el, isIntersecting: false }]);
  assert.equal(el.classList.contains("animated"), false);
  io.cb([{ target: el, isIntersecting: true }]);
  assert.ok(el.classList.contains("animated"));
  assert.deepEqual(io.unobserved, [el]);
});

Deno.test("reveal: section headers wait for the scroll, but never under reduced motion", () => {
  const header = new FakeElement();
  const page = loadScript({ elements: { ".section-header": [header] } });
  assert.equal(header.style.opacity, "0");
  page.io.instances.find((x) => x.options?.threshold === 0.2).cb([{ target: header, isIntersecting: true }]);
  assert.equal(header.style.opacity, "1");
  const still = new FakeElement();
  loadScript({ reducedMotion: true, elements: { ".section-header": [still] } });
  assert.equal(still.style.opacity, undefined);
});

Deno.test("number scramble: rolls once when the number is on screen; never under reduced motion", () => {
  const el = new FakeElement({ text: "550" });
  const page = withObserverLog(() => loadScript({ elements: { ".scramble-num": [el] } }));
  const { io } = page.mods.NumberScramble;
  io.cb([{ target: el, isIntersecting: false }]);
  assert.equal(el.classList.contains("is-rolling"), false);
  io.cb([{ target: el, isIntersecting: true }]);
  assert.ok(el.classList.contains("is-rolling"));
  assert.deepEqual(io.unobserved, [el]);
  assert.equal(loadScript({ reducedMotion: true }).mods.NumberScramble.io, undefined);
});

Deno.test("tech highlighter: wraps each name and keeps the text around it", () => {
  const page = loadScript();
  const replaced = [];
  const textNode = (text, inKw = false) => ({
    nodeValue: text,
    parentElement: { classList: { contains: (c) => inKw && c === "kw" } },
    parentNode: { replaceChild: (frag) => replaced.push(frag.parts) },
  });
  const nodes = [textNode("Bot w Pythonie i Python na Flask."), textNode("Python", true), textNode("bez nazw")];
  let i = 0;
  page.document.createTreeWalker = () => ({ nextNode: () => nodes[i++] ?? null });
  page.document.createDocumentFragment = () => ({ parts: [], appendChild(n) { this.parts.push(n.nodeValue ?? `<${n.className}>${n.textContent}`); } });
  page.mods.TechHighlighter.mark(new FakeElement());
  assert.deepEqual(replaced, [["Bot w Pythonie i ", "<kw>Python", " na ", "<kw>Flask", "."]], "already wrapped and plain text stay");
});

// ---------- particles loader: import() cannot run in the fake browser, so it is swapped for a recorder ----------
function loaderPage(byId) {
  const source = readRepo("script.js");
  assert.ok(source.includes("import('/particles.js"), "the loader imports /particles.js");
  const page = loadScript({ byId, source: source.replace("import('/particles.js", "window.importModule('/particles.js") });
  const loaded = [];
  const state = { failuresHandled: 0 };
  // a module that fails to load: the loader has to hand over a .catch() that swallows it
  page.window.importModule = (path) => { loaded.push(path); return { catch(fn) { fn(new Error("offline")); state.failuresHandled++; } }; };
  return { page, loaded, state };
}
Deno.test("particles: fetched after the load event, only on a page with a canvas, a failure is harmless", () => {
  const home = loaderPage({ heroParticles: new FakeElement() });
  assert.equal(home.loaded.length, 0, "not before load");
  home.page.window.fire("load");
  assert.equal(home.loaded.length, 1);
  assert.match(home.loaded[0], /^\/particles\.js\?v=\d+$/);
  assert.equal(home.state.failuresHandled, 1);
  assert.match(String(home.page.logs.warn[0]?.[0]), /particles/, "and leaves a trace in the console");
  const caseStudy = loaderPage({});
  caseStudy.page.window.fire("load");
  assert.equal(caseStudy.loaded.length, 0);
});
