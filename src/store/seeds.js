"use client";
/* Seed data for the persisted demo state: defaults a fresh visitor gets. */
import dayjs from "dayjs";
import { ME, SOCIALS } from "@/constants/data";

export const DEFAULT_NOTES = [
  { id: 1, folder: "Notes", body: "Portfolio ideas\n\nAdd guestbook app, animate dock, ship v2.\nFinder should feel like the REAL Finder.", updated: "2026-11-28" },
  { id: 2, folder: "Notes", body: "Client checklist\n\nBrief → wireframe → build → deploy → handover.", updated: "2026-11-26" },
  { id: 3, folder: "Ideas", body: "App ideas for this portfolio Mac\n\n• Guestbook\n• Mini games folder\n• Live weather via wttr.in", updated: "2026-11-24" },
];

/* Calendar seeds are relative to "today" so the demo always has nearby events.
   Once saved to localStorage they stay on those fixed dates (like real events). */
export function seedCalendarEvents() {
  const today = dayjs();
  const seed = {};
  seed[today.format("YYYY-MM-DD")] = [{ title: "Portfolio v2 kickoff", time: "15:00", cal: "Work" }];
  seed[today.add(2, "day").format("YYYY-MM-DD")] = [{ title: "Call with Bima", time: "10:00", cal: "Clients" }];
  seed[today.subtract(3, "day").format("YYYY-MM-DD")] = [{ title: "Deploy day 🚀", time: "09:00", cal: "Work" }];
  return seed;
}

/* The three demo files that start out in the Trash (names only — no FS nodes). */
export const DEFAULT_TRASH = ["old-logo-final-v2.png", "draft-portfolio-2024.zip", "Untitled-1.psd"]
  .map((name, i) => ({ id: `seed-${i}`, name, node: null, root: null, parentPath: null }));

/* Appearance / desktop preferences (Settings → Appearance + desktop widgets).
   accent holds a hex, or the special value "multicolor" (resolves to the
   system blue, like macOS Multicolor). highlight holds a hex or "accent"
   (follow the accent colour). folderColor holds a hex or "automatic".
   widgets maps each desktop widget id to its visibility. */
export const DEFAULT_PREFS = {
  lang: "en", // "en" | "id" — UI language (Settings → General → Language & Region)
  appearanceMode: "light", // "light" | "dark" | "auto" (auto = system)
  accent: "multicolor",
  highlight: "accent",
  widgetStyle: "default", // "default" | "dark" | "clear" | "tinted"
  folderColor: "automatic",
  sidebarSize: "medium", // "small" | "medium" | "large"
  tintWindows: false,
  stageManager: false, // Stage Manager on/off (Control Center tile / Settings → Desktop & Dock)
  menuBarBorder: false, // menu bar bottom divider (shadow) — off like newest macOS
  scrollBars: "auto", // "auto" | "scrolling" | "always"
  /* Lock Screen pane (Settings → Lock Screen). Defaults reproduce the
     behaviour the lock screen shipped with: password required as soon as
     Sleep begins, hint line shown, user photo + name shown. */
  lockRequireAfterSleep: "immediately", // "immediately" | "5min" | "1hr" | "never"
  lockShowHints: true,
  lockShowUser: true,
  /* Notifications pane (Settings → Notifications). Per-app "Allow
     notifications" flags, keyed by app id, read by the Notification
     Center: a disabled app's group never appears there. All default on
     (= the behaviour before the pane was wired). */
  notifAllow: { calendar: true, mail: true, messages: true, photos: true },
  widgets: { clock: true, calendar: true, weather: true, date: false, clockDigital: false },
  /* Desktop icon arrangement (right-click desktop menu + Show View
     Options). positions maps a Desktop-folder item name to its free
     {x, y} spot; sortBy != "none"/"snap" auto-arranges into the grid
     and ignores positions, like a sorted real desktop. seedV gates the
     one-time "rizqi.dev" web-location file added to the Desktop folder
     for states saved before desktop icons became FS-backed. */
  desktop: {
    useStacks: false,
    groupBy: "kind", // kind|dateOpened|dateAdded|dateModified|dateCreated|tags
    sortBy: "none", // none|snap|name|kind|dateAdded|dateModified|size
    iconSize: 56, gridSpacing: 24, textSize: 12,
    labelPos: "bottom", // "bottom" | "right"
    showItemInfo: false, iconPreview: true,
    positions: {}, seedV: 0,
  },
};

