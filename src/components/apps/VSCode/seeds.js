"use client";
/* Seed workspace "macos-simple": seed files, workspace tree, path lookup. */

/* ---------------- Seed files: "macos-simple" ----------------------------
   The workspace is a SIMPLE version of this portfolio (Rizqi's call):
   a handful of short, beginner-readable files — one tiny desktop, not
   the real project's machinery. src/components/Desktop.js is the star:
   its NAME / ROLE / TAGLINE / ACCENT constants drive the live preview
   Safari shows while the dev server runs. Editing really works
   (transparent textarea over a highlighted <pre>), ⌘S saves into the
   persisted `vscode` slice, and tabs/session/theme persist too. */
export const SEED_FILES = {
  "package.json": `{
  "name": "macos-simple",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "16.0.0",
    "react": "19.0.0",
    "react-dom": "19.0.0"
  }
}
`,
  "README.md": `# macos-simple

A tiny macOS desktop in the browser — the simple version of
Rizqi's portfolio. A handful of short files, no magic.

## Run it

1. npm install
2. npm run dev
3. Open http://localhost:3000

## Where things live

- src/app/page.js — the one page of the site
- src/components/Desktop.js — the desktop itself (start here!)
- src/components/Dock.js — the dock at the bottom
- src/app/globals.css — wallpaper, glass, and layout

Made in Ngoro, Jombang — "Just Do It."
`,
  "src/app/page.js": `import { Desktop } from "@/components/Desktop";

// The whole site is this one page: a tiny Mac.
// Everything on screen comes from the Desktop component,
// so that is the file to play with.
export default function Page() {
  return <Desktop />;
}
`,
  "src/components/Desktop.js": `// ─── The whole desktop reads these four lines ───────────────
// Change one, press ⌘S to save, and — while the dev server is
// running — Safari shows the new result right away.
export const NAME = "Rizqi";
export const ROLE = "Freelance Vibe Engineer";
export const TAGLINE = "Just Do It.";
export const ACCENT = "#0a84ff";

import { Dock } from "./Dock";

// A tiny macOS desktop: a menu bar, one window and a dock.
// That really is all there is to it — no hidden machinery.
export function Desktop() {
  return (
    <div className="desktop">
      <header className="menubar glass">
        <span className="logo" />
        <strong>{NAME}</strong>
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span>Window</span>
        <span className="clock">9:41</span>
      </header>

      <main className="stage">
        <section className="window glass">
          <div className="traffic">
            <i className="red" />
            <i className="yellow" />
            <i className="green" />
          </div>
          <h1>{NAME}</h1>
          <p className="role" style={{ color: ACCENT }}>
            {ROLE}
          </p>
          <p className="tagline">“{TAGLINE}”</p>
          <button style={{ background: ACCENT }}>Say hello</button>
        </section>
      </main>

      <Dock />
    </div>
  );
}
`,
  "src/components/Dock.js": `// The dock: a row of apps in a frosted glass tray.
// Add a name to the list and it shows up on the desktop —
// each app is just a circle with its first letter (for now).
const APPS = ["Finder", "Safari", "Mail", "Photos", "Music", "Notes"];

export function Dock() {
  return (
    <nav className="dock glass">
      {APPS.map((app) => (
        <span key={app} className="dock-icon" title={app}>
          {app[0]}
        </span>
      ))}
    </nav>
  );
}
`,
  "src/app/globals.css": `/* macos-simple — one small stylesheet for the whole desktop. */

body {
  margin: 0;
  font-family: -apple-system, "SF Pro Text", sans-serif;
}

/* The wallpaper: a soft Monterey-style gradient. */
.desktop {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(150deg, #4a7dd4, #8e5fc0 55%, #e2703a);
  color: #ffffff;
}

/* Frosted glass, the macOS way. */
.glass {
  background: rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(20px) saturate(1.6);
}

.menubar {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 6px 16px;
  color: #1d1d1f;
}

.menubar .clock {
  margin-left: auto;
}

.stage {
  flex: 1;
  display: grid;
  place-items: center;
}

.window {
  width: min(420px, 88vw);
  border-radius: 14px;
  padding: 28px;
  color: #1d1d1f;
  text-align: center;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}

.dock {
  align-self: center;
  display: flex;
  gap: 8px;
  padding: 8px;
  margin-bottom: 12px;
  border-radius: 20px;
}

.dock-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.65);
  color: #1d1d1f;
  font-weight: 700;
}
`,
};

/* ---------------- Workspace tree ---------------------------------------- */
export const F = (path) => ({ name: path.split("/").pop(), path });
export const D = (name, kids) => ({ name, kids });
export const TREE = D("MACOS-SIMPLE", [
  D("src", [
    D("app", [F("src/app/page.js"), F("src/app/globals.css")]),
    D("components", [F("src/components/Desktop.js"), F("src/components/Dock.js")]),
  ]),
  F("package.json"),
  F("README.md"),
]);

export const ALL_FILES = [];
(function walk(node, prefix) {
  for (const k of node.kids || []) {
    if (k.kids) walk(k, prefix);
    else ALL_FILES.push(k.path);
  }
})(TREE);

export const nodeAtPath = (names) => {
  let node = TREE;
  for (const n of names) {
    node = (node.kids || []).find((k) => k.kids && k.name === n);
    if (!node) return null;
  }
  return node;
};
