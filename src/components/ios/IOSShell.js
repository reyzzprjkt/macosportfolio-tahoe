"use client";
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import clsx from "clsx";
import {
  Wifi, Search, Flashlight, Camera, X,
} from "lucide-react";
import AppleLogo from "../AppleLogo";
import { useStore } from "@/store/useStore";
import { appById, AppContent } from "../apps";
import { APPS } from "../apps/shared";
import { useNgoroWeather, wmoInfo } from "@/lib/weather";
import { useT } from "@/lib/i18n";
import { ensurePlayer } from "@/lib/player";

/* ---------------- iOS 26 mobile mode (stage 1) ----------------
   Rendered instead of the macOS Desktop when RootShell detects a phone
   viewport (see src/lib/usePhone.js). Self-contained: it keeps its own
   lock/home/open-app state and only borrows the shared store for the
   persisted demo data (calendar events, appearance, language) and the
   shared weather hook, so the two shells never fight over windows or
   power state. The macOS desktop is untouched by everything here. */

/* iOS 26 wallpaper: a Liquid-Glass aurora over deep blue, echoing Rizqi's
   reference screenshot. (The Monterey files remain the macOS desktop
   wallpaper — this gradient only ever appears inside the phone shell.) */
const IOS_WALLPAPER = {
  background:
    "radial-gradient(130% 80% at 85% -10%, rgba(186,230,253,.95) 0%, rgba(186,230,253,0) 55%)," +
    "radial-gradient(110% 70% at -15% 28%, rgba(45,212,191,.55) 0%, rgba(45,212,191,0) 55%)," +
    "radial-gradient(130% 90% at 115% 82%, rgba(192,132,252,.50) 0%, rgba(192,132,252,0) 60%)," +
    "radial-gradient(90% 60% at 50% 118%, rgba(56,189,248,.55) 0%, rgba(56,189,248,0) 60%)," +
    "linear-gradient(168deg, #7dd3fc 0%, #38bdf8 26%, #2f7fe0 58%, #1d4fa1 82%, #172f6b 100%)",
};

/* Dock: Safari / Messages / Music / Mail (the reference's Phone slot maps
   to Mail — this portfolio has no Phone app, and none is invented). */
const DOCK_IDS = ["safari", "messages", "music", "mail"];
/* Home-screen grid: every launchable app except the Dock four and the
   non-launchable entries (About panel, Trash) — four tidy rows, with
   WhatsApp (the newest app) starting a fifth. Anything not pinned here
   is still reachable through Search, which lists every launchable app. */
const GRID_IDS = [
  "finder", "calendar", "photos", "clock",
  "notes", "reminders", "weather", "maps",
  "tv", "appstore", "contacts", "tips",
  "calculator", "terminal", "resume", "settings",
  "whatsapp", "telegram", "vscode",
];
const LAUNCHABLE = APPS.filter((a) => a.id !== "aboutapp" && a.id !== "trash");

/* ---------------- Status bar ---------------- */
const SignalBars = () => (
  <span className="flex items-end gap-[1.5px]" aria-hidden>
    {[4, 6, 8, 10].map((h) => (
      <span key={h} className="w-[3px] rounded-[1px] bg-current" style={{ height: h }} />
    ))}
  </span>
);

function BatteryGlyph({ level }) {
  const pct = level === null || level === undefined ? 100 : level;
  return (
    <span className="flex items-center gap-[2px]" aria-hidden>
      <span className="relative block h-[12px] w-[25px] rounded-[4px] border border-current">
        <span
          className="absolute bottom-[2px] left-[2px] top-[2px] rounded-[1.5px] bg-current"
          style={{ width: `${Math.max(3, (pct / 100) * 17)}px` }}
        />
      </span>
      <span className="block h-[4px] w-[2px] rounded-r bg-current opacity-50" />
    </span>
  );
}

function StatusBar({ clock, battery, tone = "light" }) {
  return (
    <div
      className={clsx(
        "relative z-30 flex items-center justify-between px-8 pb-1 pt-4",
        tone === "app" ? "text-neutral-900 dark:text-white" : "text-white"
      )}
    >
      <span className="w-16 text-[15px] font-semibold leading-none tracking-tight">
        {clock.format("h:mm")}
      </span>
      <span className="flex items-center gap-1.5">
        <SignalBars />
        <Wifi size={15} strokeWidth={2.6} />
        <BatteryGlyph level={battery} />
      </span>
    </div>
  );
}

