"use client";
/* Apps slice: persisted demo state (virtual FS, Notes, Calendar,
   Reminders, Contacts, WhatsApp, Telegram, VS Code, Tips, Trash,
   Photos favourites, App Store) and its mutations. */
import dayjs from "dayjs";
import { nodeAt } from "@/constants/fs";
import { clone } from "./validate";
import { defaults } from "./defaults";

const treeKey = (root) => (root === "icloud" ? "icloudRoot" : "fsRoot");
const today = () => dayjs().format("YYYY-MM-DD");

/* Locate a node and its parent inside a (draft or plain) tree by name path. */
function locate(tree, path) {
  if (!tree || !path || path.length === 0) return null;
  const node = nodeAt(tree, path);
  if (!node) return null;
  const parent = nodeAt(tree, path.slice(0, -1));
  if (!parent || parent.t !== "dir") return null;
  const index = (parent.kids || []).findIndex((k) => k.n === node.n);
  return index < 0 ? null : { parent, node, index };
}

export const createAppsSlice = (set, get) => ({
  fsRoot: defaults.fs,
  icloudRoot: defaults.icloud,
  notes: defaults.notes,
  calendarEvents: defaults.calendarEvents,
  /* Reminders: { lists: [{id, name, color}], items: [{id, listId, title,
     done, due}] } — persisted like Notes. */
  reminders: defaults.reminders,
  /* Contacts: { groups: [{id, name}], contacts: [{id, name, company, phone,
     email, address, birthday, notes, color, groupId}] } — persisted. */
  contacts: defaults.contacts,
  /* WhatsApp: { chats: [{id, name, color, group, pinned, muted, fav,
     unread, members, messages: [{id, me, sender?, text, ts, status?,
     quote?}]}] } — persisted like Contacts. */
  whatsapp: defaults.whatsapp,
  /* Telegram: { chats: [{id, name, color, kind, verified, online, sub,
     pinned, muted, unread, members, messages: [{id, me, sender?, text, ts,
     status?, quote?, views?, photoCss?, link?}]}] } — persisted. */
  telegram: defaults.telegram,
  /* VS Code: { edits: {path: content}, openTabs: [path], active: path,
     theme: "dark" | "light" } — saved file overrides + editor session,
     persisted like the chat slices. */
  vscode: defaults.vscode,
  /* Tips bookmarks: { saved: [tipId] } — persisted. */
  tipsState: defaults.tipsState,
  trashItems: defaults.trash, // [{id, name, node|null, root, parentPath}]
  /* Photos favourites (photo ids from PHOTO_ITEMS in apps.js). */
  photoFavs: defaults.photoFavs,
  /* App Store install state: { installed: [ids], updates: [ids] } —
     ids from the store catalog (appStoreCatalog.js). Persisted. */
  storeState: defaults.storeState,
  /* ---- App Store install flow ----
     A fresh install lands on the latest version, so it also clears any
     pending update for that app. Updates only ever leave the list. */
  storeInstall: (id) => set((s) => {
    if (!s.storeState.installed.includes(id)) s.storeState.installed.push(id);
    s.storeState.updates = s.storeState.updates.filter((x) => x !== id);
  }),
  storeApplyUpdate: (id) => set((s) => {
    s.storeState.updates = s.storeState.updates.filter((x) => x !== id);
  }),
  storeApplyAllUpdates: () => set((s) => { s.storeState.updates = []; }),
  setNotes: (notes) => set((s) => { s.notes = notes; }),
  setReminders: (reminders) => set((s) => { s.reminders = reminders; }),
  setContacts: (contacts) => set((s) => { s.contacts = contacts; }),
  setWhatsApp: (whatsapp) => set((s) => { s.whatsapp = whatsapp; }),
  setTelegram: (telegram) => set((s) => { s.telegram = telegram; }),
  setVSCode: (vscode) => set((s) => { s.vscode = vscode; }),
  setTipsState: (tipsState) => set((s) => { s.tipsState = tipsState; }),
  setCalendarEvents: (updater) => set((s) => {
    s.calendarEvents = typeof updater === "function" ? updater(s.calendarEvents) : updater;
  }),
  /* ---- File-system mutations (shared by Finder and Terminal) ----
     All take root: "fs" | "icloud" and name paths (e.g. ["Users","rizqi",...]).
     They validate against current state first and return success. */

  fsRename: (root, path, newName) => {
    const name = (newName || "").trim();
    if (!name || name.includes("/")) return false;
    const tree = get()[treeKey(root)];
    const loc = locate(tree, path);
    if (!loc || loc.node.n === name) return false;
    if (loc.parent.kids.some((k, i) => i !== loc.index && k.n === name)) return false;
    set((s) => { const l = locate(s[treeKey(root)], path); if (l) { l.node.n = name; l.node.mod = today(); } });
    return true;
  },
  /* Move the node at srcPath into the directory at destDirPath (name kept). */
  fsMove: (root, srcPath, destDirPath) => {
    const tree = get()[treeKey(root)];
    const src = locate(tree, srcPath);
    const dest = nodeAt(tree, destDirPath);
    if (!src || !dest || dest.t !== "dir") return false;
    if (srcPath.join("/") === destDirPath.join("/")) return false;
    if (src.node.t === "dir" && (destDirPath.join("/") + "/").startsWith(srcPath.join("/") + "/")) return false; // into itself
    if ((dest.kids || []).some((k) => k.n === src.node.n)) return false;
    set((s) => {
      const t = s[treeKey(root)];
      const l = locate(t, srcPath);
      const d = nodeAt(t, destDirPath);
      if (!l || !d || d.t !== "dir") return;
      const [moved] = l.parent.kids.splice(l.index, 1);
      moved.mod = today();
      d.kids.push(moved);
    });
    return true;
  },
  /* Create a node inside the directory at parentPath. */
  fsCreate: (root, parentPath, node) => {
    const tree = get()[treeKey(root)];
    const parent = nodeAt(tree, parentPath);
    if (!parent || parent.t !== "dir" || !node || !node.n) return false;
    if ((parent.kids || []).some((k) => k.n === node.n)) return false;
    set((s) => {
      const p = nodeAt(s[treeKey(root)], parentPath);
      if (p && p.t === "dir") p.kids.push(clone(node));
    });
    return true;
  },
  /* Update a node's modified date (Terminal `touch` on an existing file). */
  fsTouch: (root, path) => {
    if (!locate(get()[treeKey(root)], path)) return false;
    set((s) => { const l = locate(s[treeKey(root)], path); if (l) l.node.mod = today(); });
    return true;
  },
  /* Remove the node at path and put it in the Trash (Finder "Move to Trash"
     and Terminal `rm` share this, so the Trash app + Dock icon stay in sync).
     The node snapshot is kept on the trash entry; Empty Trash drops it for good. */
  fsTrash: (root, path) => {
    const tree = get()[treeKey(root)];
    const loc = locate(tree, path);
    if (!loc) return false;
    const snapshot = clone(loc.node);
    const entry = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: loc.node.n,
      node: snapshot,
      root,
      parentPath: path.slice(0, -1),
    };
    set((s) => {
      const l = locate(s[treeKey(root)], path);
      if (l) l.parent.kids.splice(l.index, 1);
      s.trashItems.push(entry);
    });
    return true;
  },
  emptyTrash: () => set((s) => { s.trashItems = []; }),
});
