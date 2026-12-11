"use client";
/* Windows slice: window list, Spaces, tiling, Stage Manager.
   Session-only state (never persisted), like a real Mac's windows. */

let zTop = 10;
let seq = 0;
let spaceSeq = 1;

/* Spaces helpers (operate on a store draft or plain state): a window's
   space, falling back to the first space for any window created before
   spaces existed, and the topmost window on a space. */
const spaceOf = (s, w) => w.spaceId || (s.spaces[0] && s.spaces[0].id);
const topOnSpace = (s, spaceId, visibleOnly) => s.windows
  .filter((w) => spaceOf(s, w) === spaceId && (!visibleOnly || !w.minimized))
  .reduce((top, w) => (!top || w.z > top.z ? w : top), null);

/* ---- Stage Manager helpers ----
   `smStage` maps spaceId → the app ids currently center-stage on that
   space (usually one; Shift-clicking the strip groups several). An
   explicit empty array means "desktop shown" (wallpaper clicked — every
   window sits in the strip). A missing key means "not staged yet": the
   stage derives from the space's topmost visible window, which is how
   turning Stage Manager on (or switching to a fresh space) picks the
   current app. Stage membership is session-only, like spaces/windows;
   only the on/off pref persists. */
export function smStageApps(s, spaceId) {
  const visible = s.windows.filter((w) => spaceOf(s, w) === spaceId && !w.minimized);
  const present = new Set(visible.map((w) => w.appId));
  const stored = s.smStage ? s.smStage[spaceId] : undefined;
  if (stored) return stored.filter((a) => present.has(a));
  const top = visible.reduce((t, w) => (!t || w.z > t.z ? w : t), null);
  return top ? [top.appId] : [];
}
/* After a window closes/minimizes: drop stage apps that no longer have
   a visible window on the space. If the stage had apps and lost its
   last one, the most recent remaining app slides center-stage (real
   Stage Manager behaviour). An explicitly empty stage (desktop shown)
   stays empty. */
function smPruneStage(s, spaceId) {
  if (!s.prefs.stageManager || !s.smStage[spaceId]) return;
  const before = s.smStage[spaceId];
  if (!before.length) return;
  const after = smStageApps(s, spaceId);
  if (after.length) { s.smStage[spaceId] = after; return; }
  const visible = s.windows.filter((w) => spaceOf(s, w) === spaceId && !w.minimized);
  const top = visible.reduce((t, w) => (!t || w.z > t.z ? w : t), null);
  s.smStage[spaceId] = top ? [top.appId] : [];
}
/* Bring an app center-stage on a space (Stage Manager on): replaces the
   stage unless the app is already grouped on it. Used by openApp /
   focusApp so Dock, Launchpad, Spotlight and Mission Control clicks
   all land the app center-stage, like macOS. */
function smEnsureStage(s, spaceId, appId) {
  if (!s.prefs.stageManager) return;
  const stage = smStageApps(s, spaceId);
  if (!stage.includes(appId)) s.smStage[spaceId] = [appId];
}