/* Reminders seeds are relative to "today" so the demo always has something
   due now. The four items are the ones the old stub shipped with. */
export function seedReminders() {
  const today = dayjs();
  return {
    lists: [
      { id: "list-reminders", name: "Reminders", color: "#f59e0b" },
      { id: "list-work", name: "Work", color: "#3b82f6" },
    ],
    items: [
      { id: "rem-1", listId: "list-reminders", title: "Reply to client emails", done: false, due: today.format("YYYY-MM-DD") },
      { id: "rem-2", listId: "list-reminders", title: "Push portfolio v1", done: true, due: today.subtract(1, "day").format("YYYY-MM-DD") },
      { id: "rem-3", listId: "list-reminders", title: "Book coworking for Friday", done: false, due: today.add(2, "day").format("YYYY-MM-DD") },
      { id: "rem-4", listId: "list-reminders", title: "Invoice freelance project", done: false, due: today.add(4, "day").format("YYYY-MM-DD") },
      { id: "rem-5", listId: "list-work", title: "Follow up Telkom Akses", done: false, due: today.add(1, "day").format("YYYY-MM-DD") },
    ],
  };
}

/* Contacts seeds: Rizqi's own card (from ME + SOCIALS in constants/data.js)
   plus clearly generic dummy contacts — no real people. Groups mirror the
   macOS sidebar: every contact also shows under "All Contacts". */
export const CONTACT_COLORS = ["#f59e0b", "#3b82f6", "#22c55e", "#ef4444", "#a855f7", "#ec4899", "#14b8a6", "#f97316"];

export function seedContacts() {
  return {
    groups: [
      { id: "group-clients", name: "Clients" },
      { id: "group-work", name: "Work" },
      { id: "group-friends", name: "Friends" },
    ],
    contacts: [
      { id: "contact-me", name: ME.name, company: ME.title, phone: "", email: ME.email, address: "Ngoro, Jombang, Indonesia", birthday: "", notes: `${ME.tagline} Find me on: ${SOCIALS.map((s) => s.name).join(" · ")}`, color: CONTACT_COLORS[1], groupId: null },
      { id: "contact-sinta", name: "Sinta (demo)", company: "", phone: "+62 812-0000-0001", email: "sinta@demo.example", address: "Jakarta, Indonesia", birthday: "", notes: "Demo contact from the chat cast.", color: CONTACT_COLORS[5], groupId: "group-clients" },
      { id: "contact-bima", name: "Bima (demo)", company: "", phone: "+62 812-0000-0002", email: "bima@demo.example", address: "Surabaya, Indonesia", birthday: "", notes: "Demo contact from the chat cast.", color: CONTACT_COLORS[0], groupId: "group-clients" },
      { id: "contact-rina", name: "Bu Rina (demo)", company: "", phone: "+62 812-0000-0003", email: "rina@demo.example", address: "Jombang, Indonesia", birthday: "", notes: "Demo contact from the chat cast.", color: CONTACT_COLORS[3], groupId: "group-clients" },
      { id: "contact-designer", name: "Demo Designer", company: "Freelance", phone: "+62 812-0000-0004", email: "designer@demo.example", address: "", birthday: "1998-05-17", notes: "Generic placeholder collaborator for design hand-offs.", color: CONTACT_COLORS[4], groupId: "group-work" },
      { id: "contact-developer", name: "Demo Developer", company: "Freelance", phone: "+62 812-0000-0005", email: "developer@demo.example", address: "", birthday: "", notes: "Generic placeholder collaborator for code reviews.", color: CONTACT_COLORS[2], groupId: "group-work" },
      { id: "contact-friend", name: "Sample Friend", company: "", phone: "+62 812-0000-0006", email: "friend@demo.example", address: "Jombang, Indonesia", birthday: "2000-01-01", notes: "Generic placeholder — replace with real contacts later.", color: CONTACT_COLORS[6], groupId: "group-friends" },
    ],
  };
}

