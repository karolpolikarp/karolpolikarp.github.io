// particle-morph.js: import with stubbed browser globals, exports and lineRects branches.
import assert from "node:assert/strict";

const g = /** @type {any} */ (globalThis);
const mq = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
let rects = []; // client rects returned for every text node by the stub Range
let walkerNodes = []; // text nodes the stub TreeWalker yields
g.matchMedia ??= mq;
g.NodeFilter ??= { SHOW_TEXT: 4 };
g.document ??= {
  hidden: false,
  addEventListener() {},
  createRange: () => ({ selectNodeContents() {}, getClientRects: () => rects }),
  createTreeWalker: () => {
    let i = 0;
    return { nextNode: () => walkerNodes[i++] ?? null };
  },
  createElement: () => ({ getContext: () => null }),
  querySelectorAll: () => [],
};
let visibility = "visible";
g.getComputedStyle ??= () => ({ visibility });

const mod = await import("../../../particle-morph.js");

const el = (box) => ({ getBoundingClientRect: () => box });
const BOX = { width: 100, height: 20, top: 0, left: 0 };

Deno.test("particle-morph: exports INK, createMorph and lineRects", () => {
  assert.deepEqual(Object.keys(mod).sort(), ["INK", "createMorph", "lineRects"]);
  assert.equal(mod.INK.length, 4);
  assert.equal(typeof mod.createMorph, "function");
});

Deno.test("lineRects: hidden element gives no rects", () => {
  visibility = "hidden";
  walkerNodes = [{ nodeValue: "tekst" }];
  rects = [{ width: 10, height: 10 }];
  assert.deepEqual(mod.lineRects(el(BOX)), []);
  visibility = "visible";
});

Deno.test("lineRects: one rect per rendered text line, empty ones skipped", () => {
  walkerNodes = [{ nodeValue: "  " }, { nodeValue: "linia" }];
  rects = [{ width: 50, height: 18 }, { width: 0, height: 18 }];
  assert.deepEqual(mod.lineRects(el(BOX)), [{ width: 50, height: 18 }]);
});

Deno.test("lineRects: no text falls back to the element box", () => {
  walkerNodes = [];
  assert.deepEqual(mod.lineRects(el(BOX)), [BOX]);
});

Deno.test("lineRects: no text and a zero box gives nothing", () => {
  walkerNodes = [];
  assert.deepEqual(mod.lineRects(el({ width: 0, height: 0 })), []);
});

// ---------- createMorph on a canvas whose pixels cannot be read back (anti-fingerprinting) ----------
class Observer { observe() {} disconnect() {} }
g.ResizeObserver ??= Observer;
g.IntersectionObserver ??= Observer;
g.MutationObserver ??= Observer;
g.document.documentElement ??= {};
g.devicePixelRatio ??= 1;
/** A canvas whose 2D context accepts every call; getImageData is counted and throws. */
function blockedCanvas() {
  const calls = { read: 0 };
  const ctx = new Proxy({}, {
    get: (t, k) => k in t ? t[k] : k === "getImageData" ? () => { calls.read++; throw new Error("blocked"); } : () => {},
  });
  const canvas = { getContext: () => ctx, clientWidth: 400, clientHeight: 200, width: 0, height: 0, addEventListener() {}, removeEventListener() {}, ...el(BOX) };
  return { canvas, ctx, calls };
}
function morph(count, noContext = false) {
  const { canvas, ctx, calls } = blockedCanvas();
  if (noContext) canvas.getContext = () => null;
  const before = [g.document.createElement, g.getComputedStyle];
  g.document.createElement = () => ({ getContext: () => ctx });
  g.getComputedStyle = () => ({ visibility, getPropertyValue: () => "" });
  try {
    mod.createMorph(canvas, { width: 400, height: 200, shapes: [() => {}, () => {}], count, mobileCount: count, dust: 10, colorVars: ["--pm-0"], sequence: [{ shape: 0, at: 0 }, { shape: 1, at: 1 }] });
  } finally {
    [g.document.createElement, g.getComputedStyle] = before;
  }
  return calls;
}
Deno.test("particle-morph: a dust-only scene never reads the canvas, so a blocked readback does not stop it", () => {
  assert.equal(morph(0).read, 0);
});
Deno.test("particle-morph: a scene with a sign still reports a blocked readback", () => {
  assert.throws(() => morph(5), /blocked/);
});
// Without this the dust-only scene starts, throws in the shared animation loop and stops the other canvas too.
Deno.test("particle-morph: a canvas without a 2D context is refused at the start, not in the animation loop", () => {
  assert.throws(() => morph(0, true), /no 2d context/);
});
