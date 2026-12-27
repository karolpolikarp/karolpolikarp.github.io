// Click and keyboard flows of script.js in the fake browser: e-mail, mobile menu,
// in-page links, cats easter egg, nav scroll-spy.
import assert from "node:assert/strict";
import { FakeElement, loadScript } from "./harness.js";

const click = (el, extra = {}) => {
  let prevented = false;
  for (const fn of el.listeners.click ?? []) fn.call(el, { preventDefault() { prevented = true; }, ...extra });
  return prevented;
};

// ---------- EmailProtection ----------
function emailPage(lang = "pl") {
  const emailLink = new FakeElement({ id: "emailLink", attrs: { href: "#" } });
  const emailDisplay = new FakeElement({ id: "emailDisplay", text: "[kliknij]" });
  const page = loadScript({ byId: { emailLink, emailDisplay }, elements: { "#emailLink": [emailLink] } });
  if (lang === "en") page.html.lang = "en";
  return { page, emailLink, emailDisplay };
}
Deno.test("email: first click reveals the address and names the link by it", () => {
  const { page, emailLink, emailDisplay } = emailPage();
  assert.ok(click(emailLink), "default navigation prevented");
  const address = emailDisplay.textContent;
  assert.match(address, /^[^@\s]+@karolwilczynski\.com$/);
  assert.equal(emailLink.getAttribute("aria-label"), `E-mail: ${address}`);
  assert.equal(emailLink.href, `mailto:${address}`);
  assert.equal(emailLink.dataset.revealed, "true");
  assert.equal(page.window.location.href, "https://karolwilczynski.com/", "first click does not open the mail client");
});
Deno.test("email: second click opens the mail client", () => {
  const { page, emailLink, emailDisplay } = emailPage();
  click(emailLink);
  click(emailLink);
  assert.equal(page.window.location.href, `mailto:${emailDisplay.textContent}`);
});
Deno.test("email: label follows an English page", () => {
  const { emailLink, emailDisplay } = emailPage("en");
  click(emailLink);
  assert.equal(emailLink.getAttribute("aria-label"), `Email: ${emailDisplay.textContent}`);
});

// ---------- mobile menu ----------
function menuPage() {
  const toggle = new FakeElement({ attrs: { "aria-expanded": "false" } });
  const links = new FakeElement();
  const a = new FakeElement({ attrs: { href: "#projekty" } });
  links.querySelectorAll = (sel) => (sel === "a" ? [a] : []);
  loadScript({ elements: { ".nav-toggle": [toggle], ".nav-links": [links] } });
  return { toggle, links, a };
}
Deno.test("menu: the button opens and closes the menu with aria-expanded", () => {
  const { toggle, links } = menuPage();
  click(toggle);
  assert.equal(toggle.getAttribute("aria-expanded"), "true");
  assert.ok(links.classList.contains("active") && toggle.classList.contains("active"));
  click(toggle);
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  assert.equal(links.classList.contains("active"), false);
});
Deno.test("menu: choosing a link closes the menu", () => {
  const { toggle, links, a } = menuPage();
  click(toggle);
  click(a);
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  assert.equal(links.classList.contains("active"), false);
  assert.equal(toggle.classList.contains("active"), false);
});

// ---------- in-page links ----------
function anchorPage({ href = "#kontakt", focusable = false, reducedMotion = false } = {}) {
  const link = new FakeElement({ attrs: { href } });
  const target = new FakeElement({ id: "kontakt" });
  target.matchesFocusable = focusable;
  const page = loadScript({ reducedMotion, elements: { 'a[href^="#"]': [link], "#kontakt": [target] } });
  return { page, link, target };
}
Deno.test("anchors: scroll, URL hash and focus with a temporary tabindex", () => {
  const { page, link, target } = anchorPage();
  assert.ok(click(link));
  assert.deepEqual(target.scrolledInto, { behavior: "smooth", block: "start" });
  assert.deepEqual(page.window.history.pushes, ["/#kontakt"]);
  assert.ok(target.focused);
  assert.equal(target.getAttribute("tabindex"), "-1");
  assert.equal(target.style.outline, "none");
  target.blur();
  assert.equal(target.hasAttribute("tabindex"), false);
  assert.equal("outline" in target.style, false);
});
Deno.test("anchors: reduced motion jumps, focusable targets keep their tabindex", () => {
  const { link, target } = anchorPage({ focusable: true, reducedMotion: true });
  click(link);
  assert.equal(target.scrolledInto.behavior, "auto");
  assert.equal(target.hasAttribute("tabindex"), false);
  assert.ok(target.focused);
});
Deno.test("anchors: bare # and a missing target are left to the browser", () => {
  for (const href of ["#", "#nie-ma"]) {
    const { page, link } = anchorPage({ href });
    assert.equal(click(link), false, href);
    assert.deepEqual(page.window.history.pushes, [], href);
  }
});

