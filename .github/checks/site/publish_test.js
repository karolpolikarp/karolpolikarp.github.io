// What ends up on the public domain. Run: deno task test (needs only --allow-read).
// pages.yml publishes every tracked file that its filter does not exclude, so a stray local file
// (.env, notes, editor settings) would go live with the next deploy. These checks run before the
// deploy (pages.yml: needs: checks) and stop it. Two lists are checked: what git tracks (that is what
// pages.yml publishes, also a file forced past .gitignore) and what a careless `git add .` would add.
import assert from "node:assert/strict";

const ROOT = new URL("../../../", import.meta.url);
const read = (path) => Deno.readTextFileSync(new URL(path, ROOT)).replace(/\r\n/g, "\n");

/** The exclusion pattern of the "Collect site files" step. */
export function publishFilter(workflow) {
  const m = workflow.match(/grep -z -v -E '([^']+)'/);
  if (!m) throw new Error("pages.yml: the filter line (grep -z -v -E '...') was not found");
  return new RegExp(m[1]);
}

/** Minimal .gitignore matcher: comments, `!`, leading and trailing `/`, `*` within one path segment. */
export function ignoreMatcher(gitignore) {
  const rules = gitignore.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((line) => {
    const negated = line.startsWith("!");
    let p = negated ? line.slice(1) : line;
    const dirOnly = p.endsWith("/");
    if (dirOnly) p = p.slice(0, -1);
    const anchored = p.includes("/");
    p = p.replace(/^\//, "").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]");
    return { negated, re: new RegExp(`${anchored ? "^" : "(^|/)"}${p}${dirOnly ? "/" : "(/|$)"}`) };
  });
  return (path) => rules.reduce((ignored, r) => (r.re.test(path) ? !r.negated : ignored), false);
}

const ALLOWED_TYPES = /\.(html|css|js|xml|webmanifest|png|jpe?g|webp|svg|ico|mp4|woff2)$/;
const ALLOWED_NAMES = new Set(["CNAME", ".nojekyll", "robots.txt", "llms.txt", ".well-known/security.txt"]);
const isSiteFile = (path) =>
  ALLOWED_NAMES.has(path) || path.endsWith("/.gitkeep") ||
  (ALLOWED_TYPES.test(path) && !path.split("/").some((part) => part.startsWith(".")));

function* walk(ignored, dir = "") {
  for (const e of Deno.readDirSync(new URL(dir || ".", ROOT))) {
    const path = dir + e.name;
    if (path === ".git" || ignored(e.isDirectory ? `${path}/` : path)) continue;
    if (e.isDirectory) yield* walk(ignored, `${path}/`);
    else yield path;
  }
}

/** Paths in a git index file (versions 2 and 3, gitformat-index): the same list as `git ls-files`. */
export function indexPaths(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = new TextDecoder();
  const version = view.getUint32(4);
  if (text.decode(bytes.subarray(0, 4)) !== "DIRC" || version < 2 || version > 3) throw new Error(`git index: unsupported format, version ${version}`);
  const out = [];
  for (let i = 0, at = 12; i < view.getUint32(8); i++) {
    const name = at + 62 + (view.getUint16(at + 60) & 0x4000 ? 2 : 0); // the extended flag adds two bytes
    const end = bytes.indexOf(0, name);
    out.push(text.decode(bytes.subarray(name, end)));
    at += Math.ceil((end - at + 1) / 8) * 8; // 1 to 8 NULs up to a multiple of eight
  }
  return out;
}

/** Tracked files, or null for a copy of the folder without git. In a worktree .git is a file with the path. */
function trackedFiles() {
  let dir;
  try {
    dir = Deno.statSync(new URL(".git", ROOT)).isDirectory
      ? new URL(".git/", ROOT)
      : new URL(`file:///${read(".git").match(/^gitdir: (.+)$/m)[1].replace(/^\//, "")}/`);
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return null;
    throw e;
  }
  return indexPaths(Deno.readFileSync(new URL("index", dir)));
}

/** Files that the next deploy would publish: tracked ones, and everything `git add .` would add. */
const published = () => {
  const excluded = publishFilter(read(".github/workflows/pages.yml"));
  const ignored = ignoreMatcher(read(".gitignore"));
  return [...new Set([...(trackedFiles() ?? []), ...walk(ignored)])].filter((p) => !excluded.test(p));
};

Deno.test("repo: the deploy would publish site files only", () => {
  const files = published();
  assert.ok(files.includes("index.html") && files.includes(".well-known/security.txt"), "site files found");
  assert.deepEqual(files.filter((p) => !isSiteFile(p)), [], "remove from git and add to .gitignore, or allow the type in publish_test.js");
});
Deno.test("repo: no tracked file is one that .gitignore keeps out", () => {
  const ignored = ignoreMatcher(read(".gitignore"));
  assert.deepEqual((trackedFiles() ?? []).filter(ignored), [], "added with git add -f? git rm --cached <file>");
});
Deno.test("negative: the git index is read entry by entry", () => {
  const entry = (name, extended = false) => {
    const head = extended ? 64 : 62;
    const e = new Uint8Array(Math.ceil((head + name.length + 1) / 8) * 8);
    if (extended) new DataView(e.buffer).setUint16(60, 0x4000);
    e.set(new TextEncoder().encode(name), head);
    return e;
  };
  const index = (version, ...entries) => {
    const head = new Uint8Array(12);
    head.set(new TextEncoder().encode("DIRC"));
    new DataView(head.buffer).setUint32(4, version);
    new DataView(head.buffer).setUint32(8, entries.length);
    return new Uint8Array([head, ...entries].flatMap((x) => [...x]));
  };
  const names = [".env", "a", "ab", "case/zorza/index.html", "index.html"]; // different amounts of padding
  assert.deepEqual(indexPaths(index(2, ...names.map((n) => entry(n)))), names);
  assert.deepEqual(indexPaths(index(3, entry("a", true), entry("b"))), ["a", "b"]);
  assert.throws(() => indexPaths(index(4, entry("a"))), /version 4/);
});
Deno.test("repo: files with secrets and local settings are ignored by git", () => {
  const ignored = ignoreMatcher(read(".gitignore"));
  for (const p of [".env", ".env.local", ".mcp.json", ".claude/settings.json", ".claude/settings.local.json", ".vscode/settings.json", "assets/.DS_Store"]) {
    assert.ok(ignored(p), `${p} is not in .gitignore`);
  }
  assert.equal(ignored(".env.example"), false, ".env.example stays tracked");
  assert.equal(ignored("index.html"), false);
});
Deno.test("negative: local files are recognised as not belonging to the site", () => {
  for (const p of [".env", ".claude/settings.json", ".vscode/x.js", "notes.txt", "README.MD", "package.json", "scripts/build.sh", "dump.sql"]) {
    assert.equal(isSiteFile(p), false, p);
  }
  for (const p of ["index.html", "case/zorza/index.html", "assets/images/zorza.webp", ".nojekyll", "robots.txt"]) {
    assert.equal(isSiteFile(p), true, p);
  }
});
Deno.test("negative: filter and .gitignore are read the way git and grep read them", () => {
  const filter = publishFilter("| grep -z -v -E '(^|/)[^/]+\\.md$|^docs/' \\");
  assert.deepEqual(["a.md", "x/b.md", "docs/p.png", "index.html"].filter((p) => !filter.test(p)), ["index.html"]);
  assert.throws(() => publishFilter("cp -r . _site"), /filter line/);
  const ignored = ignoreMatcher("# c\n/stats.*\nnotes-*.md\n/local/\n.env.*\n!.env.example\n");
  assert.deepEqual(
    ["stats.js", "x/stats.js", "x/notes-1.md", "local/a.js", "x/local/a.js", ".env.local", ".env.example"].map(ignored),
    [true, false, true, true, false, true, false],
  );
});

// ---------- the contact address is shown only after a click (EmailProtection in script.js) ----------
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/i;
/** security.txt has to name a contact (RFC 9116). */
const MAY_SHOW_EMAIL = new Set([".well-known/security.txt"]);

Deno.test("repo: no published file carries a plain e-mail address", () => {
  // Names only: the address itself must not end up in a public CI log.
  const leaking = published().filter((p) => /\.(html|css|js|xml|txt|webmanifest)$/.test(p) && !MAY_SHOW_EMAIL.has(p) && EMAIL.test(read(p)));
  assert.deepEqual(leaking, []);
});
Deno.test("negative: an address is seen, retina names and package versions are not", () => {
  assert.ok(EMAIL.test("// Encoded: someone@example.org"));
  assert.equal(EMAIL.test("icon@2x actions/checkout@v7 @media print"), false);
});

// ---------- robots.txt and security.txt ----------
Deno.test("repo: robots.txt keeps every root note out of both groups", () => {
  const inRoot = [...Deno.readDirSync(ROOT)].map((e) => e.name);
  const notes = (trackedFiles() ?? inRoot.filter((n) => n !== "STATUS.md")).filter((n) => /^[^/]+\.md$/.test(n));
  assert.ok(notes.includes("CLAUDE.md"), "notes found");
  const groups = read("robots.txt").split(/\n(?=User-agent: (?:\*|GPTBot)\n)/).slice(1).map((g) => g.split("\n# ---")[0]);
  assert.equal(groups.length, 2, "groups: * and AI assistants");
  for (const n of notes) {
    groups.forEach((g, i) => assert.match(g, new RegExp(`^Disallow: /${n.replace(".", "\\.")}$`, "m"), `${n}, group ${i + 1}`));
  }
});
Deno.test("repo: security.txt has the fields RFC 9116 requires", () => {
  const txt = read(".well-known/security.txt");
  assert.match(txt, /^Contact: \S+$/m);
  assert.match(txt, /^Canonical: https:\/\/karolwilczynski\.com\/\.well-known\/security\.txt$/m);
  const expires = txt.match(/^Expires: (\S+)$/m)?.[1] ?? "";
  assert.ok(!Number.isNaN(Date.parse(expires)), `Expires is not a date: ${expires}`);
});
