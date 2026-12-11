"use client";
/* System slice: boot/power, appearance, connectivity toggles, overlays,
   one-shot app requests, dev server flag, music playback, prefs. */
import { TRACKS } from "@/constants/data";
import { defaults } from "./defaults";
import {
  defaultPersistedState, loadPersistedState, clearPersistedState,
} from "./persisted";

export const createSystemSlice = (set, get) => ({
  booted: false,
  wallpaper: "monterey",
  dark: false,
  brightness: 100,
  wifi: true, bluetooth: true, focus: false, airdrop: true,
  launchpad: false, spotlight: false, controlCenter: false, notifCenter: false, contextMenu: null,
  /* Desktop icon session state (not persisted): selected item name,
     item being renamed inline, Get Info target (item name or
     "__desktop__"), Show View Options panel, expanded stack group key.
     contextMenu carries {x, y, item?} — item set = icon menu. */
  desktopSel: null, desktopRename: null, desktopInfo: null,
  desktopViewOptions: false, desktopExpandStack: null,
  /* Mission Control overlay (F3 / Ctrl+↑ / Launchpad tile): while on, the
     Win components render every window as a scaled thumbnail (transform
     only — window geometry in state is never touched). Not persisted. */
  missionControl: false,
  /* Menu bar state (not persisted): which dropdown is open, power overlay
     (null | "sleep" | "off"), Force Quit dialog, connected Wi-Fi network,
     and the Settings pane other UI asks Settings to open on. */
  mbMenu: null, powerState: null, forceQuitOpen: false,
  /* Set by boot(): this mount's lock screen is the power-on login window.
     LockScreen reads it to skip its fade-in (so the desktop never ghosts
     through after the boot screen) and clears it. Not persisted — every
     fresh page load boots again and re-locks. */
  bootLock: false,
  /* When Sleep began (ms epoch, not persisted). Wake-from-sleep compares
     it against prefs.lockRequireAfterSleep for the timed options
     ("5min" / "1hr"): a shorter sleep wakes straight to the desktop. */
  sleepSince: null,
  wifiNetwork: "Home Network", settingsPane: null,
  /* One-shot Finder navigation request (desktop "About Me" icon,
     Spotlight file results): {root, path, openFile?, select?, nonce} —
     path is the folder to show; openFile opens a file inside it, select
     merely selects an item inside it. Finder consumes it, then clears it. */
  finderRequest: null,
  /* One-shot "show this photo" / "open this note" requests (Spotlight):
     {id, nonce} — Photos / Notes consume them, then clear them. */
  photosRequest: null,
  notesRequest: null,
  /* One-shot "show this store app" request (Launchpad tiles of installed
     App Store apps): {id, nonce} — the App Store consumes it and opens
     that app's product page. Not persisted. */
  appStoreRequest: null,
  /* One-shot "open this URL in Safari" request: {url, nonce} — Safari
     consumes it and navigates its active tab; the iOS shell also watches
     it to swap the fullscreen app to Safari. Set by VS Code when its dev
     server becomes ready. Not persisted. */
  safariRequest: null,
  /* VS Code's simulated dev server: while `running`, Safari can reach
     http://localhost:3000 and shows the live preview of the simple
     workspace (and VS Code's terminal prints HMR lines on save).
     Session-only — a page reload stops the server. Not persisted. */
  devServer: { running: false, url: "http://localhost:3000" },
  /* Which app the generic "About ⟨App⟩" panel (app id "aboutapp") is
     currently showing — set by the app-name menu before opening it. */
  aboutAppId: null,
  /* Shared music playback state — the single source of truth consumed by
     BOTH the Music app and the Control Center Now Playing tile. The audio
     engine + position ticker live in src/lib/player.js and react to these
     fields, so playback runs independently of any window being mounted.
     Not persisted: a reload starts paused on the first track. */
  npIndex: 0, npPlaying: false, npElapsed: 0,
  /* Notification Center groups dismissed this session (app ids). Kept out
     of the persisted slices on purpose — a reload brings them back. */
  ncCleared: [],
  /* ---- Shared, persisted demo state (single source of truth) ----
     fsRoot/icloudRoot: the virtual file system Finder AND Terminal operate on.
     notes / calendarEvents / trashItems persist to localStorage (see persisted.js). */
  hydrated: false,
  /* Appearance & widget preferences (Settings → Appearance, desktop
     widgets). `dark` above stays the single EFFECTIVE appearance the app
     reads; Desktop derives it from prefs.appearanceMode (+ the OS
     preference in Auto) and writes it back here. */
  prefs: defaults.prefs,
  set: (patch) => set((s) => { Object.assign(s, patch); }),
  /* Boot lands on the lock screen (login window), like a real Mac powering
     on — booted and powerState flip in the SAME update, so the desktop is
     never rendered unobstructed, not even for one frame. */
  boot: () => set((s) => { s.booted = true; s.powerState = "locked"; s.bootLock = true; }),
  /* Enter Sleep (black screen), stamping when it began for the timed
     "Require password" options. All Sleep entry points go through here. */
  goSleep: () => set((s) => { s.powerState = "sleep"; s.sleepSince = Date.now(); }),
  /* Wake from Sleep, honouring Settings → Lock Screen → "Require password
     after sleep…": "never" (and a timed option whose delay hasn't elapsed
     yet) returns straight to the desktop; anything else lands on the lock
     screen. The manual Lock Screen menu item never comes through here —
     it always locks. */
  wakeFromSleep: () => set((s) => {
    if (s.powerState !== "sleep") return;
    const mode = s.prefs.lockRequireAfterSleep;
    let lock = true;
    if (mode === "never") lock = false;
    else if (mode === "5min" || mode === "1hr") {
      const delay = mode === "5min" ? 5 * 60 * 1000 : 60 * 60 * 1000;
      lock = !s.sleepSince || Date.now() - s.sleepSince >= delay;
    }
    s.powerState = lock ? "locked" : null;
    s.sleepSince = null;
  }),
  /* Load the saved demo state once, on the client. Initial render uses the
     seed defaults (identical to the server render), then swaps in the saved
     state — so no hydration mismatch. */
  hydrate: () => {
    if (get().hydrated || typeof window === "undefined") return;
    const saved = loadPersistedState();
    set((s) => {
      s.hydrated = true;
      if (saved) {
        s.fsRoot = saved.fs;
        s.icloudRoot = saved.icloud;
        s.notes = saved.notes;
        s.calendarEvents = saved.calendarEvents;
        s.reminders = saved.reminders;
        s.contacts = saved.contacts;
        s.whatsapp = saved.whatsapp;
        s.telegram = saved.telegram;
        s.vscode = saved.vscode;
        s.tipsState = saved.tipsState;
        s.trashItems = saved.trash;
        s.prefs = saved.prefs;
        s.photoFavs = saved.photoFavs;
        s.storeState = saved.storeState;
      }
    });
  },
  /* Clear the storage key and restore every persisted slice to its seed. */
  resetDemoData: () => {
    clearPersistedState();
    const d = defaultPersistedState();
    set((s) => {
      s.fsRoot = d.fs;
      s.icloudRoot = d.icloud;
      s.notes = d.notes;
      s.calendarEvents = d.calendarEvents;
      s.reminders = d.reminders;
      s.contacts = d.contacts;
      s.whatsapp = d.whatsapp;
      s.telegram = d.telegram;
      s.vscode = d.vscode;
      s.tipsState = d.tipsState;
      s.trashItems = d.trash;
      s.prefs = d.prefs;
      s.photoFavs = d.photoFavs;
      s.storeState = d.storeState;
    });
  },
  /* Merge a patch into the prefs slice (appearance, accent, widgets…). */
  setPref: (patch) => set((s) => { Object.assign(s.prefs, patch); }),
  /* ---- Shared music playback controls (Music app + Control Center) ----
     Pure state transitions; src/lib/player.js turns them into audio and
     advances npElapsed while playing (auto-stepping at the track's end). */
  npToggle: () => set((s) => { s.npPlaying = !s.npPlaying; }),
  npStep: (d) => set((s) => {
    s.npIndex = (s.npIndex + d + TRACKS.length) % TRACKS.length;
    s.npElapsed = 0;
  }),
  npPick: (i) => set((s) => { s.npIndex = i; s.npElapsed = 0; }),
  npSeek: (sec) => set((s) => { s.npElapsed = Math.max(0, sec); }),
  setDevServer: (patch) => set((s) => { Object.assign(s.devServer, patch); }),
});
