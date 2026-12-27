// particles.js in a fake page: its text runs with a recording createMorph instead of the real engine, which
// needs a canvas. Checks what each scene asks for, the failure of one scene and the search for a free spot.
import assert from "node:assert/strict";
import { readRepo } from "./harness.js";
const SRC = readRepo("particles.js").replace(/^import [^;]+;$/m, "").replace(/^init\(\);$/m, "");
/** particles.js with a recording createMorph and a canvas without 2d context (fallback glyph sizes). */
function load({ throwOn = () => false } = {}) {
  const made = [];
  const warnings = [];
  const cls = () => { const s = new Set(); return { add: (c) => s.add(c), remove: (c) => s.delete(c), has: (c) => s.has(c) }; };
  const parent = { classList: cls() };
  const hero = { clientWidth: 1440, clientHeight: 900, classList: cls(), closest: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1440, height: 900 }), querySelectorAll: () => [] };
  const finale = { parentElement: parent };
  const document = {
    readyState: "complete", fonts: { check: () => true, load: () => Promise.resolve([]) },
    createElement: () => ({ getContext: () => null }), querySelector: () => null, querySelectorAll: () => [],
    addEventListener() {}, removeEventListener() {},
    getElementById: (id) => ({ heroParticles: hero, finaleParticles: finale })[id] ?? null,
  };
  const createMorph = (canvas, options) => { if (throwOn(canvas === hero ? "hero" : "finale")) throw new Error("unreadable canvas"); made.push([canvas === hero ? "hero" : "finale", options]); return { refresh() {}, reshape() {}, destroy() {} }; };
  const Obs = class { observe() {} disconnect() {} };
  const mods = new Function("document", "createMorph", "INK", "lineRects", "ResizeObserver", "MutationObserver", "requestIdleCallback", "globalThis", "matchMedia", "console",
    `${SRC}\nreturn { init, freeSpot };`)(document, createMorph, ["#f00", "#0f0", "#00f", "#ff0"], () => [], Obs, Obs, (fn) => fn(), { requestIdleCallback: true }, () => ({ matches: false }), { warn: (msg) => warnings.push(msg) });
  return { ...mods, warnings, made, hero, parent };
}
Deno.test("particles: the hero draws dust only, the finale waits for the viewport", async () => {
  const p = load();
  await p.init();
  const opt = Object.fromEntries(p.made);
  assert.deepEqual([opt.hero.count, opt.hero.mobileCount], [0, 0]);
  assert.ok(opt.hero.dust > 0);
  assert.equal(opt.finale.startOnVisible, true);
  assert.ok(p.hero.classList.has("is-live") && p.parent.classList.has("is-live"));
});
Deno.test("particles: a canvas that cannot be read keeps the static look, the other scene still runs", async () => {
  const p = load({ throwOn: (w) => w === "hero" });
  await p.init();
  assert.equal(p.hero.classList.has("is-live"), false);
  assert.deepEqual(p.made.map((m) => m[0]), ["finale"]);
  assert.deepEqual(p.warnings, ["particles: hero scene not started"]);
});
Deno.test("particles: freeSpot keeps the sign clear of the text and inside the canvas", () => {
  const { freeSpot } = load();
  const text = [[420, 200, 1020, 700]];
  const s = freeSpot(1440, 900, 80, text);
  assert.ok(s && s.size >= 96);
  const boxes = [[s.xp - 0.27 * s.size, s.xp + 0.27 * s.size], [s.xt - 0.64 * s.size, s.xt + 0.64 * s.size]];
  for (const [l, r] of boxes) {
    assert.ok(l >= 0 && r <= 1440, "inside");
    const hitsY = s.y + 0.5 * s.size > 200 && s.y - 0.5 * s.size < 700;
    assert.ok(!hitsY || r <= 420 || l >= 1020, "clear of the text");
  }
  assert.equal(freeSpot(1440, 900, 80, [[0, 0, 1440, 900]]), null);
});