// ---------- cats easter egg ----------
Deno.test("cats: one overlay at a time, Escape closes it and returns focus", () => {
  const page = loadScript();
  const before = new FakeElement();
  page.document.activeElement = before;
  page.window.cats.show("Pimpek");
  page.window.cats.show("Both");
  const overlays = page.document.body.children.filter((c) => c.classList.contains("cat-easter-egg-overlay"));
  assert.equal(overlays.length, 1);
  assert.equal(overlays[0].getAttribute("role"), "dialog");
  assert.equal(overlays[0].getAttribute("aria-label"), "Zdjęcia kotów");
  page.key("Escape");
  assert.equal(page.document.body.children.length, 0);
  assert.ok(before.focused, "focus returned");
});
Deno.test("cats: English labels on an English page, unknown name opens nothing", () => {
  const page = loadScript({ storage: { lang: "en" } });
  page.window.cats.show("Fryderyk");
  assert.equal(page.document.body.children[0].getAttribute("aria-label"), "Cat photos");
  page.key("Escape");
  page.window.cats.show("Burek");
  assert.equal(page.document.body.children.length, 0);
});

// ---------- NavSpy ----------
Deno.test("nav spy: the section in the middle band marks its link with aria-current", () => {
  const sections = ["projekty", "wystapienia", "kontakt"].map((id) => new FakeElement({ id }));
  const links = sections.map((s) => new FakeElement({ attrs: { href: `#${s.id}` } }));
  const page = loadScript({
    elements: { '.nav-links a[href^="#"]': links },
    byId: Object.fromEntries(sections.map((s) => [s.id, s])),
  });
  const io = page.io.instances.find((i) => i.options?.rootMargin === "-45% 0px -50% 0px");
  assert.ok(io, "NavSpy observer created");
  io.cb([{ target: sections[1], isIntersecting: true }]);
  assert.deepEqual(links.map((a) => a.getAttribute("aria-current")), [null, "true", null]);
  io.cb([{ target: sections[2], isIntersecting: true }]);
  assert.deepEqual(links.map((a) => a.getAttribute("aria-current")), [null, null, "true"], "later section wins");
  io.cb([{ target: sections[1], isIntersecting: false }, { target: sections[2], isIntersecting: false }]);
  assert.deepEqual(links.map((a) => a.getAttribute("aria-current")), [null, null, null]);
});

Deno.test("e-mail: the link of a revealed address is left alone by the in-page link handler", () => {
  const emailLink = new FakeElement({ id: "emailLink", attrs: { href: "#" } });
  Object.defineProperty(emailLink, "href", { get: () => emailLink.getAttribute("href"), set: (v) => emailLink.setAttribute("href", v) });
  const page = loadScript({ byId: { emailLink, emailDisplay: new FakeElement() }, elements: { 'a[href^="#"]': [emailLink] } });
  page.document.querySelector = (sel) => { throw new SyntaxError(`not a selector: ${sel}`); }; // as a browser does for "mailto:…"
  const press = () => emailLink.listeners.click.forEach((fn) => fn.call(emailLink, { preventDefault() {} }));
  press();
  press();
  assert.match(page.window.location.href, /^mailto:/, "the second click opens the mail program");
  // the count only: the warning itself would print the address in a public CI log
  assert.equal(page.logs.warn.length, 0, "no false warning with the address in the console");
});
