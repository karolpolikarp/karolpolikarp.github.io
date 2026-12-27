// Decorative modules of script.js in the fake browser: TalksMap, GablotaVideo, ScrollMotion, CaseVisuals.
import assert from "node:assert/strict";
import { FakeElement, loadScript } from "./harness.js";

/** Give an element its own querySelector / querySelectorAll answers. */
function withQuery(el, map) {
  el.querySelector = (sel) => (map[sel] ?? [])[0] ?? null;
  el.querySelectorAll = (sel) => map[sel] ?? [];
  return el;
}
const fire = (el, type, evt = {}) => (el.listeners[type] ?? []).forEach((fn) => fn({ type, stopPropagation() {}, ...evt }));
const mouse = { pointerType: "mouse" };
const touch = { pointerType: "touch" };

// ---------- TalksMap ----------
function talksPage({ wide = false, reducedMotion = false } = {}) {
  const cities = ["warszawa", "krakow"];
  const pins = cities.map((c) => new FakeElement({ dataset: { city: c } }));
  const svg = new FakeElement({ attrs: { viewBox: "0 0 600 400" } });
  const map = withQuery(new FakeElement(), { ".tm-pin": pins, svg: [svg] });
  const times = ["2025-07-21", "2024-03-01"].map((d) => new FakeElement({ attrs: { datetime: d } }));
  const items = cities.map((c, i) => withQuery(new FakeElement({ dataset: { city: c } }), { time: [times[i]] }));
  const section = withQuery(new FakeElement({ id: "wystapienia" }), { ".talks-map": [map], ".talk[data-city]": items, ".talk": items });
  const year = new FakeElement({ id: "talksBigYear", text: "" });
  const page = loadScript({
    reducedMotion,
    media: { "(min-width: 960px)": wide },
    byId: { wystapienia: section, talksBigYear: year },
  });
  const active = () => pins.map((p) => (p.classList.contains("is-active") ? 1 : 0)).join("");
  const docClick = () => page.document.fire("click");
  const pointerdown = (type) => page.document.fire("pointerdown", { pointerType: type });
  return { page, pins, map, svg, items, year, active, docClick, pointerdown };
}
Deno.test("talks map: mouse hover on an event lights its pin, leaving clears it", () => {
  const t = talksPage();
  fire(t.items[1], "pointerenter", mouse);
  assert.equal(t.active(), "01");
  assert.ok(t.map.classList.contains("has-active"));
  assert.ok(t.items[1].classList.contains("is-active"));
  fire(t.items[1], "pointerleave", mouse);
  assert.equal(t.active(), "00");
  fire(t.items[0], "pointerenter", touch);
  assert.equal(t.active(), "00", "emulated touch hover ignored");
});
Deno.test("talks map: a tap pins a city, a second tap or a tap elsewhere clears it", () => {
  const t = talksPage();
  t.pointerdown("touch");
  fire(t.pins[0], "click");
  assert.equal(t.active(), "10");
  fire(t.pins[0], "click");
  assert.equal(t.active(), "00");
  fire(t.pins[1], "click");
  t.docClick();
  assert.equal(t.active(), "00");
});
Deno.test("talks map: a mouse click on a pin changes nothing (hover already shows it)", () => {
  const t = talksPage();
  t.pointerdown("mouse");
  fire(t.pins[0], "click");
  assert.equal(t.active(), "00");
});
Deno.test("talks map: pins drop in once when the map scrolls into view", () => {
  const t = talksPage();
  assert.ok(t.map.classList.contains("is-armed"));
  const io = t.page.io.instances.find((i) => i.options?.threshold === 0.4);
  io.cb([{ isIntersecting: true, target: t.map }]);
  assert.ok(t.map.classList.contains("is-in"));
  assert.equal(talksPage({ reducedMotion: true }).map.classList.contains("is-armed"), false, "static under reduced motion");
});
Deno.test("talks map: wide screen crops the map, the middle event sets city and year", () => {
  const t = talksPage({ wide: true });
  assert.equal(t.svg.getAttribute("viewBox"), "100 40 410 290");
  const io = t.page.io.instances.find((i) => i.options?.rootMargin === "-48% 0px -48% 0px");
  io.cb([{ isIntersecting: true, target: t.items[0] }]);
  assert.equal(t.active(), "10");
  assert.equal(t.year.textContent, "2025");
  assert.equal(talksPage({ wide: false }).svg.getAttribute("viewBox"), "0 0 600 400", "narrow keeps the full map");
});

