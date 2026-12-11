"use client";
/* Validators for persisted state loaded from localStorage (sane* functions). */
import { APP_INFO } from "@/constants/data";
import { STORE_APPS } from "@/components/apps/AppStore/catalog";
import { DEFAULT_PREFS, CONTACT_COLORS, VSCODE_SEED_V } from "./seeds";

export const clone = (x) => JSON.parse(JSON.stringify(x));

/* Reminders slice: two lists + flat items. A bad payload falls back to the
   seed; items pointing at an unknown list are re-homed to the first list. */
export function saneReminders(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clone(fallback);
  if (!Array.isArray(raw.lists) || !Array.isArray(raw.items)) return clone(fallback);
  const lists = raw.lists
    .filter((l) => l && typeof l.id === "string" && typeof l.name === "string" && l.name.trim())
    .map((l) => ({ id: l.id, name: l.name.slice(0, 40), color: typeof l.color === "string" && l.color ? l.color : "#f59e0b" }));
  if (lists.length === 0) return clone(fallback);
  const listIds = new Set(lists.map((l) => l.id));
  const items = raw.items
    .filter((it) => it && typeof it.id === "string" && typeof it.title === "string" && it.title.trim())
    .map((it) => ({
      id: it.id,
      listId: listIds.has(it.listId) ? it.listId : lists[0].id,
      title: it.title.slice(0, 200),
      done: it.done === true,
      due: typeof it.due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(it.due) ? it.due : null,
    }));
  return { lists, items };
}

/* Contacts slice: groups + flat contacts. Contacts pointing at an unknown
   group are re-homed to "All Contacts" (groupId null). */
export function saneContacts(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clone(fallback);
  if (!Array.isArray(raw.groups) || !Array.isArray(raw.contacts)) return clone(fallback);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const groups = raw.groups
    .filter((g) => g && typeof g.id === "string" && typeof g.name === "string" && g.name.trim())
    .map((g) => ({ id: g.id, name: g.name.slice(0, 40) }));
  const groupIds = new Set(groups.map((g) => g.id));
  const contacts = raw.contacts
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && c.name.trim())
    .map((c, i) => ({
      id: c.id,
      name: c.name.slice(0, 80),
      company: str(c.company, 80),
      phone: str(c.phone, 40),
      email: str(c.email, 120),
      address: str(c.address, 200),
      birthday: /^\d{4}-\d{2}-\d{2}$/.test(c.birthday || "") ? c.birthday : "",
      notes: str(c.notes, 1000),
      color: typeof c.color === "string" && c.color ? c.color : CONTACT_COLORS[i % CONTACT_COLORS.length],
      groupId: groupIds.has(c.groupId) ? c.groupId : null,
    }));
  return { groups, contacts };
}

/* WhatsApp slice: chats with their messages. Chats/messages failing
   validation are dropped; a payload with no valid chat re-seeds. */
export function saneWhatsApp(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !Array.isArray(raw.chats)) return clone(fallback);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const chats = raw.chats
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && c.name.trim() && Array.isArray(c.messages))
    .map((c, ci) => ({
      id: c.id,
      name: c.name.slice(0, 80),
      color: typeof c.color === "string" && c.color ? c.color : CONTACT_COLORS[ci % CONTACT_COLORS.length],
      group: c.group === true,
      pinned: c.pinned === true,
      muted: c.muted === true,
      fav: c.fav === true,
      unread: Number.isFinite(c.unread) ? Math.max(0, Math.min(999, c.unread)) : 0,
      members: Array.isArray(c.members) ? c.members.filter((m) => typeof m === "string").map((m) => m.slice(0, 40)) : [],
      messages: c.messages
        .filter((m) => m && typeof m.id === "string" && typeof m.text === "string" && m.text.trim() && typeof m.ts === "string")
        .slice(-300)
        .map((m) => ({
          id: m.id,
          me: m.me === true,
          ...(typeof m.sender === "string" && m.sender ? { sender: m.sender.slice(0, 40) } : {}),
          text: m.text.slice(0, 2000),
          ts: m.ts,
          ...(m.me === true ? { status: ["sent", "delivered", "read"].includes(m.status) ? m.status : "read" } : {}),
          ...(m.quote && typeof m.quote === "object" && typeof m.quote.text === "string"
            ? { quote: { name: str(m.quote.name, 40) || "You", text: m.quote.text.slice(0, 300) } }
            : {}),
        })),
    }));
  if (chats.length === 0) return clone(fallback);
  return { chats };
}

/* Telegram slice: same validation style as WhatsApp, plus the Telegram
   extras (kind / verified / online / sub / views / photoCss / link). */
