// Loads script.js into a fake browser (no real DOM) for the JS tests.
// Not a test file itself (name does not match *_test.js).
//
// The fake DOM is deliberately tiny: document.querySelectorAll(sel) returns only what a test
// registered under that exact selector string, everything else is empty / null. That is enough
// to run every module's init() the way a page without those elements would, and to drive a few
// modules (LanguageManager, Konami, NumberScramble) with hand-made elements.

const ROOT = new URL("../../../", import.meta.url);
export const readRepo = (path) => Deno.readTextFileSync(new URL(path, ROOT)).replace(/\r\n/g, "\n");

/** Modules exposed to tests (top-level consts of script.js). */
const EXPORTS = ["SafeStorage", "ThemeManager", "LanguageManager", "EmailProtection", "TechHighlighter", "NumberScramble", "GitHubActivity", "cats"];

export class FakeElement {
  constructor({ id = "", text = "", html, attrs = {}, dataset = {} } = {}) {
    this.id = id;
    this._text = text;
    this._html = html ?? text;
    this.attributes = new Map(Object.entries(attrs));
    this.dataset = { ...dataset };
    this.style = { removeProperty: (k) => { delete this.style[k]; }, setProperty: (k, v) => { this.style[k] = v; }, getPropertyValue: (k) => this.style[k] ?? "" };
    this.closestEl = null;
    this.offsetHeight = 0;
    this.children = [];
    this.parent = null;
    this.focused = false;
    this.scrolledInto = null;
    this.matchesFocusable = false;
    this.isConnected = true;
    this.listeners = {};
    const classes = new Set();
    this.classList = {
      add: (...c) => c.forEach((x) => classes.add(x)),
      remove: (...c) => c.forEach((x) => classes.delete(x)),
      contains: (c) => classes.has(c),
      toggle: (c, force) => {
        const on = force ?? !classes.has(c);
        on ? classes.add(c) : classes.delete(c);
        return on;
      },
    };
  }
  get textContent() { return this._text; }
  set textContent(v) { this._text = String(v); this._html = String(v); }
  get innerHTML() { return this._html; }
  set innerHTML(v) { this._html = String(v); this._text = String(v).replace(/<[^>]*>/g, ""); }
  getAttribute(n) { return this.attributes.has(n) ? this.attributes.get(n) : null; }
  setAttribute(n, v) { this.attributes.set(n, String(v)); }
  hasAttribute(n) { return this.attributes.has(n); }
  removeAttribute(n) { this.attributes.delete(n); }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  removeEventListener() {}
  appendChild(c) {
    if (c instanceof FakeElement) { c.parent = this; c.isConnected = true; this.children.push(c); }
    return c;
  }
  append(...cs) { cs.forEach((c) => this.appendChild(c)); }
  remove() {
    this.isConnected = false;
    if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this);
  }
  focus() { this.focused = true; FakeElement.lastFocused = this; }
  blur() { this.focused = false; for (const fn of this.listeners.blur ?? []) fn({ type: "blur" }); this.listeners.blur = []; }
  get className() { return this.getAttribute("class") ?? ""; }
  set className(v) { this.setAttribute("class", v); String(v).split(/\s+/).filter(Boolean).forEach((c) => this.classList.add(c)); }
  matches() { return this.matchesFocusable; }
  scrollIntoView(opts) { this.scrolledInto = opts; }
  /** depth-first search of attached children by a single ".class" selector */
  find(sel) {
    const cls = sel.startsWith(".") ? sel.slice(1) : null;
    for (const c of this.children) {
      if (cls && c.classList.contains(cls)) return c;
      const deeper = c.find(sel);
      if (deeper) return deeper;
    }
    return null;
  }
  closest() { return this.closestEl; }
  contains(x) { return x === this || this.children.some((c) => c.contains(x)); }
  play() { this.playing = true; return Promise.resolve(); }
  pause() { this.playing = false; }
  load() { this.loads = (this.loads ?? 0) + 1; }
  get src() { return this.getAttribute("src") ?? undefined; }
  set src(v) { this.setAttribute("src", v); }
  get paused() { return !this.playing; }
  cloneNode() { return new FakeElement({ attrs: Object.fromEntries(this.attributes) }); }
  after(x) { this.afterEl = x; if (this.parent) this.parent.appendChild(x); }
  before(x) { if (this.parent) this.parent.appendChild(x); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0, bottom: 0, right: 0 }; }
}

function makeEventTarget() {
  const listeners = {};
  return {
    listeners,
    addEventListener(type, fn) { (listeners[type] ??= []).push(fn); },
    removeEventListener(type, fn) { listeners[type] = (listeners[type] ?? []).filter((f) => f !== fn); },
    dispatchEvent(evt) { for (const fn of [...(listeners[evt.type] ?? [])]) fn(evt); return true; },
    fire(type, evt = {}) { for (const fn of [...(listeners[type] ?? [])]) fn({ type, preventDefault() {}, ...evt }); },
  };
}

