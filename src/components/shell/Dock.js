"use client";
/* The Dock: magnification, running dots, context menus. */
import { useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { APPS, appById, AppIcon } from "../apps";
import { useT } from "@/lib/i18n";
import { useMedia } from "./shared";

/* ---------------- Dock ----------------
   Real macOS magnification: each icon's size is a smooth function of the
   cursor's distance to its (rest-state) centre — hovered icon peaks at
   1.45×, neighbours fall off with a smoothstep curve. Sizes are
   written straight to the DOM inside requestAnimationFrame (no React
   re-render per mousemove); slot centres are cached on pointer-enter
   while everything is at rest size, which keeps the maths stable.
   The bar itself is locked to its rest height (BASE + vertical
   padding): magnification widens the Dock sideways only — icons stay
   bottom-anchored and rise above the glass instead of pushing the bar
   taller (Rizqi's preference over stock macOS behaviour).
   On phones the base icon shrinks and the Dock scrolls horizontally. */
export function Dock() {
  const t = useT();
  const { windows, openApp, trashItems } = useStore();
  const mobile = useMedia("(max-width: 640px)");
  const BASE = mobile ? 34 : 44;
  const MAX = 1.45, RANGE = mobile ? 84 : 118;
  const dockApps = APPS.filter((a) => ["finder", "safari", "mail", "photos", "music", "terminal", "notes", "calendar", "weather", "maps", "settings"].includes(a.id));
  const itemRefs = useRef([]);
  const centersRef = useRef(null);
  const rafRef = useRef(0);
  const setItemRef = (i) => (el) => { itemRefs.current[i] = el; };

  const measure = () => {
    centersRef.current = itemRefs.current.map((el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    });
  };
  const applySizes = (clientX) => {
    const centers = centersRef.current || [];
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      let scale = 1;
      if (clientX !== null && centers[i]) {
        const d = Math.min(1, Math.abs(clientX - centers[i]) / RANGE);
        const t = 1 - d;
        scale = 1 + (MAX - 1) * (t * t * (3 - 2 * t));
      }
      const px = `${Math.round(BASE * scale)}px`;
      el.style.width = px; el.style.height = px;
    });
  };
  const onMove = (e) => {
    if (e.pointerType === "touch") return; /* let touch scroll the dock */
    if (!centersRef.current) measure();
    const x = e.clientX;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => applySizes(x));
  };
  const onLeave = () => {
    cancelAnimationFrame(rafRef.current);
    centersRef.current = null;
    applySizes(null);
  };
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);
  /* When the breakpoint flips, drop cached centres and reset sizes. */
  useEffect(() => { centersRef.current = null; applySizes(null); }, [mobile]); // eslint-disable-line react-hooks/exhaustive-deps

  const itemCls = "relative shrink-0 transition-[width,height] duration-100 ease-out";
  const itemStyle = { width: BASE, height: BASE };
  return (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[9990] flex items-end gap-1.5 px-2.5 py-2 rounded-[22px] bg-white/25 dark:bg-black/30 backdrop-blur-2xl ring-1 ring-white/30 shadow-xl max-w-[calc(100vw-12px)] overflow-x-auto sm:overflow-visible no-scrollbar"
      style={{ height: BASE + 16 }}
      onPointerMove={onMove} onPointerLeave={onLeave} onPointerCancel={onLeave}>
      <button ref={setItemRef(0)} title="Launchpad" onClick={() => useStore.getState().set({ launchpad: true, notifCenter: false, missionControl: false })}
        className={itemCls} style={itemStyle}>
        <img src="/icons/launchpad.svg" alt="Launchpad" draggable={false} className="w-full h-full drop-shadow" /></button>
      {dockApps.map((a, i) => {
        const running = windows.some((w) => w.appId === a.id);
        return (
          <button key={a.id} ref={setItemRef(i + 1)} title={a.title} data-dock-app={a.id} onClick={() => openApp(a.id, a)}
            className={itemCls} style={itemStyle}>
            <AppIcon app={a} className="w-full h-full drop-shadow" />
            {running && <span className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/90" />}
          </button>
        );
      })}
      <div className="w-px self-stretch bg-white/30 mx-0.5 shrink-0" />
      <button ref={setItemRef(dockApps.length + 1)} title={t("dock.trash")} data-dock-app="trash" onClick={() => openApp("trash", appById("trash"))}
        className={itemCls} style={itemStyle}>
        <img src={trashItems.length ? "/icons/trash-full.svg" : "/icons/trash.svg"} alt={t("dock.trash")} draggable={false} className="w-full h-full drop-shadow" /></button>
    </div>
  );
}