export function saneTelegram(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !Array.isArray(raw.chats)) return clone(fallback);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const kinds = ["saved", "user", "group", "channel"];
  const chats = raw.chats
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && c.name.trim() && Array.isArray(c.messages))
    .map((c, ci) => ({
      id: c.id,
      name: c.name.slice(0, 80),
      color: typeof c.color === "string" && c.color ? c.color : CONTACT_COLORS[ci % CONTACT_COLORS.length],
      kind: kinds.includes(c.kind) ? c.kind : "user",
      verified: c.verified === true,
      online: c.online === true,
      sub: str(c.sub, 80),
      pinned: c.pinned === true,
      muted: c.muted === true,
      unread: Number.isFinite(c.unread) ? Math.max(0, Math.min(999, c.unread)) : 0,
      members: Array.isArray(c.members) ? c.members.filter((m) => typeof m === "string").map((m) => m.slice(0, 40)) : [],
      messages: c.messages
        .filter((m) => m && typeof m.id === "string" && typeof m.text === "string" && m.text.trim() && typeof m.ts === "string")
        .slice(-300)
        .map((m) => ({
          id: m.id,
          me: m.me === true,
          ...(typeof m.sender === "string" && m.sender ? { sender: m.sender.slice(0, 40) } : {}),
          text: m.text.slice(0, 2000),
          ts: m.ts,
          ...(m.me === true ? { status: ["sent", "delivered", "read"].includes(m.status) ? m.status : "read" } : {}),
          ...(m.quote && typeof m.quote === "object" && typeof m.quote.text === "string"
            ? { quote: { name: str(m.quote.name, 40) || "You", text: m.quote.text.slice(0, 300) } }
            : {}),
          ...(Number.isFinite(m.views) ? { views: Math.max(0, Math.min(999999999, Math.round(m.views))) } : {}),
          ...(typeof m.photoCss === "string" && m.photoCss ? { photoCss: m.photoCss.slice(0, 300) } : {}),
          ...(m.link && typeof m.link === "object" && typeof m.link.title === "string"
            ? { link: { site: str(m.link.site, 60), title: m.link.title.slice(0, 120), desc: str(m.link.desc, 300) } }
            : {}),
        })),
    }));
  if (chats.length === 0) return clone(fallback);
  return { chats };
}

export function saneVSCode(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clone(fallback);
  if (raw.seedV !== VSCODE_SEED_V) return clone(fallback);
  const edits = {};
  if (raw.edits && typeof raw.edits === "object" && !Array.isArray(raw.edits)) {
    for (const [k, v] of Object.entries(raw.edits)) {
      if (typeof k === "string" && k.length <= 200 && typeof v === "string") edits[k] = v.slice(0, 30000);
    }
  }
  const openTabs = Array.isArray(raw.openTabs)
    ? [...new Set(raw.openTabs.filter((x) => typeof x === "string" && x.length <= 200))].slice(0, 20)
    : clone(fallback.openTabs);
  return {
    seedV: VSCODE_SEED_V,
    edits,
    openTabs: openTabs.length ? openTabs : clone(fallback.openTabs),
    active: typeof raw.active === "string" && raw.active.length <= 200 ? raw.active : fallback.active,
    theme: raw.theme === "light" ? "light" : "dark",
  };
}

/* Tips slice: just the ids of bookmarked tips (the tip catalogue itself is
   static content in the Tips app, like the TV catalogue). */
export function saneTipsState(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !Array.isArray(raw.saved)) return clone(fallback);
  return { saved: [...new Set(raw.saved.filter((x) => typeof x === "string"))] };
}

/* Merge a saved prefs object over the defaults, key by key, so states saved
   before the prefs slice existed (or with partial prefs) still load. */
