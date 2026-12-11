export const ME = {
  name: "Rizqi",
  title: "Freelance Vibe Engineer",
  tagline: "Just Do It.",
  location: "Indonesia",
  email: "hello@rizqi.dev",
};

/* Profile photo: Rizqi's GitHub avatar, loaded live so it always stays in
   sync with github.com/reyzzprjkt. Used wherever his avatar appears
   (Settings profile, Apple Account pane, menu-bar user menu). */
export const AVATAR_URL = "https://avatars.githubusercontent.com/u/329869979?v=4";

/* The address shown as his Apple Account (Settings → Apple Account). */
export const ACCOUNT_EMAIL = "reyzzprjkt@gmail.com";

/* Dummy Mac specs — one source of truth for Settings → General →
   About (also what the Apple menu's "About This Mac" opens, like real
   macOS Tahoe) and the Apple Account device view. */
export const MAC = {
  name: "MacBook Pro",
  sub: "16-inch, 2025",
  chip: "Apple M4 Pro",
  processor: "Apple M4 Pro",
  graphics: "Apple M4 Pro (20-core GPU)",
  memory: "24 GB",
  startupDisk: "Macintosh HD",
  serial: "RZP26MAC4PRO",
  osName: "macOS Tahoe",
  osVersion: "26.1",
  owner: "Rizqi",
};

/* Per-app About-panel data (menu bar → "About ⟨App⟩"): every launchable app
   shows its own icon, name and version — like the real macOS panels.
   OS-bundled apps track macOS 26; appInfo() falls back to a sane default
   so any app id resolves. */
export const APP_INFO = {
  finder:     { version: "26.1", build: "25A354", blurb: "Browse and organize your files." },
  safari:     { version: "26.1", build: "21622.1.22", blurb: "Browse the web, privately and fast." },
  mail:       { version: "16.1", build: "3829.100.1", blurb: "Send, receive and organize your email." },
  photos:     { version: "11.0", build: "720.0.130", blurb: "Browse, edit and share your photos." },
  music:      { version: "1.6.5", build: "2165.1.2", blurb: "Listen to your music library." },
  terminal:   { version: "2.14", build: "470", blurb: "Run commands and scripts in a shell." },
  notes:      { version: "4.11", build: "2938.1.1", blurb: "Capture thoughts, lists and ideas." },
  calendar:   { version: "15.0", build: "2924.1.1", blurb: "Plan your schedule and events." },
  calculator: { version: "12.0", build: "194", blurb: "Basic, scientific and programmer calculations." },
  weather:    { version: "5.0", build: "2145.1.3", blurb: "Check forecasts for Ngoro and beyond." },
  maps:       { version: "4.0", build: "2566.1.7", blurb: "Explore places and get directions." },
  resume:     { version: "1.0", build: "1", blurb: "Rizqi's résumé — ready to print or save as PDF." },
  settings:   { version: "26.1", build: "25A354", blurb: "Configure your Mac just the way you like it." },
  clock:      { version: "1.2", build: "1.2.3", blurb: "World clock, alarms, stopwatch and timer." },
  appstore:   { version: "3.0", build: "2145.1.1", blurb: "Discover and download apps." },
  contacts:   { version: "14.0", build: "2610.1.2", blurb: "Keep your contacts in one place." },
  reminders:  { version: "7.0", build: "2938.1.4", blurb: "Lists and reminders that stay on track." },
  messages:   { version: "14.0", build: "9000.1", blurb: "Send and receive messages." },
  whatsapp:   { version: "2.25", build: "25.1.80", blurb: "Simple, reliable, private messaging." },
  telegram:   { version: "11.5", build: "270000", blurb: "Fast, secure and synced messaging." },
  vscode:     { version: "1.96", build: "2410.1.5", blurb: "Code editing. Redefined." },
  tv:         { version: "1.6.5", build: "2165.1.2", blurb: "Watch shows and movies." },
  tips:       { version: "14.0", build: "25A354", blurb: "Get the most from your Mac." },
  trash:      { version: "26.1", build: "25A354", blurb: "Review and empty items you've deleted." },
};
export const appInfo = (id) => APP_INFO[id] || { version: "26.1", build: "25A354", blurb: "Part of macOS Tahoe." };

/* Accent colours (Settings → Appearance → Theme). "multicolor" is the
   macOS default: it resolves to the system blue #0A84FF for UI chrome.
   prefs.accent stores a hex from this list, or "multicolor". */
export const ACCENT_COLORS = [
  { id: "multicolor", name: "Multicolor", hex: "#0A84FF" },
  { id: "blue", name: "Blue", hex: "#0A84FF" },
  { id: "purple", name: "Purple", hex: "#AF52DE" },
  { id: "pink", name: "Pink", hex: "#FF2D55" },
  { id: "red", name: "Red", hex: "#FF3B30" },
  { id: "orange", name: "Orange", hex: "#FF9500" },
  { id: "yellow", name: "Yellow", hex: "#FFCC00" },
  { id: "green", name: "Green", hex: "#28CD41" },
  { id: "graphite", name: "Graphite", hex: "#8E8E93" },
];
export const accentHex = (accent) => (accent === "multicolor" || !accent ? "#0A84FF" : accent);
export const accentName = (accent) => (ACCENT_COLORS.find((c) => c.hex === accent) || ACCENT_COLORS[0]).name;