function HomeIndicator({ onTap, className = "" }) {
  return (
    <button
      aria-label="Home"
      onClick={onTap}
      className={clsx("relative z-30 flex w-full items-end justify-center pb-2 pt-1", className)}
    >
      <span className="block h-[5px] w-[134px] rounded-full bg-white shadow-[0_0_6px_rgba(0,0,0,0.25)]" />
    </button>
  );
}

/* ---------------- App icon ---------------- */
function IOSIcon({ id, onOpen, label = true, size = 60 }) {
  const app = appById(id);
  if (!app) return null;
  return (
    <button
      onClick={() => onOpen(id)}
      className="flex flex-col items-center gap-[5px] transition-transform duration-150 active:scale-90"
    >
      <span
        className="block overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.28)] ring-1 ring-white/30"
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={app.icon} alt={app.title} draggable={false} className="h-full w-full object-cover" />
      </span>
      {label && (
        <span className="max-w-[74px] truncate text-[11px] font-medium leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">
          {app.title}
        </span>
      )}
    </button>
  );
}

/* ---------------- Lock screen ---------------- */
function LockScreen({ clock, battery, leaving, onUnlock }) {
  const startY = useRef(null);
  return (
    <div
      className={clsx(
        "absolute inset-0 z-20 flex flex-col transition-all duration-500 ease-out",
        leaving && "-translate-y-[5%] scale-[1.03] opacity-0"
      )}
      style={{ touchAction: "none" }}
      onPointerDown={(e) => { startY.current = e.clientY; }}
      onPointerMove={(e) => {
        if (startY.current !== null && startY.current - e.clientY > 64) {
          startY.current = null;
          onUnlock();
        }
      }}
      onPointerUp={() => { startY.current = null; }}
      onPointerCancel={() => { startY.current = null; }}
    >
      <StatusBar clock={clock} battery={battery} />
      <div className="mt-12 flex flex-col items-center text-white">
        <div className="text-[19px] font-medium [text-shadow:0_1px_10px_rgba(0,0,0,0.3)]">
          {clock.format("dddd, MMMM D")}
        </div>
        <div className="text-[88px] font-bold leading-[0.95] tracking-tight [text-shadow:0_2px_18px_rgba(0,0,0,0.22)]">
          {clock.format("h:mm")}
        </div>
      </div>
      <div className="mb-1 mt-auto flex items-end justify-between px-11">
        <button
          aria-label="Flashlight"
          onPointerDown={(e) => e.stopPropagation()}
          className="grid h-12 w-12 place-items-center rounded-full bg-black/25 text-white backdrop-blur-md transition-colors active:bg-black/50"
        >
          <Flashlight size={22} />
        </button>
        <button
          aria-label="Camera"
          onPointerDown={(e) => e.stopPropagation()}
          className="grid h-12 w-12 place-items-center rounded-full bg-black/25 text-white backdrop-blur-md transition-colors active:bg-black/50"
        >
          <Camera size={22} />
        </button>
      </div>
      {/* Tap the bar (or swipe up anywhere) to unlock — the tap is also the
          desktop-testing fallback for the swipe gesture. */}
      <HomeIndicator onTap={onUnlock} />
    </div>
  );
}

