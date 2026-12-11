/* Virtual file system shared by Finder and Terminal.
   Node shapes:
     folder: { n, t:"dir", mod, kids:[...] }
     file:   { n, t:"file", kind, size, mod, content?, css?, pdf?, app?, tag? } */
import { ME, SOCIALS, PROJECTS, SKILLS, WALLPAPERS } from "./data";

const aboutText = `${ME.name} — ${ME.title}
"${ME.tagline}"

I build fast, friendly web experiences for clients everywhere — from landing
pages to full web apps. Based in ${ME.location}, working worldwide.

Currently: freelance, available for new projects.
Contact: ${ME.email}`;

const skillsText = SKILLS.map((g) => `${g.group}\n${g.items.map((i) => `  • ${i}`).join("\n")}`).join("\n\n");
const socialsText = SOCIALS.map((s) => `${s.name} — ${s.url}`).join("\n");

const projReadme = (p) => `# ${p.name} — ${p.type} (${p.year})

${p.desc}

Tech stack: ${p.tech.join(", ")}
Live: ${p.url}\nSource: ${p.repo}

— ${ME.name}, ${ME.title}`;

/* Cover gradients live on the project entries (data.js `grad`). */

const projectFolder = (p) => ({
  n: p.name, t: "dir", mod: "2026-12-1" + p.id, tag: p.id % 2 ? "blue" : "green",
  kids: [
    { n: "README.md", t: "file", kind: "Markdown Document", size: "1 KB", mod: "2026-11-24", content: projReadme(p) },
    { n: "screenshot-home.png", t: "file", kind: "PNG Image", size: "1.8 MB", mod: "2026-11-23", css: `linear-gradient(160deg,#ffffff33,transparent 55%),${p.grad}` },
    { n: "screenshot-dashboard.png", t: "file", kind: "PNG Image", size: "2.1 MB", mod: "2026-11-23", css: `linear-gradient(200deg,#00000026,transparent 60%),${p.grad}` },
    { n: "case-study.txt", t: "file", kind: "Text Document", size: "3 KB", mod: "2026-11-22", content: `${p.name} — case study

${p.desc}

Built with ${p.tech.join(", ")}.
Live at ${p.url} — source at ${p.repo}.` },
  ],
});

const APP_FILES = [
  ["Finder", "finder"], ["Safari", "safari"], ["Mail", "mail"], ["Photos", "photos"], ["Music", "music"],
  ["Terminal", "terminal"], ["Notes", "notes"], ["Calendar", "calendar"], ["Calculator", "calculator"],
  ["Weather", "weather"], ["Maps", "maps"], ["Settings", "settings"], ["Clock", "clock"],
  ["App Store", "appstore"], ["Contacts", "contacts"], ["Reminders", "reminders"], ["Messages", "messages"],
  ["TV", "tv"], ["Tips", "tips"], ["WhatsApp", "whatsapp"], ["Telegram", "telegram"], ["Visual Studio Code", "vscode"],
].map(([name, app]) => ({ n: `${name}.app`, t: "file", kind: "Application", size: "128 MB", mod: "2026-11-01", app }));

const applicationsFolder = { n: "Applications", t: "dir", mod: "2026-11-01", kids: APP_FILES };