/* Folder tint: the MacTahoe folder is blue (~207° hue); a hue-rotate gets
   it convincingly close to each accent. Graphite just desaturates. */
export const folderFilter = (folderColor) => {
  switch (folderColor) {
    case "#0A84FF": return "none";
    case "#AF52DE": return "hue-rotate(72deg)";
    case "#FF2D55": return "hue-rotate(140deg)";
    case "#FF3B30": return "hue-rotate(155deg)";
    case "#FF9500": return "hue-rotate(190deg) saturate(1.05)";
    case "#FFCC00": return "hue-rotate(205deg) saturate(1.1)";
    case "#28CD41": return "hue-rotate(-78deg)";
    case "#8E8E93": return "saturate(0)";
    default: return "none"; // "automatic" / multicolor
  }
};

/* Rizqi's real socials (dummy placeholders removed 2026-12-11). Display
   rule, same as his hub portfolio: labels are platform names only, no
   usernames shown — clicking goes to the account. No Telegram/WhatsApp. */
export const SOCIALS = [
  { name: "GitHub", url: "https://github.com/reyzzprjkt" },
  { name: "Instagram", url: "https://instagram.com/rezzzackrmn" },
  { name: "Facebook", url: "https://facebook.com/rizqiwoii27" },
  { name: "TikTok", url: "https://tiktok.com/@reyzzprjkt" },
];

/* Rizqi's real projects (dummy case studies removed 2026-12-11). `host` is
   the live site Safari resolves to the in-demo project page; `url`/`repo`
   are the real external links. `cover` picks the code-drawn SVG cover
   (apps/ProjectCover.js) — no binary images, so pushes stay text-only. */
export const PROJECTS = [
  { id: 1, name: "Portfolio", slug: "reyzzprjkt", type: "Portfolio Website", typeId: "Website Portfolio", year: "2026",
    desc: "My portfolio, styled like an X profile — Posts, Media and Likes tabs, pinned project posts, and a monochrome UI with colour photos.",
    descId: "Portfolio saya, bergaya profil X — tab Posts, Media, dan Likes, postingan proyek yang disematkan, serta UI monokrom dengan foto berwarna.",
    tech: ["Next.js", "React", "Tailwind CSS"], color: "from-neutral-700 to-black",
    grad: "linear-gradient(135deg,#404040,#000000)", cover: "x",
    host: "reyzzprjkt.vercel.app", url: "https://reyzzprjkt.vercel.app", repo: "https://github.com/reyzzprjkt/portfolio" },
  { id: 2, name: "Windows Portfolio", slug: "windowsportfolio", type: "Windows 11 in the Browser", typeId: "Windows 11 di Browser", year: "2026",
    desc: "A Windows 11 desktop that runs in the browser — boot, lock screen, Start menu, taskbar, and working Settings and apps.",
    descId: "Desktop Windows 11 yang berjalan di browser — boot, lock screen, menu Start, taskbar, serta Settings dan aplikasi yang berfungsi.",
    tech: ["Next.js", "React", "Tailwind CSS", "Zustand"], color: "from-sky-500 to-blue-700",
    grad: "linear-gradient(135deg,#0ea5e9,#1d4ed8)", cover: "windows",
    host: "windows-reyzzprjkt.vercel.app", url: "https://windows-reyzzprjkt.vercel.app", repo: "https://github.com/reyzzprjkt/windowsportfolio" },
];

export const SKILLS = [
  { group: "Frontend", items: ["React", "Next.js", "JavaScript", "Tailwind CSS", "GSAP"] },
  { group: "State & Data", items: ["Zustand", "REST API", "Immer", "Day.js"] },
  { group: "Tools", items: ["Git & GitHub", "Vercel", "Figma", "VS Code"] },
  { group: "Currently Exploring", items: ["TypeScript", "React Native", "AI-assisted workflows"] },
];

export const WALLPAPERS = [
  { id: "monterey", name: "Monterey", css: "url('/wallpapers/monterey-light.jpg') center / cover no-repeat", cssDark: "url('/wallpapers/monterey-dark.jpg') center / cover no-repeat" },
];

export const TRACKS = [
  { title: "Midnight Drive", artist: "LoFi Jakarta", dur: "2:34" },
  { title: "Vibe Coding", artist: "Rizqi's Playlist", dur: "3:12" },
  { title: "Sunset Compile", artist: "Chill Builds", dur: "2:48" },
  { title: "Deploy on Friday", artist: "The Exceptions", dur: "3:05" },
];