export const createWindowsSlice = (set, get) => ({
  windows: [], // {uid, appId, x,y,w,h, z, minimized, maximized}
  activeApp: "Finder",
  /* Spaces (multiple desktops, macOS-style): each window carries a
     `spaceId`; only the current space's windows render on the desktop —
     the Dock, menu bar, widgets and desktop icons stay global, like a
     real Mac. Session-only, like the windows themselves (never
     persisted): a reload starts over with a single space. */
  spaces: [{ id: "space-1" }],
  currentSpaceId: "space-1",
  /* Stage Manager: per-space center-stage app ids (see smStageApps
     above) + whether the thumbnail strip is currently revealed (it
     auto-hides when a center window overlaps it). Session-only. */
  smStage: {}, smPrevStage: {}, smStripShown: true,
  openApp: (appId, meta) => {
    const s = get();
    const existing = s.windows.find((w) => w.appId === appId);
    set((st) => {
      st.activeApp = meta?.title || appId;
      st.launchpad = false; st.spotlight = false; st.missionControl = false;
      if (existing) {
        const w = st.windows.find((w) => w.appId === appId);
        /* Restoring a minimized window plays the genie effect back out
           of the Dock (Win animates it and clears the flag). */
        if (w.minimized) w.genie = "in";
        w.minimized = false; w.z = ++zTop;
        /* Remember the name this window speaks for in the menu bar (the
           About panel borrows its target app's name) so closeApp can hand
           focus to the right app when a window above/below it closes. */
        w.title = meta?.title || w.title || appId;
        /* Spaces: the window lives on its own space — opening its app
           (Dock, Launchpad, Spotlight…) jumps to that space, like macOS. */
        if (!w.spaceId) w.spaceId = st.currentSpaceId;
        st.currentSpaceId = w.spaceId;
        /* Stage Manager: opening a strip app swaps it center-stage. */
        smEnsureStage(st, w.spaceId, appId);
      } else {
        const off = (seq++ % 6) * 28;
        st.windows.push({
          uid: `${appId}-${Date.now()}`, appId, title: meta?.title || appId,
          x: 120 + off, y: 70 + off,
          w: meta?.w || 760, h: meta?.h || 500,
          z: ++zTop, minimized: false, maximized: false,
          spaceId: st.currentSpaceId, genie: null,
          /* Window tiling (Sequoia-style): `tiled` is null or a tile mode
             ("fill" | "left" | "right" | "tl" | "tr" | "bl" | "br") and
             `preTile` the floating rect to restore on un-tile. Session-only
             — windows are never persisted, so neither is this. */
          tiled: null, preTile: null,
        });
        /* Stage Manager: a newly opened app takes center stage. */
        smEnsureStage(st, st.currentSpaceId, appId);
      }
    });
  },
  /* Closing a window keeps the menu bar honest (real macOS behaviour):
     if the closed window had focus, focus passes to the next topmost
     window and the menu bar names THAT app; when the LAST window goes,
     the active app falls back to the default, Finder. Closing a window
     that did not have focus never changes the active app. */
  closeApp: (uid) => set((s) => {
    const closing = s.windows.find((w) => w.uid === uid);
    if (!closing) return;
    /* Focus bookkeeping is per-space now: only a window that was the
       focused window OF THE CURRENT SPACE hands focus on when it closes,
       and it hands it to the next window on that same space. */
    const onCurrent = spaceOf(s, closing) === s.currentSpaceId;
    const wasFocused = onCurrent && topOnSpace(s, s.currentSpaceId, true)?.uid === uid;
    s.windows = s.windows.filter((w) => w.uid !== uid);
    /* Stage Manager: if that was the stage's last window, the next
       strip group slides center-stage. */
    smPruneStage(s, spaceOf(s, closing));
    if (s.windows.length === 0) { s.activeApp = "Finder"; return; }
    if (!wasFocused) return;
    /* Prefer the next visible window on this space; if only minimized
       windows remain here, their app still becomes active (its windows
       stay minimized). An emptied space falls back to Finder. */
    const next = topOnSpace(s, s.currentSpaceId, true) || topOnSpace(s, s.currentSpaceId, false);
    s.activeApp = next?.title || "Finder";
  }),
  focusApp: (uid, title) => set((s) => {
    const w = s.windows.find((w) => w.uid === uid);
    if (w) {
      if (w.minimized) w.genie = "in"; // genie back out of the Dock
      w.z = ++zTop; w.minimized = false; w.title = title || w.title;
      /* Focusing a window on another space (Mission Control click, a
         minimized window restoring…) jumps to its space, like macOS —
         so a minimized window always restores onto its own space. */
      if (!w.spaceId) w.spaceId = s.currentSpaceId;
      s.currentSpaceId = w.spaceId;
      /* Stage Manager: focusing a strip window (Mission Control click,
         minimized restore…) swaps its app center-stage; focusing a
         window already in a stage group keeps the group intact. */
      smEnsureStage(s, w.spaceId, w.appId);
    }
    s.activeApp = title;
  }),
  /* Minimize plays the genie effect: the flag tells Win to animate the
     window into its Dock icon; Win calls genieDone when the funnel
     lands, and only then does `minimized` flip. A window that isn't on
     screen (another space, or Mission Control is up) minimizes
     instantly — there's no element to animate. */
  minimizeApp: (uid) => set((s) => {
    const w = s.windows.find((w) => w.uid === uid);
    if (!w) return;
    if (!s.missionControl && spaceOf(s, w) === s.currentSpaceId) w.genie = "out";
    else { w.minimized = true; smPruneStage(s, spaceOf(s, w)); }
  }),
  genieDone: (uid) => set((s) => {
    const w = s.windows.find((w) => w.uid === uid);
    if (!w) return;
    if (w.genie === "out") {
      w.minimized = true;
      /* Stage Manager: minimized windows leave the stage (they live in
         the Dock); the next strip group takes center stage. */
      smPruneStage(s, spaceOf(s, w));
    }
    w.genie = null;
  }),
  toggleMax: (uid) => set((s) => { const w = s.windows.find((w) => w.uid === uid); if (w) { w.maximized = !w.maximized; if (!w.maximized && w.tiled === "fill") { w.tiled = null; w.preTile = null; } w.z = ++zTop; } }),
  moveWindow: (uid, x, y) => set((s) => { const w = s.windows.find((w) => w.uid === uid); if (w && !w.maximized) { w.x = x; w.y = y; } }),
  resizeWindow: (uid, wdt, hgt) => set((s) => { const w = s.windows.find((w) => w.uid === uid); if (w && !w.maximized) { /* Resizing a tiled window by its corner converts it back to a floating window at its current rect. */ if (w.tiled && w.tiled !== "fill") { w.tiled = null; w.preTile = null; } w.w = Math.max(360, wdt); w.h = Math.max(260, hgt); } }),
  /* ---- Window tiling (macOS Sequoia/Tahoe) ----
     Tile rects live in the usable desktop area: full width, from just
     below the 28px menu bar to the bottom edge — the same area the
     existing maximize renders into (the Dock overlays it). The floating
     rect is saved in preTile the first time a window is tiled so un-tiling
     (menu "Restore", or dragging the window away) can bring it back. */
  tileWindow: (uid, mode) => {
    if (typeof window === "undefined") return;
    const vw = window.innerWidth, vh = window.innerHeight, H = vh - 28;
    const rects = {
      left: { x: 0, y: 28, w: vw / 2, h: H },
      right: { x: vw / 2, y: 28, w: vw / 2, h: H },
      tl: { x: 0, y: 28, w: vw / 2, h: H / 2 },
      tr: { x: vw / 2, y: 28, w: vw / 2, h: H / 2 },
      bl: { x: 0, y: 28 + H / 2, w: vw / 2, h: H / 2 },
      br: { x: vw / 2, y: 28 + H / 2, w: vw / 2, h: H / 2 },
    };
    set((s) => {
      const w = s.windows.find((x) => x.uid === uid);
      if (!w) return;
      if (!w.tiled) w.preTile = { x: w.x, y: w.y, w: w.w, h: w.h };
      if (mode === "fill") { w.maximized = true; w.tiled = "fill"; }
      else {
        const r = rects[mode];
        if (!r) return;
        w.maximized = false;
        w.x = r.x; w.y = r.y; w.w = r.w; w.h = r.h;
        w.tiled = mode;
      }
      w.minimized = false;
      w.z = ++zTop;
    });
  },
  /* Restore the floating rect saved when the window was tiled. */
  untileWindow: (uid) => set((s) => {
    const w = s.windows.find((x) => x.uid === uid);
    if (!w || !w.tiled) return;
    if (w.preTile) { w.x = w.preTile.x; w.y = w.preTile.y; w.w = w.preTile.w; w.h = w.preTile.h; }
    w.maximized = false; w.tiled = null; w.preTile = null;
  }),
  /* Dragging a tiled window away: restore its floating SIZE at the
     position the drag computed (the cursor keeps its proportional grip
     on the title bar), and clear the tile bookkeeping. */
  restoreFromTile: (uid, x, y) => set((s) => {
    const w = s.windows.find((x2) => x2.uid === uid);
    if (!w || !w.preTile) return;
    w.w = w.preTile.w; w.h = w.preTile.h;
    w.x = x; w.y = y;
    w.maximized = false; w.tiled = null; w.preTile = null;
  }),
  /* ---- Spaces (multiple desktops) ----
     Switching focuses the target space's topmost window (the menu bar
     names its app); an empty space activates Finder, like macOS. */
  switchSpace: (id) => set((s) => {
    if (id === s.currentSpaceId || !s.spaces.some((sp) => sp.id === id)) return;
    s.currentSpaceId = id;
    const next = topOnSpace(s, id, true) || topOnSpace(s, id, false);
    s.activeApp = next?.title || "Finder";
  }),
  switchSpaceBy: (d) => {
    const { spaces, currentSpaceId } = get();
    const i = spaces.findIndex((sp) => sp.id === currentSpaceId);
    const target = spaces[i + d];
    if (target) get().switchSpace(target.id);
  },
  addSpace: () => {
    let id = null;
    set((s) => {
      if (s.spaces.length >= 6) return;
      id = `space-${++spaceSeq}`;
      s.spaces.push({ id });
    });
    return id;
  },
  /* Closing a space moves its windows to the previous space (or the
     next one, if it was the first); closing the current space switches
     to that neighbour. The last space can never be closed. */
  closeSpace: (id) => set((s) => {
    const i = s.spaces.findIndex((sp) => sp.id === id);
    if (i < 0 || s.spaces.length <= 1) return;
    const neighbour = s.spaces[i - 1] || s.spaces[i + 1];
    s.windows.forEach((w) => { if (spaceOf(s, w) === id) w.spaceId = neighbour.id; });
    s.spaces.splice(i, 1);
    if (s.currentSpaceId === id) {
      s.currentSpaceId = neighbour.id;
      const next = topOnSpace(s, neighbour.id, true) || topOnSpace(s, neighbour.id, false);
      s.activeApp = next?.title || "Finder";
    }
  }),
  moveWindowToSpace: (uid, spaceId) => set((s) => {
    const w = s.windows.find((x) => x.uid === uid);
    if (w && s.spaces.some((sp) => sp.id === spaceId)) w.spaceId = spaceId;
    /* The window may have been its old space's whole stage. */
    if (w) smPruneStage(s, s.currentSpaceId);
  }),
  /* ---- Stage Manager ----
     The on/off pref persists; turning it on stages the current space's
     topmost app (the one you're using stays center, the rest collapse
     into the strip), turning it off just flips the pref — window rects
     were never touched, so everything animates back to normal. */
  setStageManager: (on) => set((s) => {
    s.prefs.stageManager = on;
    s.smStripShown = true;
    if (on) {
      const top = topOnSpace(s, s.currentSpaceId, true);
      s.smStage[s.currentSpaceId] = top ? [top.appId] : [];
    }
  }),
  /* Strip click: swap the clicked app center-stage. With `add`
     (Shift-click) the app JOINS the stage alongside the current group
     instead of replacing it — the signature Stage Manager grouping. */
  smShowApp: (appId, add) => set((s) => {
    const spaceId = s.currentSpaceId;
    const stage = smStageApps(s, spaceId);
    s.smStage[spaceId] = add && stage.length
      ? (stage.includes(appId) ? stage : [...stage, appId])
      : [appId];
    const wins = s.windows.filter((w) => w.appId === appId && spaceOf(s, w) === spaceId && !w.minimized);
    const top = wins.reduce((t, w) => (!t || w.z > t.z ? w : t), null);
    if (top) { top.z = ++zTop; s.activeApp = top.title || appId; }
  }),
  /* Clicking the wallpaper with Stage Manager on slides the stage into
     the strip and shows the desktop (icons/widgets return); clicking
     again brings the stage back. */
  smToggleDesktop: () => set((s) => {
    if (!s.prefs.stageManager) return;
    const spaceId = s.currentSpaceId;
    const stage = smStageApps(s, spaceId);
    if (stage.length) {
      s.smPrevStage[spaceId] = stage;
      s.smStage[spaceId] = [];
      s.activeApp = "Finder";
    } else {
      const prev = (s.smPrevStage[spaceId] || []).filter((a) =>
        s.windows.some((w) => w.appId === a && spaceOf(s, w) === spaceId && !w.minimized));
      const top = topOnSpace(s, spaceId, true);
      s.smStage[spaceId] = prev.length ? prev : (top ? [top.appId] : []);
      if (top) s.activeApp = top.title || top.appId;
    }
  }),
});
