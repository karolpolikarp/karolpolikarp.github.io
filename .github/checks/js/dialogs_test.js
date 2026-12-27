// The cat dialog (photos, focus, closing) and the keyboard of the hero tabs.
import assert from "node:assert/strict";
import { FakeElement, loadScript } from "./harness.js";
const open = (who) => {
  const page = loadScript();
  page.window.cats.show(who);
  const overlay = page.document.body.find(".cat-easter-egg-overlay");
  return { page, overlay, close: overlay.find(".cat-easter-egg-close"), imgs: overlay.find(".cat-easter-egg-images").children.map((i) => i.src) };
};
Deno.test("cats: photos exist and match the name", () => {
  const url = (n) => `/assets/images/cats/${n}.jpg`;
  assert.deepEqual(open("Pimpek").imgs, [url("pimpek")]);
  assert.deepEqual(open("Fryderyk").imgs, [url("fryderyk")]);
  assert.deepEqual(open("Both").imgs, [url("pimpek"), url("fryderyk")]);
  for (const src of open("Both").imgs) Deno.statSync(new URL("../../.." + src, import.meta.url));
});
Deno.test("cats: focus goes in and stays in; × and the backdrop close", () => {
  const a = open("Both");
  assert.equal(FakeElement.lastFocused, a.close);
  FakeElement.lastFocused = null;
  a.page.key("Tab");
  assert.equal(FakeElement.lastFocused, a.close);
  a.close.onclick();
  assert.equal(a.overlay.isConnected, false);
  const b = open("Both");
  b.overlay.listeners.click[0]({ target: b.close });
  assert.equal(b.overlay.isConnected, true);
  b.overlay.listeners.click[0]({ target: b.overlay });
  assert.equal(b.overlay.isConnected, false);
});
Deno.test("hero tabs: every key is handled once, focus follows", () => {
  const names = ["employment", "education", "skills"];
  const tabs = names.map((n) => new FakeElement({ dataset: { tab: n } }));
  const byId = Object.fromEntries(names.map((n) => [`panel-${n}`, new FakeElement()]));
  loadScript({ elements: { ".hero-tab": tabs, ".hero-tab-panel": Object.values(byId) }, byId });
  const press = (i, key) => { let p = 0; FakeElement.lastFocused = null; tabs[i].listeners.keydown[0]({ key, preventDefault() { p++; } }); return [tabs.indexOf(FakeElement.lastFocused), p]; };
  assert.deepEqual(press(0, "ArrowDown"), [1, 1]);
  assert.deepEqual(press(1, "ArrowUp"), [0, 1]);
  assert.deepEqual(press(0, "End"), [2, 1]);
  assert.deepEqual(press(0, "Tab"), [-1, 0]);
});
