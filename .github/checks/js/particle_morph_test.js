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
