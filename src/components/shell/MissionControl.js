"use client";
/* Mission Control spread, Spaces strip, Stage Manager strip badges. */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import clsx from "clsx";
import { X, Plus } from "lucide-react";
import { useStore, smStageApps } from "@/store/useStore";
import { appById, AppIcon } from "../apps";
import { tNow } from "@/lib/i18n";
import { useViewport, mcRect, mcLayout, smLayout } from "./shared";

/* ---------------- Mission Control ----------------
   The overview shell: a dim over the desktop (clicking it exits without
   changing focus), the Spaces strip up top — one "Desktop" space, drawn
   with the current wallpaper, plus the decorative "+" macOS shows for
   adding a space — and the app icon + name label under every thumbnail.
   The thumbnails themselves are the real window elements, transformed
   by the Win components using the same mcLayout() math, so this shell
   never touches window state. Everything here is pointer-events-none
   except the dim catcher; window selection happens through the capture
   layer inside each Win. */
export function MissionControl({ wp, dark }) {
  const s = useStore();
  const vp = useViewport();
  const ref = useRef(null);
  /* The Spaces strip starts compact and expands while hovered (bigger
     thumbnails, close badges) — the real Mission Control behaviour. */
  const [stripHover, setStripHover] = useState(false);
  useEffect(() => {
    if (ref.current) gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
  }, []);
  const firstId = s.spaces[0]?.id;
  /* The spread shows the current space's windows, minimized excluded —
     the same set the Win components lay out, so labels line up. */
  const spaceWins = s.windows.filter((w) => (w.spaceId || firstId) === s.currentSpaceId && !w.minimized);
  const layout = mcLayout(spaceWins, vp.w, vp.h);
  const bg = dark && wp.cssDark ? wp.cssDark : wp.css;
  const winsOn = (id) => s.windows.filter((w) => (w.spaceId || firstId) === id && !w.minimized);
  const thumbW = stripHover ? 148 : 104, thumbH = stripHover ? 82 : 58;
  return (
    <div ref={ref} className="absolute inset-0 z-[5]">
      <div className="absolute inset-0 bg-black/45" onClick={() => s.set({ missionControl: false })} />
      {/* Spaces strip: one thumbnail per space (wallpaper + proportional
          mini window rects), "Desktop N" labels, a + to add a space and
          a × on hover to close one. Clicking a thumbnail switches to
          that space and exits; window thumbnails can also be dragged
          onto these (data-mc-space is the drop-target hook). */}
      <div className="absolute inset-x-0 top-7 flex items-start justify-center gap-3 pt-2"
        onPointerEnter={() => setStripHover(true)} onPointerLeave={() => setStripHover(false)}>
        {s.spaces.map((sp, i) => {
          const current = sp.id === s.currentSpaceId;
          return (
            <div key={sp.id} className="relative flex flex-col items-center">
              <button data-mc-space={sp.id} aria-label={`${tNow("common.desktop")} ${i + 1}`}
                onClick={() => { if (!current) s.switchSpace(sp.id); s.set({ missionControl: false }); }}
                className={clsx("relative rounded-lg overflow-hidden shadow-lg transition-all duration-300 shrink-0",
                  current ? "ring-2 ring-white" : "ring-1 ring-white/40 hover:ring-white/80")}
                style={{ width: thumbW, height: thumbH, background: bg }}>
                {winsOn(sp.id).map((w) => {
                  const r = mcRect(w, vp.w, vp.h);
                  return (
                    <span key={w.uid} className="absolute rounded-[2px] bg-white/70 ring-1 ring-black/10"
                      style={{ left: `${(r.x / vp.w) * 100}%`, top: `${(r.y / vp.h) * 100}%`, width: `${(r.w / vp.w) * 100}%`, height: `${(r.h / vp.h) * 100}%` }} />
                  );
                })}
              </button>
              {stripHover && s.spaces.length > 1 && (
                <button aria-label={tNow("mc.closeSpace")} onClick={() => s.closeSpace(sp.id)}
                  className="absolute -left-1.5 -top-1.5 z-10 w-[18px] h-[18px] grid place-items-center rounded-full bg-neutral-700/95 text-white ring-1 ring-white/50 shadow">
                  <X size={11} />
                </button>
              )}
              <div className="mt-1 text-[11px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] whitespace-nowrap">{tNow("common.desktop")} {i + 1}</div>
            </div>
          );
        })}
      </div>
      {s.spaces.length < 6 && (
        <button aria-label={tNow("mc.addSpace")}
          onClick={() => { const id = s.addSpace(); if (id) s.switchSpace(id); }}
          className="absolute right-4 top-9 w-6 h-6 grid place-items-center rounded-full bg-white/15 hover:bg-white/30 text-white shadow ring-1 ring-white/30 backdrop-blur transition-colors">
          <Plus size={15} />
        </button>
      )}
      {/* Thumbnail labels (icon + app name), Tahoe style */}
      {spaceWins.map((w) => {
        const lay = layout.get(w.uid);
        if (!lay) return null;
        const app = appById(w.appId);
        const title = w.appId === "aboutapp" ? (appById(s.aboutAppId)?.title || app.title) : app.title;
        return (
          <div key={w.uid} className="absolute flex items-center gap-1.5 pointer-events-none"
            style={{ left: lay.cx, top: lay.cy + (lay.rect.h * lay.scale) / 2 + 9, transform: "translateX(-50%)" }}>
            <AppIcon app={app} className="w-5 h-5 drop-shadow" />
            <span className="text-[13px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] whitespace-nowrap">{title}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Stage Manager strip badges ----------------
   The app-icon badge on each strip group's corner (real Stage Manager
   marks every thumbnail stack with its app's icon). Rendered as an
   overlay at the layout's group geometry — inside the scaled window
   element the badge would shrink with the thumbnail. Clicks are
   handled by the capture layer inside each strip window; this layer
   is pointer-transparent and slides with the strip's auto-hide. */
export function StageStrip() {
  const windows = useStore((s) => s.windows);
  const smStage = useStore((s) => s.smStage);
  const currentSpaceId = useStore((s) => s.currentSpaceId);
  const firstId = useStore((s) => s.spaces[0]?.id);
  const stripShown = useStore((s) => s.smStripShown);
  const vp = useViewport();
  const stageApps = smStageApps({ windows, spaces: [{ id: firstId }], smStage }, currentSpaceId);
  const { groups } = smLayout(windows, stageApps, currentSpaceId, firstId, vp.w, vp.h);
  if (!groups.length) return null;
  return (
    <div aria-hidden className="absolute inset-0 z-[4] pointer-events-none"
      style={{ transform: `translateX(${stripShown ? 0 : -215}px)`, transition: "transform .5s cubic-bezier(.32,.72,.24,1)" }}>
      {groups.map((g) => (
        <div key={g.appId} className="absolute" style={{ left: g.cx + g.w / 2 - 16, top: g.cy + g.h / 2 - 16 }}>
          <AppIcon app={appById(g.appId)} className="w-8 h-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]" />
        </div>
      ))}
    </div>
  );
}
