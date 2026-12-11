"use client";
/* Persistence layer: one versioned localStorage key holds everything the visitor can change. Seeds live in seeds.js, validators in validate.js. */
import { FS_ROOT, ICLOUD_ROOT } from "@/constants/fs";
import { DEFAULT_NOTES, seedCalendarEvents, DEFAULT_TRASH, DEFAULT_PREFS, seedReminders, seedContacts, seedWhatsApp, seedTelegram, seedVSCode } from "./seeds";
import { clone, saneReminders, saneContacts, saneWhatsApp, saneTelegram, saneVSCode, saneTipsState, sanePrefs, saneStoreState, isDirTree, pruneUnknownAppNodes } from "./validate";

export const STORAGE_KEY = "rizqi-mac-state-v1";

export function defaultPersistedState() {
  return {
    fs: clone(FS_ROOT),
    icloud: clone(ICLOUD_ROOT),
    notes: clone(DEFAULT_NOTES),
    calendarEvents: seedCalendarEvents(),
    reminders: seedReminders(),
    contacts: seedContacts(),
    whatsapp: seedWhatsApp(),
    telegram: seedTelegram(),
    vscode: seedVSCode(),
    tipsState: { saved: [] },
    trash: clone(DEFAULT_TRASH),
    prefs: clone(DEFAULT_PREFS),
    photoFavs: [], // Photos favourites, by photo id (see apps.js PHOTO_ITEMS)
    /* App Store state: which catalog apps are "installed" on this Mac and
       which of those have an update waiting (ids from appStoreCatalog.js).
       Seeds mirror STORE_SEED_INSTALLED / STORE_SEED_UPDATES there: three
       pre-installed apps, two with pending updates (badge starts at 2). */
    storeState: {
      installed: ["things-3", "slack", "stray"],
      updates: ["things-3", "slack"],
    },
  };
}

/* Read + validate the saved state. Every slice falls back to its default when
   missing or corrupt, so a bad payload can never break the desktop. */

/* One-time content migration (2026-12-11): dummy projects (NusaShop,
   KirimAja Dashboard, SajiRasa, CatatUang) were replaced by Rizqi's real
   Portfolio + Windows Portfolio. States saved before that still hold
   the dummy folders/covers in the persisted FS and dummy company suffixes
   in the demo cast — swap those in place, keeping everything the visitor
   created themselves. Idempotent: once no dummy names remain it no-ops.
   Follow-up same day: the project was first shipped as "Portfolio Utama"
   and renamed to just "Portfolio" — states saved in between hold that
   folder/cover name, renamed in place below. */
const DUMMY_PROJECTS = ["NusaShop", "KirimAja Dashboard", "SajiRasa", "CatatUang"];
const OLD_PROJECT_NAME = "Portfolio Utama"; // pre-rename seeded name, migration match only
function migrateDummyProjects(fs, freshFs) {
  try {
    const homeOf = (root) => root?.kids?.find((n) => n.n === "Users")?.kids?.find((n) => n.n === "rizqi");
    const home = homeOf(fs), freshHome = homeOf(freshFs);
    if (!home || !freshHome) return fs;
    const dir = (h, name) => h.kids?.find((n) => n.n === name && n.t === "dir");
    const projects = dir(home, "Projects"), freshProjects = dir(freshHome, "Projects");
    if (projects && freshProjects && projects.kids?.some((n) => DUMMY_PROJECTS.includes(n.n))) {
      const mine = projects.kids.filter((n) => !DUMMY_PROJECTS.includes(n.n) && !freshProjects.kids.some((f) => f.n === n.n));
      projects.kids = [...clone(freshProjects.kids), ...mine];
    }
    /* Rename the briefly-shipped "Portfolio Utama" folder to "Portfolio",
       keeping any files the visitor added inside it. */
    const oldFolder = projects?.kids?.find((n) => n.n === OLD_PROJECT_NAME);
    if (projects && oldFolder) {
      const fixText = (node) => {
        if (typeof node.content === "string") node.content = node.content.split(OLD_PROJECT_NAME).join("Portfolio");
        node.kids?.forEach(fixText);
      };
      fixText(oldFolder);
      const existing = projects.kids.find((n) => n.n === "Portfolio");
      if (!existing) oldFolder.n = "Portfolio";
      else {
        for (const kid of oldFolder.kids || [])
          if (!existing.kids?.some((k) => k.n === kid.n)) (existing.kids ||= []).push(kid);
        projects.kids = projects.kids.filter((n) => n !== oldFolder);
      }
    }
    const pics = dir(home, "Pictures"), freshPics = dir(freshHome, "Pictures");
    const oldCover = pics?.kids?.find((n) => n.n === `${OLD_PROJECT_NAME} Cover.png`);
    if (pics && oldCover) {
      if (!pics.kids.some((n) => n.n === "Portfolio Cover.png")) oldCover.n = "Portfolio Cover.png";
      else pics.kids = pics.kids.filter((n) => n !== oldCover);
    }
    if (pics && freshPics && pics.kids?.some((n) => DUMMY_PROJECTS.some((d) => n.n === `${d} Cover.png`))) {
      pics.kids = pics.kids.filter((n) => !DUMMY_PROJECTS.some((d) => n.n === `${d} Cover.png`));
      for (const cover of freshPics.kids.filter((n) => n.n.endsWith(" Cover.png")))
        if (!pics.kids.some((n) => n.n === cover.n)) pics.kids.push(clone(cover));
    }
    const docs = dir(home, "Documents"), freshDocs = dir(freshHome, "Documents");
    const notes = docs?.kids?.find((n) => n.n === "Client Notes.txt");
    if (notes && DUMMY_PROJECTS.some((d) => (notes.content || "").includes(d))) {
      const fresh = freshDocs?.kids?.find((n) => n.n === "Project Notes.txt");
      if (fresh) Object.assign(notes, clone(fresh));
    }
    const projNotes = docs?.kids?.find((n) => n.n === "Project Notes.txt");
    if (projNotes && typeof projNotes.content === "string" && projNotes.content.includes(OLD_PROJECT_NAME))
      projNotes.content = projNotes.content.split(OLD_PROJECT_NAME).join("Portfolio");
  } catch { /* migration must never break loading */ }
  return fs;
}
const stripDummySuffix = (name) =>
  typeof name === "string" ? name.replace(/ — (NusaShop|KirimAja|SajiRasa|CatatUang)$/, "") : name;