// ---------- GablotaVideo ----------
function videoPage({ fine = true, reducedMotion = false } = {}) {
  const tile = new FakeElement();
  const shot = new FakeElement({ dataset: { video: "/assets/videos/zorza.mp4" } });
  shot.closestEl = tile;
  tile.appendChild(shot);
  loadScript({ reducedMotion, media: { "(hover: hover) and (pointer: fine)": fine }, elements: { ".g-shot[data-video]": [shot] } });
  const video = () => shot.children.find((c) => c.className === "g-video");
  return { tile, shot, video };
}
Deno.test("gablota video: the clip loads on first hover and stops on leave", () => {
  const { tile, shot, video } = videoPage();
  assert.equal(video(), undefined, "nothing loaded before hover");
  fire(tile, "pointerenter");
  const v = video();
  assert.equal(v.src, "/assets/videos/zorza.mp4");
  assert.equal(v.muted, true);
  assert.equal(v.getAttribute("aria-hidden"), "true");
  assert.ok(v.playing);
  fire(v, "playing");
  assert.ok(shot.classList.contains("is-playing"));
  fire(tile, "pointerleave");
  assert.equal(v.playing, false);
  assert.equal(v.currentTime, 0);
  assert.equal(shot.classList.contains("is-playing"), false);
  fire(tile, "pointerenter");
  assert.equal(shot.children.length, 1, "same clip reused");
});
Deno.test("gablota video: leaving before the clip starts cancels its download", () => {
  const { tile, shot, video } = videoPage();
  fire(tile, "pointerenter");
  const v = video();
  fire(tile, "pointerleave");
  // pause() alone keeps downloading; dropping src and calling load() is what aborts the request
  assert.equal(v.hasAttribute("src"), false);
  assert.equal(v.loads, 1);
  fire(tile, "pointerenter");
  assert.equal(v.src, "/assets/videos/zorza.mp4", "the next hover starts over");
  assert.ok(v.playing);
  assert.equal(shot.children.length, 1);
});
Deno.test("gablota video: a clip that has played once is kept", () => {
  const { tile, video } = videoPage();
  fire(tile, "pointerenter");
  const v = video();
  fire(v, "playing");
  fire(tile, "pointerleave");
  fire(tile, "pointerenter");
  fire(tile, "pointerleave"); // left again before it resumed
  assert.equal(video(), v);
  assert.equal(v.src, "/assets/videos/zorza.mp4");
});
Deno.test("gablota video: no clip on touch screens or under reduced motion", () => {
  for (const opts of [{ fine: false }, { reducedMotion: true }]) {
    const { tile, video } = videoPage(opts);
    fire(tile, "pointerenter");
    fire(tile, "focusin");
    assert.equal(video(), undefined, JSON.stringify(opts));
  }
});
Deno.test("gablota video: focus moving inside the tile keeps it playing", () => {
  const { tile, shot, video } = videoPage();
  fire(tile, "focusin");
  fire(tile, "focusout", { relatedTarget: shot });
  assert.ok(video().playing);
  fire(tile, "focusout", { relatedTarget: null });
  assert.equal(video().playing, false);
});

// ---------- ScrollMotion ----------
Deno.test("scroll motion: tiles entering together get 70 ms steps in reading order, capped at 6", () => {
  const tiles = Array.from({ length: 9 }, () => new FakeElement());
  const grid = withQuery(new FakeElement(), { ":scope > .g-tile, :scope > .g-tools, :scope > .ds-tile": tiles });
  const page = loadScript({ elements: { ".gablota-grid, .ds-bento": [grid] } });
  assert.ok(grid.classList.contains("is-motion"));
  const io = page.io.instances.find((i) => i.options?.rootMargin === "0px 0px 8% 0px");
  // reported out of order: the delay still follows document order
  io.cb([...tiles].reverse().map((target) => ({ target, isIntersecting: true })));
  assert.deepEqual(tiles.map((t) => t.style["--d"]), ["0ms", "70ms", "140ms", "210ms", "280ms", "350ms", "420ms", "420ms", "420ms"]);
  assert.ok(tiles.every((t) => t.classList.contains("is-in")));
});
Deno.test("scroll motion: nothing armed under reduced motion", () => {
  const grid = withQuery(new FakeElement(), { ":scope > .g-tile, :scope > .g-tools, :scope > .ds-tile": [new FakeElement()] });
  loadScript({ reducedMotion: true, elements: { ".gablota-grid, .ds-bento": [grid] } });
  assert.equal(grid.classList.contains("is-motion"), false);
});
function decisionsPage({ wide, heights }) {
  const list = new FakeElement();
  heights.forEach((h) => {
    const c = new FakeElement();
    c.classList.add("case-decision");
    c.offsetHeight = h;
    list.appendChild(c);
  });
  const page = loadScript({ media: { "(min-width: 900px)": wide }, elements: { ".case-decisions": [list] } });
  page.runFrames();
  return list;
}
Deno.test("scroll motion: decision cards stack only on wide screens when they fit under the nav", () => {
  // innerHeight 800: room = 800 - 96 - 3*14 - 24 = 638 px for every card but the last
  const fits = decisionsPage({ wide: true, heights: [600, 638, 2000] });
  assert.ok(fits.classList.contains("is-stack"));
  assert.equal(fits.style["--n"], "3");
  assert.equal(fits.children[2].style["--i"], "2");
  assert.equal(decisionsPage({ wide: true, heights: [639, 100, 100] }).classList.contains("is-stack"), false, "a card too tall");
  assert.equal(decisionsPage({ wide: false, heights: [100, 100, 100] }).classList.contains("is-stack"), false, "narrow screen");
});