/**
 * Run script.js once in a fresh fake browser.
 * @param {object} [o]
 * @param {Record<string, FakeElement[]>} [o.elements] selector -> elements (exact selector strings)
 * @param {Record<string, FakeElement>} [o.byId]
 * @param {boolean} [o.reducedMotion]
 * @param {Record<string, boolean>} [o.media] matchMedia answers by exact query string
 * @param {boolean} [o.withIntersectionObserver]
 * @param {boolean} [o.storageThrows]
 * @param {Record<string,string>} [o.storage]
 * @param {string} [o.source] script text (default: script.js from the repo)
 * @param {string} [o.clock] fixed local time for `new Date()`, e.g. "2026-01-02T09:05:00"
 * @param {boolean} [o.allowInitErrors] do not throw when a module's init() failed (initSafely only logs it)
 * @param {(url: string) => Promise<unknown>} [o.fetch] answers to fetch() (default: every request fails, no network in tests)
 */
export function loadScript(o = {}) {
  const elements = o.elements ?? {};
  const byId = o.byId ?? {};
  const docTarget = makeEventTarget();
  const winTarget = makeEventTarget();
  const rafQueue = [];
  const logs = { warn: [], error: [] };
  const store = new Map(Object.entries(o.storage ?? {}));
  let now = 0;

  const html = new FakeElement({ attrs: { "data-theme": "dark", lang: "pl" } });
  Object.defineProperty(html, "lang", {
    get: () => html.getAttribute("lang"),
    set: (v) => html.setAttribute("lang", v),
  });

  const document = {
    ...docTarget,
    documentElement: html,
    body: new FakeElement(),
    hidden: false,
    activeElement: null,
    fonts: { ready: Promise.resolve(), addEventListener() {} },
    getElementById: (id) => byId[id] ?? null,
    querySelector: (sel) => (elements[sel] ?? [])[0] ?? document.body.find(sel),
    querySelectorAll: (sel) => elements[sel] ?? [],
    createElement: () => new FakeElement(),
    createTextNode: (t) => ({ nodeValue: t }),
    createDocumentFragment: () => new FakeElement(),
    createTreeWalker: () => ({ nextNode: () => null }),
  };

  const queries = new Map();
  const matchMedia = (q) => {
    if (!queries.has(q)) {
      queries.set(q, {
        matches: o.media && q in o.media ? o.media[q] : /reduce/.test(q) ? !!o.reducedMotion : false,
        media: q,
        fns: [],
        addEventListener(_type, fn) { this.fns.push(fn); },
        removeEventListener(_type, fn) { this.fns = this.fns.filter((f) => f !== fn); },
        addListener(fn) { this.fns.push(fn); },
      });
    }
    return queries.get(q);
  };

  class FakeIO {
    constructor(cb, options) { this.cb = cb; this.options = options; FakeIO.instances.push(this); }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  FakeIO.instances = [];

  const window = {
    ...winTarget,
    matchMedia,
    innerWidth: 1280,
    innerHeight: 800,
    scrollY: 0,
    pageYOffset: 0,
    location: { search: "", pathname: "/", hash: "", href: "https://karolwilczynski.com/" },
    history: { pushes: [], pushState(_s, _t, url) { this.pushes.push(url); } },
  };
  if (o.withIntersectionObserver !== false) window.IntersectionObserver = FakeIO;

  const localStorage = o.storageThrows
    ? { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("SecurityError"); } }
    : { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };

  const globals = {
    window,
    document,
    localStorage,
    IntersectionObserver: o.withIntersectionObserver === false ? undefined : FakeIO,
    ResizeObserver: class { observe() {} disconnect() {} },
    CSS: { supports: () => false },
    setInterval: () => 0,
    clearInterval: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    requestAnimationFrame: (fn) => rafQueue.push(fn),
    cancelAnimationFrame: () => {},
    performance: { now: () => now },
    history: window.history,
    location: window.location,
    NodeFilter: { SHOW_TEXT: 4 },
    Date: o.clock ? class extends Date { constructor(...a) { super(...(a.length ? a : [o.clock])); } } : Date,
    CustomEvent: class { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } },
    console: { log() {}, warn: (...a) => logs.warn.push(a), error: (...a) => logs.error.push(a) },
    fetch: o.fetch ?? ((url) => Promise.reject(new Error(`no network in tests: ${url}`))),
  };

  const source = o.source ?? readRepo("script.js");
  const names = Object.keys(globals);
  const body = `${source}\n;return { ${EXPORTS.map((n) => `${n}: typeof ${n} === "undefined" ? undefined : ${n}`).join(", ")} };`;
  const mods = new Function(...names, body)(...names.map((n) => globals[n]));
  // initSafely swallows the exception so that the page keeps working; a test must not miss it
  const failed = logs.error.filter(([msg]) => /init failed/.test(String(msg)));
  if (failed.length && !o.allowInitErrors) {
    throw new Error(failed.map(([msg, err]) => `${msg} ${err?.stack ?? err ?? ""}`).join("\n"));
  }

  return {
    mods,
    document,
    window,
    html,
    store,
    logs,
    io: FakeIO,
    /** advance fake time and run queued animation frames until none are left (or limit) */
    runFrames(stepMs = 50, limit = 200) {
      let n = 0;
      while (rafQueue.length && n++ < limit) {
        now += stepMs;
        const fn = rafQueue.shift();
        fn(now);
      }
      return n;
    },
    /** change the answer to a media query and tell its listeners */
    setMedia(q, matches) { const m = matchMedia(q); m.matches = matches; m.fns.forEach((fn) => fn(m)); },
    key(k) { docTarget.fire("keydown", { key: k }); },
  };
}
