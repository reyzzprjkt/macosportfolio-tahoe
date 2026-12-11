"use client";
/* The window renderer: drag/resize, tiling snap, Genie minimize, Stage Manager strip transform. */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import clsx from "clsx";
import { X, Minus, Plus, Undo2 } from "lucide-react";
import { useStore, smStageApps } from "@/store/useStore";
import { appById, AppContent, AppIcon } from "../apps";
import { usePhone } from "@/lib/usePhone";
import { tNow } from "@/lib/i18n";
import { useMedia, useViewport, mcRect, mcLayout, smLayout, seenWinUids } from "./shared";

/* ---------------- Window tiling (Sequoia-style) ----------------
   The translucent outline shown while a title-bar drag hugs a screen
   edge/corner: an inset preview of the rect the window will take on
   release. Geometry mirrors the store's tileWindow rects (usable area
   starts below the 28px menu bar), pulled in by a small margin the way
   the real preview floats off the edges. */
export function snapPreviewStyle(mode) {
  const vw = window.innerWidth, vh = window.innerHeight, top = 28, H = vh - top, m = 6;
  const base = { position: "fixed", zIndex: 9980, pointerEvents: "none" };
  switch (mode) {
    case "fill": return { ...base, left: m, top: top + m, width: vw - m * 2, height: H - m * 2 };
    case "left": return { ...base, left: m, top: top + m, width: vw / 2 - m * 2, height: H - m * 2 };
    case "right": return { ...base, left: vw / 2 + m, top: top + m, width: vw / 2 - m * 2, height: H - m * 2 };
    case "tl": return { ...base, left: m, top: top + m, width: vw / 2 - m * 2, height: H / 2 - m * 2 };
    case "tr": return { ...base, left: vw / 2 + m, top: top + m, width: vw / 2 - m * 2, height: H / 2 - m * 2 };
    case "bl": return { ...base, left: m, top: top + H / 2 + m, width: vw / 2 - m * 2, height: H / 2 - m * 2 };
    case "br": return { ...base, left: vw / 2 + m, top: top + H / 2 + m, width: vw / 2 - m * 2, height: H / 2 - m * 2 };
    default: return base;
  }
}

/* The little filled-rect glyph the real green-button tiling menu uses:
   an outline window with the tiled region shaded. */
export function TileGlyph({ mode }) {
  const seg = {
    fill: { left: 0, top: 0, width: "100%", height: "100%" },
    left: { left: 0, top: 0, width: "50%", height: "100%" },
    right: { right: 0, top: 0, width: "50%", height: "100%" },
    tl: { left: 0, top: 0, width: "50%", height: "50%" },
    tr: { right: 0, top: 0, width: "50%", height: "50%" },
    bl: { left: 0, bottom: 0, width: "50%", height: "50%" },
    br: { right: 0, bottom: 0, width: "50%", height: "50%" },
  }[mode];
  return (
    <span className="relative block w-[15px] h-[11px] rounded-[3px] ring-1 ring-current opacity-70 overflow-hidden shrink-0">
      <span className="absolute bg-current" style={seg} />
    </span>
  );
}

