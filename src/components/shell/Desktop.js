"use client";
/* Desktop composition: assembles menu bar, widgets, icons, window layers, Dock and overlays. */
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import clsx from "clsx";
import AppleLogo from "../AppleLogo";
import { useStore, smStageApps } from "@/store/useStore";
import { WALLPAPERS, accentHex } from "@/constants/data";
import { useLang, tNow } from "@/lib/i18n";
import { ensurePlayer } from "@/lib/player";
import { MC_OPEN, SM_THUMB_W, SM_LEFT } from "./shared";
import { Win } from "./Window";
import { Dock } from "./Dock";
import { Widgets } from "./DesktopIcons";
import { DesktopIcons, DesktopContextMenu } from "./DesktopMenu";
import { Launchpad } from "./Launchpad";
import { Spotlight } from "./Spotlight";
import { ControlCenter } from "./ControlCenter";
import { NotificationCenter } from "./NotificationCenter";
import { MissionControl, StageStrip } from "./MissionControl";
import { MenuBar, ForceQuit } from "./MenuBar";
import { PowerOverlay } from "./LockScreen";

/* ---------------- Desktop ---------------- */
/* One Space's window layer. Only the current space's layer is mounted
   at rest; during a space switch both the outgoing and incoming layers
   are mounted (disjoint window sets) and slide horizontally together.
   The layer itself ignores pointer events — each Win opts back in — so
   the desktop icons and widgets underneath stay clickable. */
export function SpaceLayer({ spaceId, style }) {
  const windows = useStore((s) => s.windows);
  const firstId = useStore((s) => s.spaces[0]?.id);
  return (
    <div className="absolute inset-0 pointer-events-none" style={style}>
      {windows.filter((w) => (w.spaceId || firstId) === spaceId).map((w) => <Win key={w.uid} w={w} />)}
    </div>
  );
}