/* WhatsApp seeds: the same demo cast as Messages/Contacts (Sinta, Bima,
   Bu Rina, Dimas) plus Rizqi's field-tech group "Tim
   Lapangan" and a school-friends group. No real people, no real numbers —
   the chats are a simulation. Timestamps are relative to "now" so the
   list always shows fresh times; once saved they stay fixed, like real
   chats. Message shape: { id, me, sender?, text, ts (ISO), status?, quote? }
   — status only on Rizqi's own messages ("sent" | "delivered" | "read"). */
export function seedWhatsApp() {
  const now = dayjs();
  const at = (mins) => now.subtract(mins, "minute").toISOString();
  const msg = (id, me, text, mins, extra = {}) => ({ id, me, text, ts: at(mins), ...extra });
  return {
    chats: [
      {
        id: "wa-sinta", name: "Sinta", color: "#ec4899", group: false, pinned: false, muted: false, fav: true, unread: 2,
        messages: [
          msg("s1", false, "Pagi Rizqi! 🌞", 1500),
          msg("s2", true, "Pagi Sinta! Gimana kabarnya?", 1495, { status: "read" }),
          msg("s3", false, "Baik! Aku baru lihat portfolio kamu yang gaya X itu, bagus banget 😍", 1490),
          msg("s4", true, "Makasih! Itu hub buat semua project-ku 😄", 1488, { status: "read" }),
          msg("s5", false, "Siap. Oh iya, yang Windows itu beneran bisa dibuka dari sana?", 190),
          msg("s6", false, "Teman-teman pada nanya-nanya nih 😄", 185),
        ],
      },
      {
        id: "wa-lapangan", name: "Tim Lapangan", color: "#0ea5e9", group: true, pinned: true, muted: false, fav: false, unread: 3,
        members: ["Budi", "Dedi", "Andi"],
        messages: [
          msg("l1", false, "ODP di Ngoro yang kemarin putus sudah dicek?", 320, { sender: "Budi" }),
          msg("l2", false, "Sudah, kabelnya putus kena pohon tumbang", 315, { sender: "Dedi" }),
          msg("l3", true, "Oke, aku meluncur ke lokasi jam 10 ya", 310, { status: "read" }),
          msg("l4", false, "Siap, aku standby di titik kumpul", 130, { sender: "Andi" }),
          msg("l5", false, "Jangan lupa bawa OTDR sama splicer 🔧", 125, { sender: "Budi" }),
          msg("l6", false, "Dan jas hujan, langitnya mendung 😅", 120, { sender: "Dedi" }),
        ],
      },
      {
        id: "wa-bima", name: "Bima", color: "#3b82f6", group: false, pinned: false, muted: false, fav: false, unread: 0,
        messages: [
          msg("b1", false, "Windows portfolio demo was 🔥", 2900),
          msg("b2", true, "Glad you liked it!", 2895, { status: "read" }),
          msg("b3", false, "Does Settings really work in there?", 2880),
          msg("b4", true, "Yep — try the dark mode toggle 👍", 2870, { status: "read" }),
        ],
      },
      {
        id: "wa-rina", name: "Bu Rina", color: "#f59e0b", group: false, pinned: false, muted: true, fav: false, unread: 1,
        messages: [
          msg("r1", false, "Website-nya bagus sekali, nak Rizqi!", 4400),
          msg("r2", true, "Terima kasih banyak, Bu 🙏", 4390, { status: "read" }),
          msg("r3", false, "Yang macOS itu seperti komputer beneran lho", 1600),
          msg("r4", false, "Nanti ajarin cara bukanya di HP ya", 65),
        ],
      },
      {
        id: "wa-teman-sma", name: "Teman SMA", color: "#a855f7", group: true, pinned: false, muted: false, fav: true, unread: 0,
        members: ["Fajar", "Galih", "Putra"],
        messages: [
          msg("t1", false, "Reuni jadi bulan depan?", 5800, { sender: "Fajar" }),
          msg("t2", false, "Jadi dong, udah booking tempatnya", 5790, { sender: "Galih" }),
          msg("t3", true, "Gas, aku ikut 🔥", 5780, { status: "read" }),
          msg("t4", false, "Foto bareng terakhir kita masih ada yang simpan?", 1500, { sender: "Putra" }),
          msg("t5", true, "Ada di Photos di Mac ini, album Jombang 😄", 1498, { status: "read" }),
        ],
      },
      {
        id: "wa-dimas", name: "Dimas", color: "#10b981", group: false, pinned: false, muted: false, fav: false, unread: 0,
        messages: [
          msg("d1", false, "Bro, portfolio macOS-nya bisa dibuka di HP?", 7300),
          msg("d2", true, "Bisa, nanti tampilannya jadi mode iPhone 😄", 7290, { status: "read" }),
          msg("d3", false, "Mantap, makasih banyak 🙌", 7285),
        ],
      },
    ],
  };
}