export function sanePrefs(raw) {
  const d = clone(DEFAULT_PREFS);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return d;
  const out = { ...d };
  if (["en", "id"].includes(raw.lang)) out.lang = raw.lang;
  if (["light", "dark", "auto"].includes(raw.appearanceMode)) out.appearanceMode = raw.appearanceMode;
  if (typeof raw.accent === "string" && raw.accent) out.accent = raw.accent;
  if (typeof raw.highlight === "string" && raw.highlight) out.highlight = raw.highlight;
  if (["default", "dark", "clear", "tinted"].includes(raw.widgetStyle)) out.widgetStyle = raw.widgetStyle;
  if (typeof raw.folderColor === "string" && raw.folderColor) out.folderColor = raw.folderColor;
  if (["small", "medium", "large"].includes(raw.sidebarSize)) out.sidebarSize = raw.sidebarSize;
  if (typeof raw.tintWindows === "boolean") out.tintWindows = raw.tintWindows;
  if (typeof raw.stageManager === "boolean") out.stageManager = raw.stageManager;
  if (typeof raw.menuBarBorder === "boolean") out.menuBarBorder = raw.menuBarBorder;
  if (["auto", "scrolling", "always"].includes(raw.scrollBars)) out.scrollBars = raw.scrollBars;
  if (["immediately", "5min", "1hr", "never"].includes(raw.lockRequireAfterSleep)) out.lockRequireAfterSleep = raw.lockRequireAfterSleep;
  if (typeof raw.lockShowHints === "boolean") out.lockShowHints = raw.lockShowHints;
  if (typeof raw.lockShowUser === "boolean") out.lockShowUser = raw.lockShowUser;
  if (raw.widgets && typeof raw.widgets === "object" && !Array.isArray(raw.widgets)) {
    out.widgets = { ...d.widgets };
    for (const k of Object.keys(d.widgets)) if (typeof raw.widgets[k] === "boolean") out.widgets[k] = raw.widgets[k];
  }
  if (raw.notifAllow && typeof raw.notifAllow === "object" && !Array.isArray(raw.notifAllow)) {
    out.notifAllow = { ...d.notifAllow };
    for (const k of Object.keys(d.notifAllow)) if (typeof raw.notifAllow[k] === "boolean") out.notifAllow[k] = raw.notifAllow[k];
  }
  if (raw.desktop && typeof raw.desktop === "object" && !Array.isArray(raw.desktop)) {
    const rd = raw.desktop, dd = d.desktop, od = { ...dd };
    if (typeof rd.useStacks === "boolean") od.useStacks = rd.useStacks;
    if (["kind", "dateOpened", "dateAdded", "dateModified", "dateCreated", "tags"].includes(rd.groupBy)) od.groupBy = rd.groupBy;
    if (["none", "snap", "name", "kind", "dateAdded", "dateModified", "size"].includes(rd.sortBy)) od.sortBy = rd.sortBy;
    const num = (v, lo, hi, fb) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fb);
    od.iconSize = num(rd.iconSize, 32, 96, dd.iconSize);
    od.gridSpacing = num(rd.gridSpacing, 0, 64, dd.gridSpacing);
    od.textSize = num(rd.textSize, 10, 16, dd.textSize);
    if (["bottom", "right"].includes(rd.labelPos)) od.labelPos = rd.labelPos;
    if (typeof rd.showItemInfo === "boolean") od.showItemInfo = rd.showItemInfo;
    if (typeof rd.iconPreview === "boolean") od.iconPreview = rd.iconPreview;
    if (Number.isFinite(rd.seedV)) od.seedV = Math.max(0, Math.min(99, Math.round(rd.seedV)));
    od.positions = {};
    if (rd.positions && typeof rd.positions === "object" && !Array.isArray(rd.positions)) {
      for (const [k, v] of Object.entries(rd.positions).slice(0, 200)) {
        if (typeof k === "string" && k.length <= 120 && v && Number.isFinite(v.x) && Number.isFinite(v.y)) {
          od.positions[k] = { x: Math.max(0, Math.min(4000, v.x)), y: Math.max(0, Math.min(3000, v.y)) };
        }
      }
    }
    out.desktop = od;
  }
  return out;
}

/* App Store slice: two id lists, validated against the live catalog.
   Ids the catalog doesn't know are dropped — a state saved while the
   store carried the old fictional catalog holds only unknown ids, so
   when nothing known survives, re-seed with the starter state instead
   of leaving the store empty. Updates only make sense for installed
   apps, so drop any update id that isn't installed while loading. */
export const KNOWN_STORE_IDS = new Set(STORE_APPS.map((a) => a.id));

export function saneStoreState(raw, fallback) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clone(fallback);
  const ids = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string"))] : null);
  const installedRaw = ids(raw.installed);
  const updatesRaw = ids(raw.updates);
  if (!installedRaw || !updatesRaw) return clone(fallback);
  const installed = installedRaw.filter((id) => KNOWN_STORE_IDS.has(id));
  if (installedRaw.length > 0 && installed.length === 0) return clone(fallback);
  return { installed, updates: updatesRaw.filter((id) => installed.includes(id)) };
}

export const isDirTree = (x) => !!x && typeof x === "object" && x.t === "dir" && Array.isArray(x.kids);

/* File-system nodes can carry an `app` id (Applications-folder entries,
   media files with an "open with" target). A state saved while an app
   existed that has since been removed from the portfolio would otherwise
   leave a dead .app behind in Finder, so prune nodes that point at
   unknown app ids when loading. APP_INFO keys every app id. */
export const KNOWN_APP_IDS = new Set(Object.keys(APP_INFO));

export function pruneUnknownAppNodes(node) {
  if (!node || typeof node !== "object") return node;
  if (node.t === "dir" && Array.isArray(node.kids)) {
    node.kids = node.kids.filter((k) => !(k && k.app && !KNOWN_APP_IDS.has(k.app)));
    node.kids.forEach(pruneUnknownAppNodes);
  }
  return node;
}
