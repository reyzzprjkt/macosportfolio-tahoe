"use client";
/* Shared shell helpers: viewport hooks, Mission Control / Stage Manager layout math, glyphs. */
import { useEffect, useState } from "react";

/* Reactive media query (client-only; false during prerender). */
export function useMedia(q) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const fn = () => setM(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, [q]);
  return m;
}

/* Reactive viewport size (client-only; a sane default until mount). */
export function useViewport() {
  const [vp, setVp] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const fn = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    fn();
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return vp;
}

/* ---------------- Mission Control layout ----------------
   One layout computation shared by the Win components (which transform
   themselves into their cell) and the MissionControl overlay (which
   draws the labels at the same coordinates). Window order is the store
   array order (creation order) — stable even if z-order changes while
   the overview is open. Each window keeps its natural rect; the layout
   returns the translate/scale that centres it, shrunk to fit, in its
   grid cell (transform-origin: centre, matching GSAP's default). */
export const MC_TOP = 124;    // below the menu bar + Spaces strip

export const MC_BOTTOM = 92;  // above the Dock zone

export const MC_SIDE = 44;

export function mcRect(w, vw, vh) {
  return w.maximized ? { x: 0, y: 28, w: vw, h: vh - 28 } : { x: w.x, y: w.y, w: w.w, h: w.h };
}

export function mcLayout(windows, vw, vh) {
  const map = new Map();
  const n = windows.length;
  if (!n) return map;
  const availW = Math.max(200, vw - MC_SIDE * 2);
  const availH = Math.max(160, vh - MC_TOP - MC_BOTTOM);
  const cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * (availW / availH)))));
  const rows = Math.ceil(n / cols);
  const cw = availW / cols, ch = availH / rows;
  windows.forEach((w, i) => {
    const rect = mcRect(w, vw, vh);
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    const col = i - row * cols;
    /* Centre a short last row, like macOS does. */
    const rowOff = ((cols - inRow) * cw) / 2;
    const cx = MC_SIDE + rowOff + cw * (col + 0.5);
    const cy = MC_TOP + ch * (row + 0.5);
    const scale = Math.max(0.05, Math.min((cw - 44) / rect.w, (ch - 58) / rect.h, 1));
    map.set(w.uid, {
      rect, cx, cy, scale,
      dx: cx - (rect.x + rect.w / 2),
      dy: cy - (rect.y + rect.h / 2),
    });
  });
  return map;
}

/* Opening Mission Control closes every other overlay, like macOS. */
export const MC_OPEN = { missionControl: true, launchpad: false, spotlight: false, controlCenter: false, notifCenter: false, mbMenu: null, contextMenu: null, forceQuitOpen: false };

/* ---------------- Stage Manager strip layout ----------------
   Same transform-only trick as Mission Control: strip windows keep
   their natural rect in state and GSAP translates/scales the element
   into its thumbnail slot, so toggling Stage Manager off (or swapping
   a group center-stage) animates the very same element home and no
   window geometry is ever mutated. Groups are per-app, most recently
   used first, capped at 6 like the real strip; an app's windows stack
   with a small fan offset behind the top one. Returns the per-window
   transform map plus group geometry (for the icon badges). */
export const SM_MAX_GROUPS = 6;

export const SM_THUMB_W = 148;

export const SM_LEFT = 12;

export const SM_GAP = 16;