export default function Desktop() {
  const s = useStore();
  const hydrate = useStore((st) => st.hydrate);
  const [clock, setClock] = useState(dayjs());
  const [battery, setBattery] = useState(null);
  const [charging, setCharging] = useState(false);
  useEffect(() => { hydrate(); }, [hydrate]);
  /* Shared music engine: reacts to the store's playback state so Control
     Center / Music playback works even with no Music window mounted. */
  useEffect(() => { ensurePlayer(); }, []);
  /* Effective appearance: prefs.appearanceMode drives the store's `dark`
     flag — Auto follows the OS preference (with a live change listener),
     Light/Dark pin it. Everything else in the app keeps reading `dark`. */
  /* Language: the persisted prefs.lang drives dayjs's global locale so
     every formatted date (menu-bar clock, lock screen, Calendar widget,
     Notification Center) follows the UI language. The "id" locale itself
     is imported once in src/lib/i18n.js. */
  const lang = useLang();
  useEffect(() => { dayjs.locale(lang === "id" ? "id" : "en"); }, [lang]);
  const appearanceMode = useStore((st) => st.prefs.appearanceMode);
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const fn = () => setSystemDark(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  useEffect(() => {
    const eff = appearanceMode === "auto" ? systemDark : appearanceMode === "dark";
    if (eff !== useStore.getState().dark) useStore.getState().set({ dark: eff });
  }, [appearanceMode, systemDark]);
  useEffect(() => { const t = setInterval(() => setClock(dayjs()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (navigator.getBattery) navigator.getBattery().then((b) => { const upd = () => { setBattery(Math.round(b.level * 100)); setCharging(b.charging); }; upd(); b.addEventListener("levelchange", upd); b.addEventListener("chargingchange", upd); }).catch(() => {}); }, []);
  useEffect(() => {
    const h = (e) => {
      if (useStore.getState().powerState === "sleep") { useStore.getState().wakeFromSleep(); return; }
      /* While locked, keys belong to the password field — global shortcuts
         (⌘K Spotlight, Escape-closes-overlays) stay inert behind the lock. */
      if (useStore.getState().powerState === "locked") return;
      /* Mission Control: F3 or Control+↑ toggles the overview (the same
         keys a real Mac uses). While it's up, keys are inert except the
         toggles themselves and Escape, which exits without changing
         focus. (Never reached while locked/sleeping — handled above.) */
      const mc = useStore.getState().missionControl;
      if (e.key === "F3" || (e.ctrlKey && e.key === "ArrowUp")) {
        e.preventDefault();
        s.set(mc ? { missionControl: false } : MC_OPEN);
        return;
      }
      /* Spaces: Ctrl+← / Ctrl+→ move between desktops and Ctrl+1..6
         jumps straight to one — the real macOS shortcuts. The browser
         CAN hand these to the page on Windows (the host OS switches its
         own virtual desktops with Win+Ctrl+arrows, which a page never
         sees), so preventDefault is safe. Skipped while typing: in a
         text field Ctrl+arrows mean "jump by word" (VS Code's editor
         overlay, Terminal input, rename fields…) and stay untouched. */
      const inText = !!(e.target && e.target.closest && e.target.closest("input, textarea, [contenteditable]")) || !!e.target?.isContentEditable;
      const spaceKey = !inText && e.ctrlKey && !e.metaKey && !e.altKey;
      if (spaceKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        useStore.getState().switchSpaceBy(e.key === "ArrowLeft" ? -1 : 1);
        return;
      }
      if (mc) { if (e.key === "Escape" || (e.ctrlKey && e.key === "ArrowDown")) s.set({ missionControl: false }); return; }
      if (spaceKey && /^[1-6]$/.test(e.key)) {
        const sp = useStore.getState().spaces[Number(e.key) - 1];
        if (sp) { e.preventDefault(); useStore.getState().switchSpace(sp.id); }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); s.set({ spotlight: !useStore.getState().spotlight, notifCenter: false, missionControl: false }); }
      if (e.key === "Escape") s.set({ spotlight: false, launchpad: false, controlCenter: false, notifCenter: false, mbMenu: null, forceQuitOpen: false, contextMenu: null, desktopInfo: null, desktopExpandStack: null });
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [s]);
  /* Space switching slides the window layer horizontally (direction-
     aware): the outgoing space's layer exits one side while the new
     space's layer enters from the other, then the old layer unmounts.
     Mission Control cancels any in-flight slide (it has its own view of
     the spaces). */
  const [slide, setSlide] = useState(null); // {from, to, dir, on}
  const slideTimer = useRef(null);
  const prevSpaceRef = useRef(s.currentSpaceId);
  useEffect(() => {
    const prev = prevSpaceRef.current;
    if (prev === s.currentSpaceId) return;
    prevSpaceRef.current = s.currentSpaceId;
    clearTimeout(slideTimer.current);
    if (s.missionControl) { setSlide(null); return; }
    const pi = s.spaces.findIndex((sp) => sp.id === prev);
    if (pi < 0) { setSlide(null); return; }
    const ni = s.spaces.findIndex((sp) => sp.id === s.currentSpaceId);
    const dir = ni >= pi ? 1 : -1;
    setSlide({ from: prev, to: s.currentSpaceId, dir, on: false });
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setSlide((sl) => (sl ? { ...sl, on: true } : sl))));
    slideTimer.current = setTimeout(() => setSlide(null), 400);
    return () => cancelAnimationFrame(raf);
  }, [s.currentSpaceId, s.missionControl, s.spaces]);
  useEffect(() => () => clearTimeout(slideTimer.current), []);
  useEffect(() => { if (!s.booted) { const t = setTimeout(() => s.boot(), 1800); return () => clearTimeout(t); } }, [s.booted]);
  useEffect(() => { document.documentElement.dataset.appearance = s.dark ? "dark" : "light"; document.documentElement.classList.toggle("dark", s.dark); }, [s.dark]);

  if (!s.booted) return (
    <div className="h-screen bg-black text-white flex flex-col items-center justify-center gap-8">
      <AppleLogo size={88} className="text-white" /><div className="w-52 h-1.5 rounded-full bg-white/25 overflow-hidden"><div className="h-full w-2/3 bg-white rounded-full animate-pulse" /></div>
    </div>
  );

  /* Wallpaper state is a WALLPAPERS id, or an image path ("/photos/…")
     when set from a real photo in the Photos app. */
  const wp = s.wallpaper && s.wallpaper.startsWith("/")
    ? { css: `url('${s.wallpaper}') center / cover no-repeat` }
    : WALLPAPERS.find((w) => w.id === s.wallpaper) || WALLPAPERS[0];
  const accent = accentHex(s.prefs.accent);
  const highlight = s.prefs.highlight === "accent" ? accent : s.prefs.highlight;
  /* Stage Manager hides desktop icons + widgets while a stage is up
     (the real default); they return when the wallpaper is clicked to
     show the desktop, or when SM turns off. */
  const smHideDesktop = s.prefs.stageManager && !s.missionControl
    && smStageApps(s, s.currentSpaceId).length > 0;
  /* Strip auto-hide: while a center-stage window overlaps the strip
     zone the strip slides off-screen; touching the left edge reveals
     it, and it stays while the pointer is over the strip. */
  const onDesktopPointerMove = (e) => {
    const st = useStore.getState();
    if (!st.prefs.stageManager || st.missionControl) return;
    const stage = smStageApps(st, st.currentSpaceId);
    const firstId = st.spaces[0]?.id;
    /* "Overlaps the strip" = maximized, or dragged far enough left to
       cover most of a thumbnail. A window merely grazing the strip's
       right edge (the cascade start position) keeps the strip up. */
    const overlap = st.windows.some((w) => (w.spaceId || firstId) === st.currentSpaceId
      && !w.minimized && stage.includes(w.appId) && (w.maximized || w.x < 96));
    const shown = !overlap || e.clientX < 8 || (st.smStripShown && e.clientX < SM_LEFT + SM_THUMB_W + 24);
    if (shown !== st.smStripShown) st.set({ smStripShown: shown });
  };
  return (
    <main className={clsx("h-screen w-screen overflow-hidden relative select-none", s.dark && "dark", s.prefs.scrollBars === "always" && "scrollbars-always")}
      style={{ background: s.dark && wp.cssDark ? wp.cssDark : wp.css, filter: `brightness(${s.brightness}%)`, "--accent": accent, "--highlight": highlight }}
      onContextMenu={(e) => { e.preventDefault(); if (!s.missionControl) s.set({ contextMenu: { x: e.clientX, y: e.clientY } }); }}
      onPointerMove={onDesktopPointerMove}
      onClick={(e) => {
        if (s.contextMenu) s.set({ contextMenu: null });
        /* Clicking the bare wallpaper deselects desktop icons and
           collapses any expanded stack, like the real desktop. */
        if (e.target === e.currentTarget) s.set({ desktopSel: null, desktopExpandStack: null });
        if (s.mbMenu) s.set({ mbMenu: null });
        if (s.notifCenter) s.set({ notifCenter: false });
        /* Stage Manager: clicking the wallpaper itself toggles between
           the stage and the bare desktop. */
        if (s.prefs.stageManager && !s.missionControl && e.target === e.currentTarget) s.smToggleDesktop();
      }}>

      <MenuBar battery={battery} charging={charging} clock={clock} />

      <div className={clsx("transition-opacity duration-300", smHideDesktop && "opacity-0 pointer-events-none")}>
        <Widgets />
      </div>

      <DesktopIcons hidden={smHideDesktop} />

      {slide ? (
        <>
          <SpaceLayer spaceId={slide.from} style={{ transform: `translateX(${slide.on ? -slide.dir * 100 : 0}%)`, transition: slide.on ? "transform .36s cubic-bezier(.32,.72,.24,1)" : "none" }} />
          <SpaceLayer spaceId={slide.to} style={{ transform: `translateX(${slide.on ? 0 : slide.dir * 100}%)`, transition: slide.on ? "transform .36s cubic-bezier(.32,.72,.24,1)" : "none" }} />
        </>
      ) : (
        <SpaceLayer spaceId={s.currentSpaceId} />
      )}
      {s.prefs.stageManager && !s.missionControl && !slide && <StageStrip />}
      <Dock />
      {s.launchpad && <Launchpad />}
      {s.spotlight && <Spotlight />}
      {s.controlCenter && <ControlCenter />}
      {s.notifCenter && <NotificationCenter />}
      {s.missionControl && <MissionControl wp={wp} dark={s.dark} />}
      {s.forceQuitOpen && <ForceQuit />}
      <PowerOverlay wp={wp} dark={s.dark} battery={battery} charging={charging} clock={clock} />

      <DesktopContextMenu />

      {/* Mobile hint */}
      <div className="sm:hidden absolute bottom-20 inset-x-0 text-center text-white/90 text-xs drop-shadow pointer-events-none">{tNow("mob.hint")}</div>
    </main>
  );
}