/* ---------------- Window ---------------- */
export function Win({ w }) {
  const { focusApp, closeApp, minimizeApp, toggleMax, moveWindow, resizeWindow, tileWindow, untileWindow, restoreFromTile, smShowApp, dark, aboutAppId } = useStore();
  /* "Tint window background with wallpaper color" (Settings → Appearance):
     a fixed violet tint from the Monterey palette, mixed over the normal
     window background. The About windows keep their solid card colour. */
  const tintWindows = useStore((s) => s.prefs.tintWindows);
  const tintStyle = tintWindows && w.appId !== "aboutmac" && w.appId !== "aboutapp"
    ? { backgroundColor: dark ? "color-mix(in srgb, #5b4bc4 18%, rgba(24,24,28,0.94))" : "color-mix(in srgb, #7a5af8 9%, rgba(255,255,255,0.94))" }
    : null;
  const ref = useRef(null);
  /* Mission Control: while the overview is open this window renders as a
     scaled thumbnail of itself. The transform is GSAP-driven (x/y/scale)
     so the window's state geometry is never mutated — exiting animates
     the same element back to identity and everything is exactly where
     it was. Minimized windows don't render at all, so they never join
     the overview (real macOS behaviour). */
  const missionControl = useStore((s) => s.missionControl);
  const allWindows = useStore((s) => s.windows);
  /* Mission Control spreads the CURRENT space's windows (the spaces
     strip on top covers the others), so the layout is computed over
     this window's space-mates only. */
  const currentSpaceId = useStore((s) => s.currentSpaceId);
  const firstSpaceId = useStore((s) => s.spaces[0]?.id);
  const vp = useViewport();
  const mobile = useMedia("(max-width: 640px)");
  const phone = usePhone();
  /* Stage Manager: while it's on, windows whose app isn't center-stage
     on the current space live as thumbnails in the left strip — the
     same transform-only technique as Mission Control, so swapping a
     group center-stage (or toggling SM off) animates the element back
     to its untouched natural rect. Mission Control takes precedence:
     it spreads every window regardless of the strip. */
  const smOn = useStore((s) => s.prefs.stageManager);
  const smStage = useStore((s) => s.smStage);
  const stripShown = useStore((s) => s.smStripShown);
  const onCurrentSpace = (w.spaceId || firstSpaceId) === currentSpaceId;
  const stageApps = smOn && onCurrentSpace
    ? smStageApps({ windows: allWindows, spaces: [{ id: firstSpaceId }], smStage }, currentSpaceId)
    : [];
  /* Inert on the small-screen clamp layout and in the iOS shell (Win
     never renders there), like tiling. */
  const inStrip = smOn && !missionControl && onCurrentSpace && !w.minimized && !stageApps.includes(w.appId) && !mobile && phone !== true;
  const smLay = inStrip ? smLayout(allWindows, stageApps, currentSpaceId, firstSpaceId, vp.w, vp.h).map.get(w.uid) : null;
  const stageKey = stageApps.join(",");
  const wasTransformedRef = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (missionControl) {
      wasTransformedRef.current = true;
      /* Minimized windows are excluded from the overview, like real
         macOS — they neither get a cell nor shift the others' layout. */
      const spaceWins = allWindows.filter((x) => (x.spaceId || firstSpaceId) === currentSpaceId && !x.minimized);
      const lay = mcLayout(spaceWins, vp.w, vp.h).get(w.uid);
      if (lay) gsap.to(el, { x: lay.dx, y: lay.dy, scale: lay.scale, duration: 0.5, ease: "power3.inOut" });
    } else if (inStrip && smLay && !smLay.hidden) {
      wasTransformedRef.current = true;
      /* Auto-hide: when a center window overlaps the strip it slides
         off the left edge until the pointer touches that edge. */
      gsap.to(el, { x: smLay.dx + (stripShown ? 0 : -215), y: smLay.dy, scale: smLay.scale, duration: 0.55, ease: "power3.inOut" });
    } else if (wasTransformedRef.current) {
      wasTransformedRef.current = false;
      gsap.to(el, { x: 0, y: 0, scale: 1, duration: 0.5, ease: "power3.inOut" });
    }
  }, [missionControl, inStrip, stripShown, stageKey, allWindows, vp, w.uid, currentSpaceId, firstSpaceId]); // eslint-disable-line react-hooks/exhaustive-deps
  const app = appById(w.appId);
  /* The generic About panel speaks for its target app: while it's focused
     the menu bar shows the target app's name, not "About". */
  const focusTitle = w.appId === "aboutapp" ? (appById(aboutAppId)?.title || app.title) : app.title;
  /* Tiling only exists on the real desktop shell: fixed-size windows
     can't tile, the small-screen clamp layout would fight the tile
     rects, and in the iOS shell apps are fullscreen (Win never renders
     there, but the first paint before usePhone resolves stays inert). */
  const tilingOK = !app.fixed && !mobile && phone !== true;
  const [snap, setSnap] = useState(null); // tile mode previewed mid-drag
  const [mcDrag, setMcDrag] = useState(null); // Mission Control thumbnail drag ghost {x, y}
  const [tileMenu, setTileMenu] = useState(false); // green-button tiling menu
  const tileTimer = useRef(null);
  const suppressGreenClick = useRef(false);
  useEffect(() => () => clearTimeout(tileTimer.current), []);
  useEffect(() => {
    if (seenWinUids.has(w.uid)) return;
    seenWinUids.add(w.uid);
    if (ref.current) gsap.fromTo(ref.current, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power2.out" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* Genie minimize/restore: when the store flags this window
     genie:"out", funnel it into its Dock icon (found via data-dock-app;
     apps without a Dock icon fall back to the bottom-centre of the
     screen) — a two-beat GSAP timeline: a slight squash + lean toward
     the icon, then the narrowing funnel (clip-path inset + shrink +
     travel) that sells the classic warp. genie:"in" plays it back out.
     The flag is the store's; this effect owns the visuals and calls
     genieDone when it lands. On the small-screen clamp layout (and in
     the iOS shell, where Win never renders) the effect is inert and
     commits instantly. A fallback timer guarantees the commit even if
     the timeline is interrupted. */
  useEffect(() => {
    if (!w.genie || missionControl) return;
    const el = ref.current;
    const done = () => useStore.getState().genieDone(w.uid);
    if (!el || mobile || phone === true) { done(); return; }
    const wr = el.getBoundingClientRect();
    const dockEl = document.querySelector(`[data-dock-app="${w.appId}"]`);
    let dx = -wr.left - wr.width / 2 + window.innerWidth / 2;
    let dy = window.innerHeight - wr.bottom + 6;
    if (dockEl) {
      const dr = dockEl.getBoundingClientRect();
      dx = dr.left + dr.width / 2 - (wr.left + wr.width / 2);
      dy = dr.top + dr.height / 2 - wr.bottom;
    }
    const lean = dx === 0 ? 0 : dx > 0 ? -5 : 5;
    gsap.killTweensOf(el);
    const fallback = setTimeout(done, 800);
    let tl;
    if (w.genie === "out") {
      tl = gsap.timeline({ onComplete: () => { clearTimeout(fallback); done(); } });
      tl.to(el, { scaleY: 0.62, y: wr.height * 0.16, skewX: lean, transformOrigin: "50% 100%", duration: 0.12, ease: "power2.out" }, 0)
        .to(el, { x: dx, y: dy, scaleX: 0.1, scaleY: 0.05, clipPath: "inset(0% 45% 0% 45%)", duration: 0.26, ease: "power2.in" }, 0.1);
    } else {
      gsap.set(el, { x: dx, y: dy, scaleX: 0.1, scaleY: 0.05, skewX: lean, clipPath: "inset(0% 45% 0% 45%)", transformOrigin: "50% 100%" });
      tl = gsap.timeline({
        onComplete: () => { clearTimeout(fallback); gsap.set(el, { clearProps: "clipPath,transform" }); done(); },
      });
      tl.to(el, { x: dx * 0.35, y: dy * 0.35, scaleX: 0.55, scaleY: 0.6, clipPath: "inset(0% 22% 0% 22%)", duration: 0.15, ease: "power2.out" }, 0)
        .to(el, { x: 0, y: 0, scaleX: 1, scaleY: 1, skewX: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 0.24, ease: "power3.out" }, 0.14);
    }
    return () => { clearTimeout(fallback); if (tl) tl.kill(); };
  }, [w.genie]); // eslint-disable-line react-hooks/exhaustive-deps
  const startDrag = (e) => {
    if (w.maximized || e.target.closest("button")) return;
    focusApp(w.uid, focusTitle);
    setTileMenu(false);
    let sx = e.clientX - w.x, sy = e.clientY - w.y;
    /* Tiling drag state: a tiled window first restores its floating size
       (below), and only a floating window shows the edge snap preview. */
    const wasTiled = tilingOK && !!w.tiled && !!w.preTile;
    let restored = false;
    let curW = w.w;
    let snapMode = null;
    const zoneFor = (ev) => {
      if (!tilingOK || (wasTiled && !restored)) return null;
      const vw = window.innerWidth, vh = window.innerHeight, E = 6;
      const L = ev.clientX <= E, R = ev.clientX >= vw - E, T = ev.clientY <= E, B = ev.clientY >= vh - E;
      if (T && L) return "tl";
      if (T && R) return "tr";
      if (B && L) return "bl";
      if (B && R) return "br";
      if (T) return "fill";
      if (L) return "left";
      if (R) return "right";
      return null;
    };
    const mv = (ev) => {
      /* Un-tile on the first real movement: back to the floating size,
         with the cursor keeping the same proportional grip across the
         title bar as it had on the tiled window. The vertical grab
         offset carries over unchanged (same title-bar height). */
      if (wasTiled && !restored && (Math.abs(ev.clientX - e.clientX) > 4 || Math.abs(ev.clientY - e.clientY) > 4)) {
        restored = true;
        const ratio = Math.min(1, Math.max(0, (e.clientX - w.x) / w.w));
        const nx = Math.round(ev.clientX - ratio * w.preTile.w);
        const ny = Math.max(28, ev.clientY - sy);
        restoreFromTile(w.uid, nx, ny);
        curW = w.preTile.w;
        sx = ev.clientX - nx; sy = ev.clientY - ny;
      }
      /* Below the un-tile threshold the tiled window doesn't budge. */
      if (wasTiled && !restored) return;
      let nx = ev.clientX - sx, ny = ev.clientY - sy;
      if (mobile) {
        /* Keep the title bar reachable: at least ~84px of the window
           stays on-screen horizontally, and the bar never leaves the
           lower part of the screen either. */
        nx = Math.max(-(curW - 84), Math.min(nx, window.innerWidth - 84));
        ny = Math.max(28, Math.min(ny, window.innerHeight - 110));
      } else {
        nx = Math.max(0, nx); ny = Math.max(28, ny);
      }
      moveWindow(w.uid, nx, ny);
      snapMode = zoneFor(ev);
      setSnap(snapMode);
    };
    const up = () => {
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up);
      setSnap(null);
      if (snapMode) tileWindow(w.uid, snapMode);
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  const startResize = (e) => {
    e.stopPropagation();
    const sx = e.clientX, sy = e.clientY, sw = w.w, sh = w.h;
    const mv = (ev) => resizeWindow(w.uid, sw + ev.clientX - sx, sh + ev.clientY - sy);
    const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  /* The tiling menu closes on any pointer-down outside it (and not on
     the green button itself, whose click toggles it shut instead). */
  useEffect(() => {
    if (!tileMenu) return;
    const fn = (e) => { if (!e.target.closest("[data-tile-menu]") && !e.target.closest("[data-tile-btn]")) setTileMenu(false); };
    window.addEventListener("pointerdown", fn, true);
    return () => window.removeEventListener("pointerdown", fn, true);
  }, [tileMenu]);
  const openTileMenuSoon = (ms) => {
    clearTimeout(tileTimer.current);
    tileTimer.current = setTimeout(() => setTileMenu(true), ms);
  };
  const tileMenuItems = [
    ["fill", "win.tileFill"], ["left", "win.tileLeft"], ["right", "win.tileRight"],
    ["tl", "win.tileTL"], ["tr", "win.tileTR"], ["bl", "win.tileBL"], ["br", "win.tileBR"],
  ];
  if (w.minimized) return null;
  let style;
  if (missionControl) {
    /* Overview: the section takes its NATURAL rect (the layout math and
       the GSAP transform are computed from it) — no maximized/mobile
       clamping while thumbnailed. */
    const r = mcRect(w, vp.w, vp.h);
    style = { left: r.x, top: r.y, width: r.w, height: r.h, zIndex: w.z, ...(w.maximized ? { borderRadius: 0 } : {}) };
  } else if (w.maximized) {
    style = { left: 0, top: 28, width: "100%", height: "calc(100% - 28px)", zIndex: w.z, borderRadius: 0 };
  } else if (mobile) {
    /* Phone fit (≤640px only; desktop rendering is untouched): clamp the
       window into the viewport with small margins — width ≤ 100vw − 16,
       height leaves room for the menu bar (28) and the Dock zone (~88) —
       and pull its position on-screen so the title bar stays reachable. */
    const vw = window.innerWidth, vh = window.innerHeight;
    const availH = Math.max(220, vh - 28 - 88);
    const width = Math.min(w.w, vw - 16);
    const height = Math.min(w.h, availH);
    const x = Math.max(8, Math.min(w.x, vw - width - 8));
    const y = Math.max(32, Math.min(w.y, Math.max(32, vh - 140)));
    style = { left: x, top: y, width, height, zIndex: w.z, maxWidth: "100vw", maxHeight: "calc(100dvh - 28px - 88px)" };
  } else {
    style = { left: w.x, top: w.y, width: w.w, height: w.h, zIndex: w.z };
  }
  /* Strip thumbnails sit below center-stage windows (which may overlap
     the strip — that's what triggers its auto-hide); windows past the
     group/stack cap hide until swapped in from the Dock or MC. */
  if (inStrip) {
    style = { ...style, zIndex: 3 };
    if (smLay?.hidden) style.visibility = "hidden";
  }
  return (
    <section ref={ref} onPointerDown={() => focusApp(w.uid, focusTitle)} style={{ ...style, ...tintStyle }}
      className={clsx("absolute pointer-events-auto flex flex-col overflow-hidden shadow-2xl shadow-black/40 ring-1 ring-black/20 backdrop-blur-2xl",
        (w.appId === "aboutmac" || w.appId === "aboutapp")
          ? (dark ? "bg-[#1e1e1e] text-neutral-100" : "bg-[#ececec] text-neutral-800")
          : w.appId === "settings"
            ? (dark ? "bg-[#1e1e1e] text-neutral-100" : "bg-[#f5f5f7] text-neutral-800")
            : (dark ? "bg-neutral-900/90 text-neutral-100" : "bg-white/90 text-neutral-800"),
        !w.maximized && !w.tiled && (w.appId === "finder" ? "rounded-[20px]" : "rounded-xl"))}>
      <header onPointerDown={startDrag} onDoubleClick={() => { if (!app.fixed) toggleMax(w.uid); }}
        className={clsx("h-10 shrink-0 flex items-center px-3 gap-2 select-none cursor-grab active:cursor-grabbing",
          (app.hideTitle || w.appId === "settings") ? "bg-transparent" : (dark ? "bg-white/5" : "bg-black/[0.04]"))}>
        <div className="relative flex gap-2 group"
          onPointerLeave={() => { clearTimeout(tileTimer.current); setTileMenu(false); }}>
          <button aria-label={tNow("common.close")} onPointerEnter={() => clearTimeout(tileTimer.current)} onClick={() => closeApp(w.uid)} className="w-3.5 h-3.5 rounded-full bg-[#ff5f57] grid place-items-center text-black/60"><X size={9} className="opacity-0 group-hover:opacity-100" /></button>
          <button aria-label={tNow("common.minimize")} onPointerEnter={() => clearTimeout(tileTimer.current)} onClick={() => minimizeApp(w.uid)} className="w-3.5 h-3.5 rounded-full bg-[#febc2e] grid place-items-center text-black/60"><Minus size={9} className="opacity-0 group-hover:opacity-100" /></button>
          <button aria-label={tNow("common.maximize")} data-tile-btn
            onPointerEnter={() => { if (tilingOK) openTileMenuSoon(450); }}
            onPointerDown={() => { if (tilingOK) { clearTimeout(tileTimer.current); tileTimer.current = setTimeout(() => { suppressGreenClick.current = true; setTileMenu(true); }, 500); } }}
            onPointerUp={() => clearTimeout(tileTimer.current)}
            onClick={() => {
              clearTimeout(tileTimer.current);
              if (suppressGreenClick.current) { suppressGreenClick.current = false; return; }
              if (tileMenu) { setTileMenu(false); return; }
              if (!app.fixed) toggleMax(w.uid);
            }}
            className={`w-3.5 h-3.5 rounded-full bg-[#28c840] grid place-items-center text-black/60 ${app.fixed ? "opacity-40" : ""}`}><Plus size={9} className="opacity-0 group-hover:opacity-100" /></button>
          {/* Green-button tiling menu (Sequoia): appears on hover /
              long-press of the green traffic light. */}
          {tileMenu && tilingOK && (
            <div data-tile-menu onPointerDown={(e) => e.stopPropagation()}
              className="absolute left-0 top-[calc(100%+7px)] z-50 w-60 rounded-xl bg-white/90 dark:bg-neutral-800/95 backdrop-blur-xl shadow-2xl ring-1 ring-black/10 p-1.5 text-[13px] text-neutral-800 dark:text-neutral-100 cursor-default">
              <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wide opacity-45">{tNow("win.tileMenuTitle")}</div>
              {tileMenuItems.map(([mode, key]) => (
                <button key={mode} onClick={() => { tileWindow(w.uid, mode); setTileMenu(false); }}
                  className="flex items-center gap-2.5 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">
                  <TileGlyph mode={mode} />{tNow(key)}
                </button>
              ))}
              {w.tiled && (<>
                <div className="my-1 h-px bg-black/10 dark:bg-white/10" />
                <button onClick={() => { untileWindow(w.uid); setTileMenu(false); }}
                  className="flex items-center gap-2.5 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">
                  <span className="grid place-items-center w-[15px] shrink-0"><Undo2 size={12} /></span>{tNow("win.tileRestore")}
                </button>
              </>)}
            </div>
          )}
        </div>
        {app.hideTitle
          ? <div className="flex-1" />
          : (<div className="flex-1 text-center text-[13px] font-medium flex items-center justify-center gap-1.5">
              <AppIcon app={app} className="w-4 h-4" />{app.title}
            </div>)}
        <div className="w-14" />
      </header>
      <div className="flex-1 overflow-auto relative"><AppContent appId={w.appId} /></div>
      {!w.maximized && !app.fixed && <div onPointerDown={startResize} className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize" />}
      {/* Snap preview: portalled to the body because the window section
          is backdrop-blurred (which would make a fixed child relative to
          the window instead of the screen). */}
      {snap && typeof document !== "undefined" && createPortal(
        <div aria-hidden className="rounded-[18px] bg-white/20 ring-2 ring-white/60 shadow-lg" style={snapPreviewStyle(snap)} />,
        document.body
      )}
      {/* Mission Control: a capture layer over the thumbnail — every
          control inside is inert. A plain click selects the window
          (exits the overview and focuses it); DRAGGING the thumbnail
          onto a Space in the strip moves the window to that space
          (pointer-based drag with a floating ghost chip; the hovered
          space thumbnail is outlined straight in the DOM). */}
      {missionControl && (
        <div role="button" aria-label={tNow("win.showApp", { app: app.title })} className="absolute inset-0 z-50 cursor-pointer"
          onPointerDown={(e) => {
            e.stopPropagation();
            const startX = e.clientX, startY = e.clientY;
            let dragging = false;
            const outline = (ev) => {
              const hit = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.("[data-mc-space]");
              document.querySelectorAll("[data-mc-space]").forEach((el) => { el.style.outline = el === hit ? "2px solid #fff" : ""; el.style.outlineOffset = "-2px"; });
              return hit;
            };
            const mv = (ev) => {
              if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) dragging = true;
              if (dragging) { setMcDrag({ x: ev.clientX, y: ev.clientY }); outline(ev); }
            };
            const up = (ev) => {
              window.removeEventListener("pointermove", mv);
              window.removeEventListener("pointerup", up);
              setMcDrag(null);
              document.querySelectorAll("[data-mc-space]").forEach((el) => { el.style.outline = ""; });
              if (dragging) {
                const hit = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.("[data-mc-space]");
                const target = hit?.getAttribute("data-mc-space");
                if (target && target !== currentSpaceId) useStore.getState().moveWindowToSpace(w.uid, target);
              } else {
                useStore.getState().set({ missionControl: false });
                focusApp(w.uid, focusTitle);
              }
            };
            window.addEventListener("pointermove", mv);
            window.addEventListener("pointerup", up);
          }} />
      )}
      {/* Stage Manager strip thumbnail: a capture layer over the scaled
          window (controls inside are inert). Click swaps the app
          center-stage; Shift-click adds it to the stage group — the
          signature Stage Manager interaction. */}
      {inStrip && !smLay?.hidden && (
        <div role="button" data-sm-strip={w.appId} aria-label={tNow("win.showApp", { app: app.title })} title={focusTitle}
          className="absolute inset-0 z-50 cursor-pointer"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); smShowApp(w.appId, e.shiftKey); }} />
      )}
      {mcDrag && typeof document !== "undefined" && createPortal(
        <div aria-hidden className="fixed z-[9999] pointer-events-none flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-800/85 text-white shadow-2xl ring-1 ring-white/25 backdrop-blur"
          style={{ left: mcDrag.x, top: mcDrag.y, transform: "translate(-50%, -140%)" }}>
          <AppIcon app={app} className="w-6 h-6" />
          <span className="text-[13px] font-medium whitespace-nowrap">{focusTitle}</span>
        </div>,
        document.body
      )}
    </section>
  );
}