export function smLayout(windows, stageApps, spaceId, firstId, vw, vh) {
  const map = new Map();
  const groups = [];
  const stripWins = windows.filter((w) =>
    (w.spaceId || firstId) === spaceId && !w.minimized && !stageApps.includes(w.appId));
  const byApp = new Map();
  stripWins.forEach((w) => {
    if (!byApp.has(w.appId)) byApp.set(w.appId, []);
    byApp.get(w.appId).push(w);
  });
  const ordered = [...byApp.entries()]
    .map(([appId, wins]) => ({ appId, wins: wins.sort((a, b) => b.z - a.z), recency: Math.max(...wins.map((w) => w.z)) }))
    .sort((a, b) => b.recency - a.recency);
  const shown = ordered.slice(0, SM_MAX_GROUPS);
  /* Windows past the 6-group cap (or deep in a stack) hide entirely —
     they're still reachable from the Dock / Mission Control, which
     swaps them center-stage. */
  ordered.slice(SM_MAX_GROUPS).forEach((g) => g.wins.forEach((w) => map.set(w.uid, { hidden: true })));
  if (!shown.length) return { map, groups };
  const slotH = (g) => {
    const r = mcRect(g.wins[0], vw, vh);
    return Math.max(76, Math.min(SM_THUMB_W, (SM_THUMB_W * r.h) / r.w));
  };
  let heights = shown.map(slotH);
  let total = heights.reduce((a, b) => a + b, 0) + SM_GAP * (shown.length - 1);
  const availH = Math.max(200, vh - 28 - 100); // menu bar + Dock zone
  let thumbW = SM_THUMB_W;
  if (total > availH) {
    const f = availH / total;
    heights = heights.map((h) => h * f);
    thumbW = SM_THUMB_W * f;
    total = availH;
  }
  let y = Math.max(44, 28 + (availH - total) / 2);
  shown.forEach((g, gi) => {
    const h = heights[gi];
    const cx = SM_LEFT + thumbW / 2;
    const cy = y + h / 2;
    groups.push({ appId: g.appId, cx, cy, w: thumbW, h });
    g.wins.forEach((w, i) => {
      if (i >= 3) { map.set(w.uid, { hidden: true }); return; }
      const rect = mcRect(w, vw, vh);
      const scale = Math.min(thumbW / rect.w, h / rect.h) * (1 - i * 0.045);
      map.set(w.uid, {
        dx: cx + i * 7 - (rect.x + rect.w / 2),
        dy: cy - i * 5 - (rect.y + rect.h / 2),
        scale,
      });
    });
    y += h + SM_GAP;
  });
  return { map, groups };
}

/* Window uids that have already played their open animation. Windows
   unmount when their space is switched away from (only the current
   space renders), and remounting on return must not replay the
   scale/fade entrance — only genuinely new windows animate in. */
export const seenWinUids = new Set();

export const stop = (e) => e.stopPropagation();

/* ---------------- Overlays ---------------- */
/* Mission Control's Launchpad tile icon — drawn, not an app icon: a mini
   desktop with window rectangles, echoing Apple's own glyph. */
export function MissionControlIcon({ className = "" }) {
  return (
    <span className={`relative block overflow-hidden rounded-[16px] bg-gradient-to-b from-[#6ea8e4] via-[#a9c9ee] to-[#ead9ef] ring-1 ring-black/10 ${className}`} aria-hidden="true">
      <span className="absolute left-[8%] top-[11%] w-[52%] h-[45%] rounded-[3px] bg-white/95 shadow-sm" />
      <span className="absolute right-[8%] top-[24%] w-[43%] h-[38%] rounded-[3px] bg-white/75 shadow-sm" />
      <span className="absolute left-[24%] bottom-[10%] w-[48%] h-[36%] rounded-[3px] bg-white/90 shadow-sm" />
    </span>
  );
}

/* The Stage Manager glyph (Control Center tile): a window with the
   thumbnail strip down its left side, like the real icon. */
export function StageManagerIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2.5" y="4" width="19" height="16" rx="3" />
      <rect x="5" y="7" width="4.5" height="3.2" rx="0.8" fill="currentColor" stroke="none" />
      <rect x="5" y="11.4" width="4.5" height="3.2" rx="0.8" fill="currentColor" stroke="none" opacity="0.65" />
      <rect x="11" y="7" width="7.5" height="7.6" rx="1" fill="currentColor" stroke="none" opacity="0.9" />
    </svg>
  );
}

/* Control Center menu-bar glyph — Apple's real symbol: two stacked
   toggle pills. Top pill is an outline ring with a filled knob at the
   left (the knob is wider than the ring's channel, so it merges into
   the ring, as in the SF Symbol); bottom pill is solid with the knob
   knocked out at the right — a true transparent cutout via mask, so
   the menu bar shows through the hole. Drawn in currentColor. */
export function ControlCenterIcon() {
  return (
    <svg viewBox="0 0 36 28" className="block w-[18px] h-[14px]" aria-hidden="true" focusable="false">
      <mask id="ccg-knob-cut">
        <rect x="0" y="0" width="36" height="28" fill="white" />
        <circle cx="29" cy="22.5" r="4.6" fill="black" />
      </mask>
      <rect x="1.6" y="1.6" width="32.8" height="7.8" rx="3.9" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <circle cx="7" cy="5.5" r="4.6" fill="currentColor" />
      <rect x="0" y="17" width="36" height="11" rx="5.5" fill="currentColor" mask="url(#ccg-knob-cut)" />
    </svg>
  );
}