// ---------- CaseVisuals ----------
function casePage({ reducedMotion = false, lang } = {}) {
  const bars = [new FakeElement(), new FakeElement()];
  bars[1].style["--i"] = "5"; // set by hand in the HTML: kept
  const chart = withQuery(new FakeElement(), { ".cc-bar": bars });
  const edge = new FakeElement({ attrs: { id: "e1", "marker-end": "url(#a)" } });
  edge.getTotalLength = () => 180;
  const fig = withQuery(new FakeElement(), { ".cd-edge": [edge] });
  fig.appendChild(edge);
  const video = new FakeElement({ dataset: { src: "/assets/videos/clip.mp4" } });
  const host = new FakeElement();
  host.appendChild(video);
  video.closestEl = host;
  const page = loadScript({
    reducedMotion,
    storage: lang ? { lang } : {},
    elements: { ".case": [new FakeElement()], ".case-chart": [chart], ".case-diagram": [fig], ".case-media video[data-src]": [video] },
  });
  const ioWith = (threshold) => page.io.instances.find((i) => i.options?.threshold === threshold);
  const button = () => host.children.find((c) => c.className === "case-media-toggle");
  return { page, chart, bars, fig, edge, video, host, ioWith, button };
}
Deno.test("case visuals: charts are armed with a stagger index and revealed once", () => {
  const c = casePage();
  assert.ok(c.chart.classList.contains("is-armed"));
  assert.deepEqual(c.bars.map((b) => b.style["--i"]), ["0", "5"]);
  c.ioWith(0.3).cb([{ target: c.chart, isIntersecting: true }]);
  assert.ok(c.chart.classList.contains("is-visible"));
});
Deno.test("case visuals: every diagram edge gets a pulse clone timed by its length", () => {
  const c = casePage();
  const pulse = c.edge.afterEl;
  assert.equal(pulse.getAttribute("class"), "cd-pulse");
  assert.equal(pulse.hasAttribute("id") || pulse.hasAttribute("marker-end"), false);
  assert.equal(pulse.style["--len"], "180.0");
  assert.equal(pulse.style["--dur"], "2.00s");
  c.ioWith(0.15).cb([{ target: c.fig, isIntersecting: true }]);
  assert.ok(c.fig.classList.contains("is-visible"));
  c.ioWith(0.15).cb([{ target: c.fig, isIntersecting: false }]);
  assert.equal(c.fig.classList.contains("is-visible"), false);
});
Deno.test("case visuals: a clip loads and plays only on screen, the button pauses it", () => {
  const c = casePage();
  assert.equal(c.video.src, undefined, "not loaded off screen");
  assert.equal(c.button().getAttribute("aria-label"), "Zatrzymaj nagranie");
  c.ioWith(0.35).cb([{ target: c.video, isIntersecting: true }]);
  assert.equal(c.video.src, "/assets/videos/clip.mp4");
  assert.ok(c.video.playing);
  fire(c.button(), "click");
  assert.equal(c.video.playing, false);
  assert.ok(c.button().classList.contains("is-paused"));
  assert.equal(c.button().getAttribute("aria-label"), "Odtwórz nagranie");
  fire(c.button(), "click");
  assert.ok(c.video.playing);
  c.ioWith(0.35).cb([{ target: c.video, isIntersecting: false }]);
  assert.equal(c.video.playing, false, "paused off screen");
});
Deno.test("case visuals: English labels, and nothing armed under reduced motion", () => {
  assert.equal(casePage({ lang: "en" }).button().getAttribute("aria-label"), "Pause the clip");
  const still = casePage({ reducedMotion: true });
  assert.equal(still.chart.classList.contains("is-armed"), false);
  assert.equal(still.button(), undefined);
});

// ---------- what happens later: rotation, errors, a hidden tab, another language ----------
Deno.test("talks map: turning to a wide screen crops the map, a narrow one ignores the scroll position", () => {
  const t = talksPage({ wide: false });
  t.page.io.instances.find((i) => i.options?.rootMargin === "-48% 0px -48% 0px").cb([{ isIntersecting: true, target: t.items[0] }]);
  assert.equal(t.active(), "00");
  t.page.setMedia("(min-width: 960px)", true);
  assert.equal(t.svg.getAttribute("viewBox"), "100 40 410 290");
});
Deno.test("gablota video: a clip that fails to load gives the screenshot back", () => {
  const { tile, shot, video } = videoPage();
  fire(tile, "pointerenter");
  fire(video(), "playing");
  fire(video(), "error");
  assert.equal(shot.classList.contains("is-playing"), false);
});
Deno.test("case visuals: hidden tab pauses, label follows the language, a broken clip loses its button", () => {
  const c = casePage();
  c.ioWith(0.35).cb([{ target: c.video, isIntersecting: true }]);
  c.page.document.hidden = true;
  c.page.document.fire("visibilitychange");
  assert.equal(c.video.playing, false);
  c.page.mods.LanguageManager.setLanguage("en", false);
  assert.equal(c.button().getAttribute("aria-label"), "Pause the clip");
  const b = c.button();
  fire(c.video, "error");
  assert.equal(b.isConnected, false);
});