/* Follow-up migration (2026-12-11): dummy social links replaced by Rizqi's
   real GitHub/Instagram/Facebook/TikTok (no Telegram/WhatsApp). States
   saved before that hold the dummy Socials.txt in the persisted FS and
   dummy values on his own Contacts card — swap those in place, keeping
   anything the visitor wrote themselves. Pattern-matched so no dummy
   URL survives in the source. Idempotent. */
const DUMMY_SOCIAL_RE = /rizqi[._-]dummy|wa\.me|t\.me\/|dummy placeholders/i;
function migrateDummySocials(fs, freshFs, contacts) {
  try {
    let freshSocials = null;
    const findFresh = (node) => {
      if (!node || freshSocials) return;
      if (node.n === "Socials.txt" && typeof node.content === "string") freshSocials = node.content;
      node.kids?.forEach(findFresh);
    };
    findFresh(freshFs);
    const walk = (node) => {
      if (!node) return;
      if (typeof node.content === "string") {
        if (node.n === "Socials.txt" && freshSocials && DUMMY_SOCIAL_RE.test(node.content))
          node.content = freshSocials;
        else if (DUMMY_SOCIAL_RE.test(node.content))
          node.content = node.content.replace(/\s*\(dummy for now\)/g, "");
      }
      node.kids?.forEach(walk);
    };
    walk(fs);
    contacts?.contacts?.forEach((x) => {
      if (x.id === "contact-me") {
        if (typeof x.phone === "string" && /812-0000-0000/.test(x.phone)) x.phone = "";
        if (typeof x.notes === "string" && DUMMY_SOCIAL_RE.test(x.notes))
          x.notes = "Just Do It. Find me on: GitHub · Instagram · Facebook · TikTok";
      }
      if (typeof x.company === "string" && DUMMY_SOCIAL_RE.test(x.company)) x.company = "Freelance";
    });
  } catch { /* migration must never break loading */ }
}

export function loadPersistedState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const d = defaultPersistedState();
    const fs = isDirTree(data.fs) ? migrateDummyProjects(pruneUnknownAppNodes(data.fs), d.fs) : d.fs;
    const contacts = (() => { const c = saneContacts(data.contacts, d.contacts); c.contacts?.forEach((x) => { x.name = stripDummySuffix(x.name); }); return c; })();
    migrateDummySocials(fs, d.fs, contacts);
    return {
      fs,
      icloud: isDirTree(data.icloud) ? pruneUnknownAppNodes(data.icloud) : d.icloud,
      notes: Array.isArray(data.notes) ? data.notes : d.notes,
      calendarEvents: data.calendarEvents && typeof data.calendarEvents === "object" && !Array.isArray(data.calendarEvents) ? data.calendarEvents : d.calendarEvents,
      reminders: saneReminders(data.reminders, d.reminders),
      contacts,
      whatsapp: (() => { const w = saneWhatsApp(data.whatsapp, d.whatsapp); w.chats?.forEach((x) => { x.name = stripDummySuffix(x.name); }); return w; })(),
      telegram: (() => { const t = saneTelegram(data.telegram, d.telegram); t.chats?.forEach((x) => { x.name = stripDummySuffix(x.name); }); return t; })(),
      vscode: saneVSCode(data.vscode, d.vscode),
      tipsState: saneTipsState(data.tipsState, d.tipsState),
      trash: Array.isArray(data.trash) ? data.trash : d.trash,
      prefs: sanePrefs(data.prefs),
      photoFavs: Array.isArray(data.photoFavs) ? data.photoFavs.filter((x) => typeof x === "string") : d.photoFavs,
      storeState: saneStoreState(data.storeState, d.storeState),
    };
  } catch {
    return null;
  }
}

export function savePersistedState(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      fs: state.fsRoot,
      icloud: state.icloudRoot,
      notes: state.notes,
      calendarEvents: state.calendarEvents,
      reminders: state.reminders,
      contacts: state.contacts,
      whatsapp: state.whatsapp,
      telegram: state.telegram,
      vscode: state.vscode,
      tipsState: state.tipsState,
      trash: state.trashItems,
      prefs: state.prefs,
      photoFavs: state.photoFavs,
      storeState: state.storeState,
    }));
  } catch {
    /* storage full / private mode — the demo keeps working in memory */
  }
}

export function clearPersistedState() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}

/* Public surface kept stable for existing importers. */
export { clone } from "./validate";
export {
  DEFAULT_NOTES, seedCalendarEvents, DEFAULT_TRASH, DEFAULT_PREFS,
  seedReminders, CONTACT_COLORS, seedContacts, seedWhatsApp,
  seedTelegram, VSCODE_SEED_V, seedVSCode,
} from "./seeds";
