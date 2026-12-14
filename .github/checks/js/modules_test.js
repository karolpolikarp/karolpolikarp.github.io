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