/* Telegram seeds: the same demo cast as WhatsApp (friends, Tim Lapangan,
   Teman SMA) plus Telegram's signature pieces — Saved Messages (Rizqi's
   cloud notebook) and two broadcast channels. No real people, no real
   numbers. Chat shape: { id, name, color, kind: "saved" | "user" | "group"
   | "channel", verified?, online?, sub? (header subtitle for groups and
   channels), pinned, muted, unread, members?, messages } — message shape
   matches WhatsApp, plus optional views (channel posts), photoCss (a CSS
   gradient standing in for a photo post) and link { site, title, desc }
   (a link-preview card). Timestamps relative to "now", like WhatsApp. */
export function seedTelegram() {
  const now = dayjs();
  const at = (mins) => now.subtract(mins, "minute").toISOString();
  const msg = (id, me, text, mins, extra = {}) => ({ id, me, text, ts: at(mins), ...extra });
  return {
    chats: [
      {
        id: "tg-saved", name: "Saved Messages", color: "#2aabee", kind: "saved", pinned: true, muted: false, unread: 0,
        messages: [
          msg("sv1", true, "Ideas for portfolio v3 💡 guestbook app, animated Dock, more iOS apps", 2900, { status: "read" }),
          msg("sv2", true, "https://reyzzprjkt.vercel.app — my own Mac, on the web", 2880, { status: "read" }),
          msg("sv3", true, "Belanja: kabel fiber, konektor SC, jas hujan baru", 1500, { status: "read" }),
          msg("sv4", true, "Reminder: backup foto-foto lapangan minggu ini", 320, { status: "read" }),
        ],
      },
      {
        id: "tg-jombang", name: "Jombang Info", color: "#f97316", kind: "channel", verified: true, sub: "18.2K subscribers", pinned: false, muted: false, unread: 4,
        messages: [
          msg("j1", false, "🌤 Cuaca Jombang hari ini: cerah berawan, suhu 24–33°C. Tetap waspada hujan ringan sore hari.", 1500, { views: 8210 }),
          msg("j2", false, "🚧 Info lalu lintas: ada perbaikan jalan di ruas Ngoro–Mojoagung. Pengendara diimbau lewat jalur alternatif.", 900, { views: 9800 }),
          msg("j3", false, "Matahari terbit di atas sawah Ngoro pagi ini 🌅", 420, { views: 12400, photoCss: "linear-gradient(160deg,#fbbf24 0%,#f97316 45%,#7c2d12 100%)" }),
          msg("j4", false, "📢 Selama musim panen, Pasar Ngoro buka lebih pagi mulai pukul 04.00 WIB. (Info dummy untuk demo.)", 25, { views: 3400 }),
        ],
      },
      {
        id: "tg-lapangan", name: "Tim Lapangan", color: "#0ea5e9", kind: "group", sub: "12 members, 4 online", pinned: false, muted: false, unread: 3,
        members: ["Budi", "Dedi", "Andi"],
        messages: [
          msg("l1", false, "ODP Ngoro yang kemarin putus sudah nyala lagi?", 300, { sender: "Budi" }),
          msg("l2", true, "Sudah, semalam selesai splicing jam 9", 295, { status: "read" }),
          msg("l3", false, "Mantap. Hari ini jadwalnya tarik kabel di Mojowarno", 50, { sender: "Dedi" }),
          msg("l4", false, "Aku bawa tangga sama OTDR ya", 47, { sender: "Andi" }),
          msg("l5", false, "Jangan lupa sarapan dulu, berangkat jam 7 ☕", 45, { sender: "Budi" }),
        ],
      },
      {
        id: "tg-sinta", name: "Sinta", color: "#ec4899", kind: "user", online: true, pinned: false, muted: false, unread: 2,
        messages: [
          msg("s1", false, "Rizqi, portfolio Windows-nya keren juga ya ternyata", 1500),
          msg("s2", true, "Iya! Channel-nya bisa buat broadcast promo", 1495, { status: "read" }),
          msg("s3", false, "Besok kita test posting produk baru ya", 95),
          msg("s4", false, "Ditunggu link preview-nya 🔥", 92),
        ],
      },
      {
        id: "tg-rina", name: "Bu Rina", color: "#f59e0b", kind: "user", online: false, pinned: false, muted: true, unread: 1,
        messages: [
          msg("r1", false, "Nak Rizqi, menu paket hematnya sudah tayang?", 4400),
          msg("r2", true, "Sudah, Bu. Tinggal dibagikan ke pelanggan 🙏", 4390, { status: "read" }),
          msg("r3", false, "Alhamdulillah, terima kasih ya nak", 70),
        ],
      },
      {
        id: "tg-vibedev", name: "Vibe Coding Daily", color: "#8b5cf6", kind: "channel", verified: true, sub: "45.6K subscribers", pinned: false, muted: true, unread: 9,
        messages: [
          msg("v1", false, "Ship small, ship often. Today's build notes are in 🧵", 2900, { views: 15200 }),
          msg("v2", false, "Next.js 16 is out — here's what actually changed for app-router projects.", 1600, { views: 21800, link: { site: "nextjs.org", title: "Next.js 16", desc: "The React framework for the web — release notes and upgrade guide (dummy preview)." } }),
          msg("v3", false, "Prompt of the day: “Explain it like I'm the user, not the developer.”", 210, { views: 9400 }),
        ],
      },
      {
        id: "tg-bima", name: "Bima", color: "#3b82f6", kind: "user", online: false, pinned: false, muted: false, unread: 0,
        messages: [
          msg("b1", false, "Tracking page-nya udah smooth banget bro", 2900),
          msg("b2", true, "Thanks! Next: peta real-time buat kurir", 2895, { status: "read" }),
          msg("b3", false, "Gas, kabarin kalau udah ada demonya 🚀", 2880),
        ],
      },
      {
        id: "tg-teman-sma", name: "Teman SMA", color: "#a855f7", kind: "group", sub: "26 members, 7 online", pinned: false, muted: false, unread: 0,
        members: ["Fajar", "Galih", "Putra"],
        messages: [
          msg("t1", false, "Reuni fix bulan depan ya", 5800, { sender: "Fajar" }),
          msg("t2", true, "Siap, aku udah izin libur hari itu", 5790, { status: "read" }),
          msg("t3", false, "Foto bareng terakhir ada di album Jombang-nya Rizqi 📸", 1520, { sender: "Putra" }),
        ],
      },
      {
        id: "tg-dimas", name: "Dimas", color: "#10b981", kind: "user", online: true, pinned: false, muted: false, unread: 0,
        messages: [
          msg("d1", false, "Fitur export CSV-nya ngebantu banget buat laporan", 7300),
          msg("d2", true, "Seneng dengernya! Nanti aku tambahin export PDF juga", 7290, { status: "read" }),
        ],
      },
    ],
  };
}

/* VS Code slice: only what the visitor changed — saved file contents that
   override the app's seed files (`edits`, keyed by workspace-relative path),
   which tabs are open, the active file, and the editor theme. The seed
   files themselves are static content in the VS Code app, like the TV
   catalogue. Paths are validated loosely (any short string) so tabs saved
   for files a later build renamed simply fall back in the app.
   `seedV` versions the workspace itself: seedV 2 replaced the old
   portfolio-excerpt workspace with the simple "macos-simple" project, so
   any slice saved by an older build is reseeded wholesale (the old edits
   were disposable excerpts of files that no longer exist). */
export const VSCODE_SEED_V = 2;

export function seedVSCode() {
  return {
    seedV: VSCODE_SEED_V,
    edits: {},
    openTabs: ["src/components/Desktop.js", "src/app/page.js", "package.json"],
    active: "src/components/Desktop.js",
    theme: "dark",
  };
}