/* ---------------- Home screen ---------------- */
function HomeScreen({ clock, battery, onOpen, onSearch }) {
  const wx = useNgoroWeather();
  const t = useT();
  const calendarEvents = useStore((s) => s.calendarEvents);
  const wxInfo = wmoInfo(wx.code);
  const WxIcon = wxInfo.Icon;
  const todayEvents = calendarEvents[dayjs().format("YYYY-MM-DD")] || [];
  return (
    <div className="absolute inset-0 z-10 flex flex-col" style={{ animation: "ios-fade-in .45s ease both" }}>
      <StatusBar clock={clock} battery={battery} />

      {/* Widget row: live Ngoro weather + today's calendar */}
      <div className="mt-2 grid grid-cols-2 gap-4 px-5">
        <button
          onClick={() => onOpen("weather")}
          className="flex h-[148px] flex-col rounded-[26px] bg-gradient-to-b from-sky-400/85 to-blue-600/85 p-4 text-left text-white shadow-lg ring-1 ring-white/25 backdrop-blur-md transition-transform active:scale-[.97]"
        >
          <span className="text-[15px] font-semibold leading-tight">Ngoro</span>
          <span className="text-[42px] font-extralight leading-none">{wx.temp}°</span>
          <span className="mt-auto flex items-center gap-1 text-[12px] font-medium">
            <WxIcon size={14} />
            {t(wxInfo.labelKey)}
          </span>
          <span className="text-[12px] font-medium opacity-90">H:{wx.hi}°&nbsp;&nbsp;L:{wx.lo}°</span>
        </button>
        <button
          onClick={() => onOpen("calendar")}
          className="flex h-[148px] flex-col rounded-[26px] bg-white/85 p-4 text-left text-neutral-900 shadow-lg ring-1 ring-white/40 backdrop-blur-md transition-transform active:scale-[.97]"
        >
          <span className="text-[12px] font-semibold uppercase tracking-wide text-red-500">
            {clock.format("dddd")}
          </span>
          <span className="text-[42px] font-extralight leading-none">{clock.format("D")}</span>
          <span className="mt-auto block space-y-0.5">
            {todayEvents.length ? (
              todayEvents.slice(0, 2).map((e, i) => (
                <span key={i} className="block truncate text-[12px] font-medium text-neutral-700">
                  {e.time} {e.title}
                </span>
              ))
            ) : (
              <span className="block text-[13px] text-neutral-500">No Events Today</span>
            )}
          </span>
        </button>
      </div>

      {/* App grid */}
      <div className="mt-5 grid grid-cols-4 gap-x-4 gap-y-[18px] px-6">
        {GRID_IDS.map((id) => (
          <IOSIcon key={id} id={id} onOpen={onOpen} />
        ))}
      </div>

      {/* Page dots + Search pill */}
      <div className="mt-auto flex items-center justify-center gap-3 pb-2 pt-3">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-[7px] w-[7px] rounded-full bg-white" />
          <span className="h-[7px] w-[7px] rounded-full bg-white/45" />
        </span>
        <button
          onClick={onSearch}
          className="flex items-center gap-1 rounded-full bg-white/25 px-3 py-[5px] text-[12px] font-medium text-white backdrop-blur-md transition-colors active:bg-white/40"
        >
          <Search size={12} strokeWidth={2.6} />
          Search
        </button>
      </div>

      {/* Dock */}
      <div className="mx-4 mb-3 flex items-center justify-between rounded-[30px] bg-white/20 px-4 py-3 shadow-lg ring-1 ring-white/25 backdrop-blur-2xl">
        {DOCK_IDS.map((id) => (
          <IOSIcon key={id} id={id} label={false} size={58} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}

/* ---------------- Fullscreen app ---------------- */
function AppView({ id, clock, battery, dark, onClose }) {
  const startY = useRef(null);
  return (
    <div
      className={clsx(
        "absolute inset-0 z-40 flex flex-col bg-white text-neutral-900 dark:bg-[#1c1c1e] dark:text-white",
        dark && "dark"
      )}
      style={{ animation: "ios-zoom-in .3s cubic-bezier(.2,.8,.25,1) both" }}
    >
      <div className="relative z-10 shrink-0 bg-white/75 backdrop-blur-xl dark:bg-black/40">
        <StatusBar clock={clock} battery={battery} tone="app" />
      </div>
      {/* The macOS window content, given the full phone viewport and its
          own scroll area — the apps themselves are not rewritten. */}
      <div className="relative min-h-0 flex-1 overflow-auto overscroll-contain">
        <AppContent appId={id} />
      </div>
      {/* Home bar: tap it, or swipe up from it, to return home. */}
      <div
        className="relative z-10 flex shrink-0 cursor-pointer items-end justify-center pb-2 pt-1.5"
        style={{ touchAction: "none" }}
        onPointerDown={(e) => { startY.current = e.clientY; }}
        onPointerMove={(e) => {
          if (startY.current !== null && startY.current - e.clientY > 28) {
            startY.current = null;
            onClose();
          }
        }}
        onPointerUp={() => { startY.current = null; }}
        onPointerCancel={() => { startY.current = null; }}
        onClick={onClose}
      >
        <span className="block h-[5px] w-[134px] rounded-full bg-neutral-900/75 dark:bg-white/85" />
      </div>
    </div>
  );
}

/* ---------------- Search (App Library style) ---------------- */
function SearchOverlay({ onOpen, onClose }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const results = LAUNCHABLE.filter((a) => a.title.toLowerCase().includes(needle));
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col bg-neutral-900/45 px-6 pb-2 pt-14 backdrop-blur-2xl"
      style={{ animation: "ios-fade-in .25s ease both" }}
    >
      <div className="flex items-center gap-3">
        <label className="flex flex-1 items-center gap-2 rounded-xl bg-white/20 px-3 py-2 text-white">
          <Search size={16} className="shrink-0 opacity-70" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search apps"
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-white/60"
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="Clear search" className="shrink-0 opacity-80">
              <X size={15} />
            </button>
          )}
        </label>
        <button onClick={onClose} className="text-[15px] font-medium text-white">
          Cancel
        </button>
      </div>
      <div className="mt-6 grid grid-cols-4 gap-x-4 gap-y-5 overflow-y-auto pb-4">
        {results.map((a) => (
          <IOSIcon key={a.id} id={a.id} onOpen={onOpen} />
        ))}
        {!results.length && (
          <p className="col-span-4 pt-6 text-center text-sm text-white/75">No results for “{q}”</p>
        )}
      </div>
      <HomeIndicator onTap={onClose} className="mt-auto" />
    </div>
  );
}

/* ---------------- Shell ---------------- */
export default function IOSShell() {
  const hydrate = useStore((s) => s.hydrate);
  const dark = useStore((s) => s.dark);
  const appearanceMode = useStore((s) => s.prefs.appearanceMode);
  const [phase, setPhase] = useState("boot"); // boot -> locked -> home
  const [leaving, setLeaving] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [clock, setClock] = useState(dayjs());
  const [battery, setBattery] = useState(null);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => { hydrate(); }, [hydrate]);
  /* Shared music engine, same as Desktop: playback works even with the
     Music app closed. */
  useEffect(() => { ensurePlayer(); }, []);
  useEffect(() => {
    const t = setInterval(() => setClock(dayjs()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (navigator.getBattery) {
      navigator.getBattery().then((b) => {
        const upd = () => setBattery(Math.round(b.level * 100));
        upd();
        b.addEventListener("levelchange", upd);
        b.addEventListener("chargingchange", upd);
      }).catch(() => {});
    }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setPhase((p) => (p === "boot" ? "locked" : p)), 1400);
    return () => clearTimeout(t);
  }, []);

  /* Appearance parity with Desktop: prefs.appearanceMode (+ OS in Auto)
     drives the store's `dark` flag, so apps opened fullscreen honour the
     same Light/Dark choice as on the Mac side. */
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
  useEffect(() => {
    document.documentElement.dataset.appearance = dark ? "dark" : "light";
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  /* VS Code's dev server becoming ready sets `safariRequest`: on the
     phone that means swapping the fullscreen app to Safari (Safari
     itself consumes the same request to navigate to the URL). */
  const safariRequest = useStore((s) => s.safariRequest);
  const safariNonceRef = useRef(null);
  useEffect(() => {
    if (!safariRequest || safariRequest.nonce === safariNonceRef.current) return;
    safariNonceRef.current = safariRequest.nonce;
    if (phase === "home") { setSearchOpen(false); setOpenId("safari"); }
  }, [safariRequest, phase]);

  const unlock = () => {
    if (phase !== "locked" || leaving) return;
    setLeaving(true);
    setTimeout(() => { setPhase("home"); setLeaving(false); }, 480);
  };
  const openApp = (id) => { setSearchOpen(false); setOpenId(id); };

  if (phase === "boot") {
    return (
      <div className="flex h-[100dvh] w-screen flex-col items-center justify-center gap-8 bg-black text-white">
        <AppleLogo size={76} className="text-white" />
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/25">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-white" />
        </div>
      </div>
    );
  }

  return (
    <main className="relative h-[100dvh] w-screen select-none overflow-hidden" style={IOS_WALLPAPER}>
      <style>{`@keyframes ios-zoom-in{from{transform:scale(.88);opacity:0}to{transform:scale(1);opacity:1}}@keyframes ios-fade-in{from{opacity:0}to{opacity:1}}`}</style>
      {(phase === "home" || leaving) && (
        <HomeScreen clock={clock} battery={battery} onOpen={openApp} onSearch={() => setSearchOpen(true)} />
      )}
      {phase === "locked" && (
        <LockScreen clock={clock} battery={battery} leaving={leaving} onUnlock={unlock} />
      )}
      {searchOpen && phase === "home" && !openId && (
        <SearchOverlay onOpen={openApp} onClose={() => setSearchOpen(false)} />
      )}
      {openId && (
        <AppView id={openId} clock={clock} battery={battery} dark={dark} onClose={() => setOpenId(null)} />
      )}
    </main>
  );
}
