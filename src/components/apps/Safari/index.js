"use client";
import { useEffect, useRef, useState } from "react";
import {
  Play, Plus, Search, ExternalLink, ChevronLeft, ChevronRight, ChevronDown, X, RotateCw, Share, Lock, Globe, PanelLeft, Copy,
} from "lucide-react";
import { ME, SOCIALS, PROJECTS } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { useT, useLang, tNow } from "@/lib/i18n";
import ProjectCover from "../ProjectCover";
import AppleLogo from "../../AppleLogo";
import { open, appById, AppIcon } from "../shared";

/* ================= Safari — Tahoe UI: floating capsule toolbar, tab strip,
   address suggestions dropdown, Start Page with Favourites tiles.
   State logic (tabs / history / safariPage resolution) is unchanged. ====== */
const PROJECT_SITES = Object.fromEntries(PROJECTS.flatMap((p) => [[p.host, p], [p.slug, p]]));
/* Start Page brand tiles that aren't in SOCIALS get a friendly in-demo page. */
const BRAND_SITES = {
  "apple.com": "Apple", "icloud.com": "iCloud", "google.com": "Google",
  "linkedin.com": "LinkedIn", "youtube.com": "YouTube",
};
function safariPage(url) {
  const u = (url || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const host = u.split("/")[0].replace(/^www\./, "");
  if (!u || host === "start") return { kind: "start", title: tNow("safari.startPage") };
  if (host === "localhost:3000" || host === "localhost") return { kind: "localhost", title: "localhost:3000" };
  if (host === "rizqi.dev" || host === "rizqi") return { kind: "home", title: "rizqi.dev — Rizqi" };
  const proj = PROJECT_SITES[host] || PROJECT_SITES[host.replace(".rizqi.dev", "")];
  if (proj) return { kind: "project", title: tNow("safari.caseStudy", { name: proj.name }), project: proj };
  const social = SOCIALS.find((s) => host.includes(s.name.toLowerCase()));
  if (social) return { kind: "social", title: social.name, social };
  if (BRAND_SITES[host]) return { kind: "brand", title: BRAND_SITES[host], name: BRAND_SITES[host], host };
  if (host.includes(".")) return { kind: "error", title: host };
  const byName = PROJECTS.find((p) => u.includes(p.slug) || p.name.toLowerCase().split(" ").some((w) => w.length > 3 && u.includes(w)));
  if (byName) return { kind: "project", title: tNow("safari.caseStudy", { name: byName.name }), project: byName };
  return { kind: "error", title: u };
}
/* Multicolour Google "G" (drawn, no external image). */
const GoogleG = ({ size = 42 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238.003-.002C36.971 39.205 44 34.05 44 24c0-1.341-.138-2.65-.389-3.917z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.03 12.03 0 0 1-4.087 5.571l.003.002 6.19 5.238-.003.002C36.971 39.205 44 34.05 44 24c0-1.341-.138-2.65-.389-3.917z" />
  </svg>
);
/* Small favicon chip for a resolved page (tab strip, dropdown, overview). */
const safariFavicon = (pg, px = 16) => pg.kind === "project"
  ? <span className={`rounded-[4px] bg-gradient-to-br ${pg.project.color} text-white grid place-items-center font-bold shrink-0`} style={{ width: px, height: px, fontSize: px * 0.62 }}>{pg.project.name[0]}</span>
  : pg.kind === "home"
    ? <span className="rounded-[4px] bg-gradient-to-br from-sky-500 to-blue-700 text-white grid place-items-center font-bold shrink-0" style={{ width: px, height: px, fontSize: px * 0.62 }}>R</span>
    : <Globe size={px - 2} className="opacity-60 shrink-0" />;

/* ---- localhost:3000 — the live result of VS Code's simple workspace ----
   While VS Code's dev server runs (store flag `devServer`), this renders
   the miniature desktop that macos-simple's Desktop.js describes. The
   NAME / ROLE / TAGLINE / ACCENT constants are regex-extracted from the
   SAVED contents of src/components/Desktop.js in the `vscode` slice, so
   editing them in VS Code and pressing ⌘S changes this page — that is
   the whole demo. No saved edit (or an unparseable one) falls back to
   the seed defaults below. */
const PREVIEW_DEFAULTS = { NAME: "Rizqi", ROLE: "Freelance Vibe Engineer", TAGLINE: "Just Do It.", ACCENT: "#0a84ff" };
function previewConsts(content) {
  const out = { ...PREVIEW_DEFAULTS };
  if (!content) return out;
  for (const key of ["NAME", "ROLE", "TAGLINE"]) {
    const m = content.match(new RegExp(`export\\s+const\\s+${key}\\s*=\\s*["']([^"']*)["']`));
    if (m && m[1].trim()) out[key] = m[1];
  }
  const acc = content.match(/export\s+const\s+ACCENT\s*=\s*["'](#[0-9a-fA-F]{3,8})["']/);
  if (acc) out.ACCENT = acc[1];
  return out;
}

function DevPreview() {
  const edits = useStore((s) => s.vscode.edits);
  const c = previewConsts(edits["src/components/Desktop.js"]);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id); }, []);
  const clock = `${now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}  ${now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
  const dockApps = ["finder", "safari", "mail", "photos", "music", "vscode"].map(appById).filter(Boolean);
  return (
    <div className="h-full flex flex-col" style={{ background: "linear-gradient(150deg,#4a7dd4,#8e5fc0 55%,#e2703a)" }}>
      {/* Menu bar — light glass, dark text, exactly like the simple CSS */}
      <div className="flex items-center gap-4 px-4 h-[30px] shrink-0 text-[13px] text-neutral-900 shadow-sm" style={{ background: "rgba(255,255,255,0.45)", backdropFilter: "blur(20px) saturate(1.6)" }}>
        <AppleLogo size={15} className="text-neutral-900" />
        <span className="font-bold truncate">{c.NAME}</span>
        <span className="hidden sm:inline">File</span>
        <span className="hidden sm:inline">Edit</span>
        <span className="hidden sm:inline">View</span>
        <span className="hidden md:inline">Window</span>
        <span className="ml-auto whitespace-nowrap">{clock}</span>
      </div>
      {/* Stage with the one window */}
      <div className="flex-1 min-h-0 grid place-items-center p-4">
        <div className="relative w-[min(420px,94%)] rounded-2xl shadow-2xl text-center text-neutral-900 px-6 pt-9 pb-7" style={{ background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px) saturate(1.6)" }}>
          <span className="absolute left-3.5 top-3.5 flex gap-2">
            <i className="w-3 h-3 rounded-full block" style={{ background: "#ff5f57" }} />
            <i className="w-3 h-3 rounded-full block" style={{ background: "#febc2e" }} />
            <i className="w-3 h-3 rounded-full block" style={{ background: "#28c840" }} />
          </span>
          <div className="text-[26px] leading-tight font-bold break-words">{c.NAME}</div>
          <div className="font-semibold mt-1 break-words" style={{ color: c.ACCENT }}>{c.ROLE}</div>
          <p className="opacity-70 mt-1.5 text-[13px]">“{c.TAGLINE}”</p>
          <button className="mt-4 px-4 py-1.5 rounded-full text-white text-[13px] font-medium shadow" style={{ background: c.ACCENT }}>Say hello</button>
        </div>
      </div>
      {/* Mini dock */}
      <div className="flex justify-center pb-3 shrink-0 px-3">
        <div className="flex items-end gap-1.5 rounded-[22px] px-2 py-1.5 shadow-xl ring-1 ring-white/30 max-w-full overflow-hidden" style={{ background: "rgba(255,255,255,0.28)", backdropFilter: "blur(20px) saturate(1.6)" }}>
          {dockApps.map((a) => <AppIcon key={a.id} app={a} className="w-9 h-9 sm:w-11 sm:h-11 shrink" />)}
        </div>
      </div>
    </div>
  );
}

/* ---- Session behaviour (Rizqi, 2026-12-07): the FIRST time Safari is
   opened in a browser session it must land on a fresh new tab — the
   Start Page — like real Safari's "new windows open with: Start Page".
   Tabs used to be plain component state initialised to rizqi.dev, so
   every open started on that page instead. Now the tab state lives in
   sessionStorage: first open of a session gets one clean Start Page
   tab; closing and reopening Safari WITHIN the same session restores
   the tabs exactly as they were left; a new browser session (or a
   fresh profile) starts over with the Start Page tab. Nothing here is
   persisted to localStorage, so nothing leaks across sessions. ---- */
const SAFARI_BOOTED_KEY = "safari-booted";
const SAFARI_SESSION_KEY = "safari-session";
const startTabState = () => ({ tabs: [{ id: 1, hist: ["start"], hi: 0 }], active: 1 });
function initialSafariState() {
  if (typeof window === "undefined") return startTabState();
  try {
    if (window.sessionStorage.getItem(SAFARI_BOOTED_KEY)) {
      const raw = window.sessionStorage.getItem(SAFARI_SESSION_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        const sane = s && Array.isArray(s.tabs) && s.tabs.length > 0
          && s.tabs.every((t) => t && typeof t.id !== "undefined" && Array.isArray(t.hist) && t.hist.length > 0);
        if (sane) {
          const tabs = s.tabs.map((t) => ({
            id: t.id,
            hist: t.hist.map(String),
            hi: Math.min(t.hist.length - 1, Math.max(0, t.hi | 0)),
          }));
          return { tabs, active: tabs.some((t) => t.id === s.active) ? s.active : tabs[0].id };
        }
      }
      return startTabState();
    }
    window.sessionStorage.setItem(SAFARI_BOOTED_KEY, "1");
  } catch { /* sessionStorage unavailable — fall through to a fresh Start Page tab */ }
  return startTabState();
}

export function Safari() {
  const tr = useT();
  const lang = useLang();
  const devRunning = useStore((s) => s.devServer.running);
  const safariRequest = useStore((s) => s.safariRequest);
  const [boot] = useState(initialSafariState);
  const [tabs, setTabs] = useState(boot.tabs);
  const [active, setActive] = useState(boot.active);
  const [addr, setAddr] = useState("");
  const [editing, setEditing] = useState(false);
  const [overview, setOverview] = useState(false);
  const tab = tabs.find((t) => t.id === active) || tabs[0];
  const url = tab.hist[tab.hi];
  const page = safariPage(url);
  /* Keep the session copy in sync so a same-session reopen restores it. */
  useEffect(() => {
    try { window.sessionStorage.setItem(SAFARI_SESSION_KEY, JSON.stringify({ tabs, active })); } catch { /* ignore */ }
  }, [tabs, active]);
  /* A Start Page tab shows an empty address field (placeholder only),
     like a real new tab — not the literal text "start". */
  useEffect(() => { setAddr(url === "start" ? "" : url); }, [url, active]);
  const nav = (to, t = tab) => {
    const nt = { ...t, hist: [...t.hist.slice(0, t.hi + 1), to], hi: t.hi + 1 };
    setTabs((ts) => ts.map((x) => (x.id === t.id ? nt : x)));
  };
  const go = (delta) => setTabs((ts) => ts.map((x) => (x.id === tab.id ? { ...x, hi: Math.min(x.hist.length - 1, Math.max(0, x.hi + delta)) } : x)));
  const newTab = () => { const id = Date.now(); setTabs((ts) => [...ts, { id, hist: ["start"], hi: 0 }]); setActive(id); };
  const closeTab = (id) => {
    setTabs((ts) => { const nt = ts.filter((t) => t.id !== id); if (active === id && nt.length) setActive(nt[nt.length - 1].id); return nt.length ? nt : [{ id: Date.now(), hist: ["start"], hi: 0 }]; });
  };
  /* Consume one-shot navigation requests (VS Code's dev server becoming
     ready asks for localhost:3000): navigate the active tab once per
     nonce, then clear the field so a remount doesn't re-fire it. A
     request left pending while Safari was closed is honoured on mount —
     that is exactly the dev-server flow (VS Code opens Safari, Safari
     mounts, request lands). */
  const consumedNonce = useRef(null);
  useEffect(() => {
    if (!safariRequest || consumedNonce.current === safariRequest.nonce) return;
    consumedNonce.current = safariRequest.nonce;
    nav(safariRequest.url);
    useStore.getState().set({ safariRequest: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safariRequest]);
  /* ---- Address dropdown data, derived from the typed text ---- */
  const q = addr.trim();
  const qLow = q.toLowerCase();
  const projMatch = PROJECTS.find((p) => qLow && p.name.toLowerCase().replace(/\s+/g, "").startsWith(qLow.replace(/\s+/g, "")));
  const topHost = projMatch
    ? projMatch.host
    : qLow.includes(".") ? qLow.replace(/^https?:\/\//, "").split("/")[0] : qLow.replace(/\s+/g, "");
  const tabMatches = tabs.filter((t) => {
    const p = safariPage(t.hist[t.hi]);
    return !qLow || p.title.toLowerCase().includes(qLow) || t.hist[t.hi].toLowerCase().includes(qLow);
  }).slice(0, 3);
  const suggestions = q ? [q, tr("safari.suggToday", { q }), tr("safari.suggNews", { q }), tr("safari.suggTerbaru", { q }), tr("safari.suggBest", { q }), `${q} 2026`] : [];
  const pickSuggestion = (to) => { nav(to); setEditing(false); };
  /* ---- Start Page favourites ---- */
  const FAV_TILES = [
    { label: "Apple", host: "apple.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <AppleLogo size={40} className="text-neutral-800" /> },
    { label: "iCloud", host: "icloud.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <AppleLogo size={40} className="text-neutral-400" /> },
    { label: "Google", host: "google.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <GoogleG size={40} /> },
    { label: "Facebook", host: "facebook.com", cls: "bg-[#1877F2]", glyph: <span className="text-white font-bold leading-none text-[52px] translate-y-[10px]">f</span> },
    { label: "LinkedIn", host: "linkedin.com", cls: "bg-[#0A66C2]", glyph: <span className="text-white font-bold leading-none tracking-tighter text-[36px]">in</span> },
    { label: "YouTube", host: "youtube.com", cls: "bg-white ring-1 ring-black/[0.06]", glyph: <span className="w-[52px] h-[36px] rounded-[10px] bg-[#FF0000] grid place-items-center"><Play size={17} className="text-white fill-white ml-0.5" /></span> },
    ...PROJECTS.map((p) => ({
      label: p.name, host: p.host,
      cls: `bg-gradient-to-br ${p.color}`, glyph: <span className="text-white font-bold text-[34px] leading-none">{p.name[0]}</span>,
    })),
    { label: "rizqi.dev", host: "rizqi.dev", cls: "bg-gradient-to-br from-sky-500 to-blue-700", glyph: <span className="text-white font-bold text-[34px] leading-none">R</span> },
  ];
  const capsule = "flex items-center gap-0.5 rounded-full bg-black/[0.06] dark:bg-white/10 p-1 shrink-0";
  const capBtn = "p-1.5 rounded-full hover:bg-black/[0.06] dark:hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent";
  return (
    <div className="relative flex flex-col h-full text-sm">
      {/* ===== Toolbar: floating capsules (Tahoe) ===== */}
      <div className="relative z-40 flex items-center gap-2 px-3 pt-2.5 pb-1.5">
        <div className={capsule}>
          <button title={tr("safari.showSidebar")} className={capBtn}><PanelLeft size={15} /></button>
          <button title={tr("safari.sidebarOptions")} className="p-1 rounded-full hover:bg-black/[0.06] dark:hover:bg-white/10"><ChevronDown size={13} /></button>
        </div>
        <div className={capsule}>
          <button title={tr("safari.back")} disabled={tab.hi === 0} onClick={() => go(-1)} className={capBtn}><ChevronLeft size={16} /></button>
          <button title={tr("safari.forward")} disabled={tab.hi >= tab.hist.length - 1} onClick={() => go(1)} className={capBtn}><ChevronRight size={16} /></button>
        </div>
        {/* Address field */}
        <div className="flex-1 max-w-xl mx-auto w-full">
          <div className={`flex items-center gap-2 rounded-full pl-3.5 pr-2 py-[7px] transition-shadow ${editing ? "bg-white dark:bg-neutral-800 ring-2 ring-blue-500/60 shadow-lg" : "bg-black/[0.06] dark:bg-white/10 ring-1 ring-transparent"}`}>
            {editing ? <Search size={13} className="opacity-50 shrink-0" /> : page.kind === "project" || page.kind === "home" ? safariFavicon(page, 15) : <Lock size={11} className="opacity-50 shrink-0" />}
            <input value={addr} onChange={(e) => setAddr(e.target.value)}
              onFocus={(e) => { setEditing(true); e.target.select(); }}
              onBlur={() => setTimeout(() => setEditing(false), 120)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { nav(addr.trim() || "start"); setEditing(false); e.currentTarget.blur(); }
                if (e.key === "Escape") { setAddr(url); setEditing(false); e.currentTarget.blur(); }
              }}
              className="bg-transparent outline-none w-full text-center text-[13px]" placeholder={tr("safari.searchPlaceholder")} />
            {editing
              ? <button onMouseDown={(e) => { e.preventDefault(); setAddr(""); }} title={tr("safari.clear")} className="p-1 rounded-full bg-black/10 dark:bg-white/15 shrink-0"><X size={11} /></button>
              : <button onClick={() => nav(url)} title={tr("safari.reload")} className="p-1 shrink-0"><RotateCw size={12} className="opacity-60" /></button>}
          </div>
        </div>
        <div className={capsule}>
          <button title={tr("safari.share")} className={capBtn}><Share size={15} /></button>
          <button title={tr("safari.newTab")} onClick={() => { newTab(); setOverview(false); }} className={capBtn}><Plus size={15} /></button>
          <button title={tr("safari.showTabOverview")} onClick={() => setOverview((v) => !v)} className={`${capBtn} ${overview ? "bg-black/10 dark:bg-white/15" : ""}`}><Copy size={14} /></button>
        </div>
        {/* ===== Address suggestions dropdown ===== */}
        {editing && (
          <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 w-[min(580px,94%)] z-50 rounded-[20px] bg-white/85 dark:bg-neutral-800/90 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-2 text-left">
            {topHost && (
              <button onMouseDown={(e) => { e.preventDefault(); pickSuggestion(topHost); }}
                className="w-full flex items-center gap-3 rounded-2xl bg-[#0a84ff] text-white px-3.5 py-2.5">
                <Globe size={17} className="shrink-0 opacity-90" />
                <span className="min-w-0">
                  <span className="block font-semibold text-[15px] leading-tight truncate">{topHost}</span>
                  <span className="block text-xs text-white/75 truncate">{topHost}</span>
                </span>
              </button>
            )}
            {tabMatches.length > 0 && (
              <>
                <div className="px-3 pt-3 pb-0.5 text-[13px] font-semibold opacity-45">{tr("safari.switchToTab")}</div>
                {tabMatches.map((t) => {
                  const p = safariPage(t.hist[t.hi]);
                  return (
                    <button key={t.id} onMouseDown={(e) => { e.preventDefault(); setActive(t.id); setEditing(false); }}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-black/[0.05] dark:hover:bg-white/10">
                      {safariFavicon(p, 16)}
                      <span className="min-w-0">
                        <span className="block text-[13.5px] leading-tight truncate">{p.title}</span>
                        <span className="block text-xs opacity-50 truncate">{t.hist[t.hi]} • {tr("safari.openedTab")}</span>
                      </span>
                    </button>
                  );
                })}
              </>
            )}
            {suggestions.length > 0 && (
              <>
                <div className="px-3 pt-3 pb-0.5 text-[13px] font-semibold opacity-45">{tr("safari.googleSuggestions")}</div>
                {suggestions.map((sugg) => (
                  <button key={sugg} onMouseDown={(e) => { e.preventDefault(); pickSuggestion(sugg); }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-[7px] hover:bg-black/[0.05] dark:hover:bg-white/10">
                    <Search size={14} className="opacity-50 shrink-0" />
                    <span className="text-[13.5px] truncate">{sugg}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>
      {/* ===== Tab strip ===== */}
      <div className="relative z-30 flex items-center gap-1.5 px-3 pb-2 overflow-x-auto">
        {tabs.map((t) => {
          const p = safariPage(t.hist[t.hi]);
          return (
            <button key={t.id} onClick={() => setActive(t.id)}
              className={`group flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full text-xs max-w-56 shrink-0 ${t.id === active ? "bg-white dark:bg-white/15 shadow ring-1 ring-black/[0.05] dark:ring-white/10 font-medium" : "bg-black/[0.04] dark:bg-white/[0.06] opacity-70 hover:opacity-100"}`}>
              {safariFavicon(p, 14)}
              <span className="truncate">{p.title}</span>
              <span onClick={(e) => { e.stopPropagation(); closeTab(t.id); }} className="opacity-0 group-hover:opacity-70 hover:!opacity-100 shrink-0 rounded-full hover:bg-black/10 dark:hover:bg-white/15 p-0.5"><X size={10} /></span>
            </button>
          );
        })}
        <button onClick={newTab} title={tr("safari.newTab")} className="p-1.5 rounded-full opacity-60 hover:opacity-100 hover:bg-black/[0.05] dark:hover:bg-white/10 shrink-0"><Plus size={13} /></button>
      </div>
      {/* ===== Page ===== */}
      <div className="flex-1 overflow-auto relative">
        {overview ? (
          <div className="p-6">
            <div className="grid grid-cols-2 gap-5 max-w-2xl mx-auto">
              {tabs.map((t) => {
                const p = safariPage(t.hist[t.hi]);
                return (
                  <div key={t.id} className={`rounded-2xl overflow-hidden ring-1 bg-white/60 dark:bg-white/5 ${t.id === active ? "ring-blue-500/50" : "ring-black/10 dark:ring-white/10"}`}>
                    <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium">
                      {safariFavicon(p, 14)}<span className="truncate flex-1">{p.title}</span>
                      <button onClick={() => closeTab(t.id)} className="opacity-50 hover:opacity-100 shrink-0"><X size={12} /></button>
                    </div>
                    <button onClick={() => { setActive(t.id); setOverview(false); }} className="block w-full h-32 text-left">
                      {p.kind === "project" && <span className={`w-full h-full bg-gradient-to-br ${p.project.color} grid place-items-center text-white font-bold text-lg`}>{p.project.name}</span>}
                      {p.kind === "home" && <span className="w-full h-full bg-gradient-to-br from-sky-400 to-blue-600 grid place-items-center text-white font-bold text-lg">rizqi.dev</span>}
                      {p.kind === "start" && <span className="w-full h-full bg-black/[0.04] dark:bg-white/[0.06] grid place-items-center opacity-60 text-sm">{tr("safari.startPage")}</span>}
                      {p.kind === "localhost" && <span className="w-full h-full grid place-items-center text-white font-bold text-lg" style={{ background: "linear-gradient(150deg,#4a7dd4,#8e5fc0 55%,#e2703a)" }}>localhost:3000</span>}
                      {(p.kind === "social" || p.kind === "brand") && <span className="w-full h-full bg-black/[0.04] dark:bg-white/[0.06] grid place-items-center opacity-70 font-semibold">{p.title}</span>}
                      {p.kind === "error" && <span className="w-full h-full bg-black/[0.04] dark:bg-white/[0.06] grid place-items-center"><Globe size={30} className="opacity-30" /></span>}
                    </button>
                  </div>
                );
              })}
              <button onClick={() => { newTab(); setOverview(false); }}
                className="rounded-2xl ring-1 ring-dashed ring-black/20 dark:ring-white/20 min-h-[176px] grid place-items-center opacity-60 hover:opacity-100">
                <span className="flex flex-col items-center gap-1 text-xs font-medium"><Plus size={18} />{tr("safari.newTab")}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {page.kind === "start" && (
              <div className="p-6 max-w-3xl mx-auto">
                <h3 className="font-bold text-[22px] mb-4">{tr("safari.favourites")}</h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-x-4 gap-y-6">
                  {FAV_TILES.map((t) => (
                    <button key={t.label} onClick={() => nav(t.host)} className="flex flex-col items-center gap-1.5 group">
                      <span className={`w-full aspect-square max-w-[104px] rounded-[24px] shadow-sm grid place-items-center overflow-hidden group-hover:shadow-md transition-shadow ${t.cls}`}>{t.glyph}</span>
                      <span className="text-[11.5px] opacity-80 text-center leading-tight truncate w-full">{t.label}</span>
                    </button>
                  ))}
                </div>
                <h3 className="font-bold text-[22px] mt-10 mb-4">{tr("safari.suggestions")}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => nav("rizqi.dev")} className="text-left rounded-2xl overflow-hidden ring-1 ring-black/[0.06] dark:ring-white/10 hover:shadow-lg transition-shadow bg-white/60 dark:bg-white/5">
                    <span className="block h-28 bg-gradient-to-br from-sky-400 via-sky-500 to-blue-600 relative overflow-hidden">
                      <span className="absolute -left-3 bottom-[-18px] w-24 h-24 rounded-full bg-white/25" />
                      <span className="absolute left-10 bottom-[-26px] w-32 h-32 rounded-full bg-white/30" />
                      <span className="absolute right-4 bottom-[-14px] w-20 h-20 rounded-full bg-white/20" />
                    </span>
                    <span className="block p-3.5">
                      <span className="block font-semibold text-[13.5px]">rizqi.dev</span>
                      <span className="block text-xs opacity-60 mt-0.5">Rizqi — Freelance Vibe Engineer. “Just Do It.”</span>
                    </span>
                  </button>
                  <div className="rounded-2xl overflow-hidden ring-1 ring-black/[0.06] dark:ring-white/10 bg-white/60 dark:bg-white/5">
                    <span className="block h-28 bg-gradient-to-br from-neutral-600 to-neutral-800 relative overflow-hidden">
                      <span className="absolute inset-0 grid place-items-center"><Lock size={40} className="text-white/70" /></span>
                    </span>
                    <span className="block p-3.5">
                      <span className="block font-semibold text-[13.5px]">{tr("safari.privacyReport")}</span>
                      <span className="block text-xs opacity-60 mt-0.5">{tr("safari.privacyText")}</span>
                    </span>
                  </div>
                </div>
                <p className="text-xs opacity-50 mt-6">{tr("safari.tryTyping1")}<button className="underline" onClick={() => nav("windows-reyzzprjkt.vercel.app")}>windows</button>{tr("safari.tryTyping2")}</p>
              </div>
            )}
            {page.kind === "home" && (
              <div className="p-6">
                <div className="text-center py-4"><div className="text-3xl font-bold">{ME.name}</div>
                  <div className="text-blue-500 font-medium">{ME.title}</div><p className="opacity-70 mt-1">“{ME.tagline}”</p></div>
                <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                  {PROJECTS.map((p) => (<button key={p.id} onClick={() => nav(p.host)} className="text-left rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 hover:shadow-lg transition-shadow">
                    <ProjectCover project={p} className="block h-24 w-full" /><div className="p-4"><div className="font-semibold">{p.name}</div>
                    <div className="text-xs opacity-60 mb-1">{lang === "id" ? p.typeId : p.type} · {p.year}</div><p className="opacity-80">{lang === "id" ? p.descId : p.desc}</p>
                    <div className="flex gap-1 mt-2 flex-wrap">{p.tech.map((t) => <span key={t} className="text-[11px] px-2 py-0.5 bg-black/5 dark:bg-white/10 rounded-full">{t}</span>)}</div></div></button>))}
                </div>
                <div className="flex justify-center gap-2 mt-8 flex-wrap">
                  {SOCIALS.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/5 dark:bg-white/10 text-sm font-medium hover:bg-black/10 dark:hover:bg-white/15"><ExternalLink size={14} /> {s.name}</a>)}
                </div>
                <p className="text-center text-xs opacity-50 mt-6">{tr("safari.realProjects")}</p>
              </div>
            )}
            {page.kind === "project" && (
              <div className="max-w-2xl mx-auto p-6">
                <ProjectCover project={page.project} className="block h-44 w-full rounded-2xl shadow" />
                <h2 className="text-2xl font-bold mt-5">{page.project.name}</h2>
                <p className="opacity-60">{lang === "id" ? page.project.typeId : page.project.type} · {page.project.year}</p>
                <p className="mt-3 leading-relaxed">{lang === "id" ? page.project.descId : page.project.desc}</p>
                <div className="flex gap-2 mt-4 flex-wrap">
                  <a href={page.project.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-500 text-white text-sm font-medium hover:bg-blue-600"><ExternalLink size={14} /> {tr("safari.visitLive")}</a>
                  <a href={page.project.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/5 dark:bg-white/10 text-sm font-medium hover:bg-black/10 dark:hover:bg-white/15"><ExternalLink size={14} /> {tr("safari.viewGithub")}</a>
                </div>
                <h3 className="font-semibold mt-5 mb-2">{tr("safari.builtWith")}</h3>
                <div className="flex gap-1.5 flex-wrap">{page.project.tech.map((t) => <span key={t} className="px-2.5 py-1 bg-blue-500/15 text-blue-600 dark:text-blue-300 rounded-full text-xs">{t}</span>)}</div>
                <h3 className="font-semibold mt-5 mb-2">{tr("safari.caseStudyHeading")}</h3>
                <p className="opacity-80 leading-relaxed">{tr("safari.caseStudyBody", { name: page.project.name })}</p>
                <button onClick={() => nav("rizqi.dev")} className="mt-6 text-blue-500 text-sm">{tr("safari.backToSite")}</button>
              </div>
            )}
            {page.kind === "social" && (
              <div className="h-full grid place-items-center p-8 text-center">
                <div><ExternalLink size={36} className="mx-auto opacity-40 mb-3" />
                  <div className="font-semibold">{page.social.name}</div>
                  <p className="opacity-60 mt-1">{tr("safari.socialText1")}<a className="text-blue-500 underline" href={page.social.url} target="_blank" rel="noreferrer">{page.social.name}</a>.</p></div>
              </div>
            )}
            {page.kind === "brand" && (
              <div className="h-full grid place-items-center p-8 text-center">
                <div><Globe size={36} className="mx-auto opacity-40 mb-3" />
                  <div className="font-semibold">{page.name}</div>
                  <p className="opacity-60 mt-1 max-w-sm">{tr("safari.brandText1", { host: page.host })}<button className="underline" onClick={() => nav("rizqi.dev")}>rizqi.dev</button>{tr("safari.brandText2")}</p></div>
              </div>
            )}
            {page.kind === "error" && (
              <div className="h-full grid place-items-center p-8 text-center">
                <div><Globe size={40} className="mx-auto opacity-30 mb-3" />
                  <div className="font-semibold">{tr("safari.cantOpen")}</div>
                  <p className="opacity-60 mt-1 max-w-sm">{tr("safari.errorText1", { title: page.title })}<button className="underline" onClick={() => nav("rizqi.dev")}>rizqi.dev</button>.</p></div>
              </div>
            )}
            {page.kind === "localhost" && (devRunning ? (
              <DevPreview />
            ) : (
              <div className="h-full grid place-items-center p-8 text-center">
                <div>
                  <div className="font-semibold text-[15px]">{tr("safari.cantConnect")}</div>
                  <p className="opacity-60 mt-1.5 max-w-sm text-[13px] leading-relaxed">{tr("safari.cantConnectText")}</p>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
      {page.kind === "start" && !overview && (
        <button className="absolute bottom-3 right-3 z-20 rounded-full bg-black/45 hover:bg-black/55 text-white text-xs font-medium px-3.5 py-1.5 backdrop-blur">{tr("safari.edit")}</button>
      )}
    </div>
  );
}