const home = {
  n: "rizqi", t: "dir", mod: "2026-11-28",
  kids: [
    { n: "Desktop", t: "dir", mod: "2026-11-28", kids: [
      { n: "About Me.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-27", tag: "blue", content: aboutText },
      { n: "Resume.pdf", t: "file", kind: "PDF Document", size: "84 KB", mod: "2026-11-25", pdf: true },
      { n: "Current Sprint.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-28", content: "Sprint goals\n\n• Polish the Finder until it feels like the real thing\n• Ship portfolio v2\n• Reply to all client mail" },
      { n: "rizqi.dev", t: "file", kind: "Web Location", size: "1 KB", mod: "2026-11-27", app: "safari" },
    ]},
    { n: "Documents", t: "dir", mod: "2026-11-26", kids: [
      { n: "About Me.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-27", tag: "blue", content: aboutText },
      { n: "Skills.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-20", content: skillsText },
      { n: "Socials.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-19", content: `Find me online:\n\n${socialsText}` },
      { n: "Resume.pdf", t: "file", kind: "PDF Document", size: "84 KB", mod: "2026-11-25", pdf: true },
      { n: "Project Notes.txt", t: "file", kind: "Text Document", size: "2 KB", mod: "2026-12-11", tag: "orange", content: "Project notes\n\n\u2022 Portfolio \u2014 the hub at reyzzprjkt.vercel.app, X-profile style.\n\u2022 Windows Portfolio \u2014 Windows 11 in the browser at windows-reyzzprjkt.vercel.app.\n\u2022 This Mac \u2014 the macOS portfolio you are looking at right now." },
      { n: "Ideas", t: "dir", mod: "2026-11-18", kids: [
        { n: "Guestbook App.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-18", content: "Idea: a Guestbook app inside this Mac where visitors can leave a note on the desktop." },
        { n: "v2 Roadmap.md", t: "file", kind: "Markdown Document", size: "1 KB", mod: "2026-11-17", content: "# Portfolio v2 roadmap\n\n- Realistic Finder (real file browsing)\n- More wallpapers\n- Guestbook" },
      ]},
    ]},
    { n: "Downloads", t: "dir", mod: "2026-11-27", kids: [
      { n: "design-brief.pdf", t: "file", kind: "PDF Document", size: "240 KB", mod: "2026-11-26", pdf: true },
      { n: "invoice-november.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-25", content: "Invoice — November 2026 (dummy)\n\nFreelance web development services.\nThank you for your business!" },
      { n: "reference-macos.png", t: "file", kind: "PNG Image", size: "3.4 MB", mod: "2026-11-27", css: WALLPAPERS[0].css },
    ]},
    { n: "Projects", t: "dir", mod: "2026-11-24", kids: PROJECTS.map(projectFolder) },
    { n: "Pictures", t: "dir", mod: "2026-11-15", kids: [
      ...WALLPAPERS.map((w, i) => ({ n: `${w.name}.png`, t: "file", kind: "PNG Image", size: "4.2 MB", mod: `2026-11-1${i}`, css: w.css, wallpaperId: w.id })),
      ...PROJECTS.map((p) => ({ n: `${p.name} Cover.png`, t: "file", kind: "PNG Image", size: "2.6 MB", mod: "2026-11-14", css: p.grad })),
    ]},
    { n: "Music", t: "dir", mod: "2026-11-10", kids: [
      { n: "Midnight Drive.mp3", t: "file", kind: "Audio File", size: "5.8 MB", mod: "2026-11-09", app: "music" },
      { n: "Vibe Coding.mp3", t: "file", kind: "Audio File", size: "7.1 MB", mod: "2026-11-09", app: "music" },
      { n: "Sunset Compile.mp3", t: "file", kind: "Audio File", size: "6.4 MB", mod: "2026-11-08", app: "music" },
    ]},
    { n: "Movies", t: "dir", mod: "2026-11-05", kids: [
      { n: "Portfolio Walkthrough.mov", t: "file", kind: "QuickTime Movie", size: "182 MB", mod: "2026-11-05", app: "tv" },
      { n: "Deploy Day — Trailer.mov", t: "file", kind: "QuickTime Movie", size: "96 MB", mod: "2026-11-04", app: "tv" },
    ]},
    applicationsFolder,
  ],
};

export const FS_ROOT = {
  n: "Macintosh HD", t: "dir", mod: "2026-11-01",
  kids: [
    applicationsFolder,
    { n: "Library", t: "dir", mod: "2026-10-30", kids: [
      { n: "README.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-10-30", content: "macOS Library — system files live here. Nothing to see, everything is vibe." },
    ]},
    { n: "System", t: "dir", mod: "2026-10-30", kids: [
      { n: "macOS.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-10-30", content: "macOS — the operating system this portfolio lives in." },
    ]},
    { n: "Users", t: "dir", mod: "2026-11-01", kids: [home] },
  ],
};

export const ICLOUD_ROOT = {
  n: "iCloud Drive", t: "dir", mod: "2026-11-27",
  kids: [
    { n: "Welcome to iCloud.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-27", content: "Your files, everywhere. (Demo — this iCloud Drive lives entirely in your browser.)" },
    { n: "Shared", t: "dir", mod: "2026-11-20", kids: [
      { n: "Team Feedback.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-20", content: "\"The macOS portfolio feels like remote-controlling a real Mac.\" — a happy client (dummy)" },
    ]},
    { n: "About Me.txt", t: "file", kind: "Text Document", size: "1 KB", mod: "2026-11-27", tag: "blue", content: aboutText },
  ],
};

export const HOME_PATH = ["Users", "rizqi"];

export function nodeAt(root, path) {
  let node = root;
  for (const seg of path) {
    if (!node || node.t !== "dir") return null;
    node = node.kids.find((k) => k.n === seg) || null;
  }
  return node;
}

/* Flatten every file under a root into [{ node, path }] (path includes root-relative segments). */
export function walkFiles(root, basePath = []) {
  const out = [];
  const rec = (node, path) => {
    if (node.t === "file") out.push({ node, path });
    else (node.kids || []).forEach((k) => rec(k, [...path, k.n]));
  };
  rec(root, basePath);
  return out;
}

export const TAG_COLORS = { red: "#ff3b30", orange: "#ff9500", yellow: "#ffcc00", green: "#28c840", blue: "#0a84ff", purple: "#bf5af2", gray: "#8e8e93" };
