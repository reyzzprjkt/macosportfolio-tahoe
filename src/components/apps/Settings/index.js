"use client";
/* Settings shell: sidebar, pane routing. */
import { useEffect, useState } from "react";
import { Wifi, Bluetooth, Globe, BatteryFull, Settings as Gear, Accessibility, Contrast, PanelBottom, PanelTop, Monitor, Search, Image, Bell, Volume2, Moon, Hourglass, Lock, Hand, Keyboard, MousePointer, ChevronLeft, ChevronRight } from "lucide-react";
import { ME } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { useT, useLang, translate } from "@/lib/i18n";
import Avatar from "@/components/Avatar";
import { GeneralList, GeneralSub } from "./panes/General";
import { AppleAccountPane, AccountSub } from "./panes/AppleAccount";
import { WifiPane } from "./panes/Wifi";
import { BluetoothPane } from "./panes/Bluetooth";
import { NetworkPane } from "./panes/Network";
import { BatteryPane } from "./panes/Battery";
import { AccessibilityPane } from "./panes/Accessibility";
import { AppearancePane } from "./panes/Appearance";
import { DesktopDockPane } from "./panes/DesktopDock";
import { DisplaysPane } from "./panes/Displays";
import { MenuBarPane } from "./panes/MenuBar";
import { SpotlightPane } from "./panes/Spotlight";
import { WallpaperPane } from "./panes/Wallpaper";
import { NotificationsPane } from "./panes/Notifications";
import { SoundPane } from "./panes/Sound";
import { FocusPane } from "./panes/Focus";
import { ScreenTimePane } from "./panes/ScreenTime";
import { LockScreenPane } from "./panes/LockScreen";
import { PrivacyPane } from "./panes/Privacy";
import { KeyboardPane } from "./panes/Keyboard";
import { TrackpadPane } from "./panes/Trackpad";

/* About This Mac used to be a standalone classic window (app id
   "aboutmac"). Like real macOS Tahoe it now lives in Settings → General
   → About (AboutView below); the Apple menu item deep-links there via
   settingsPane: "about". The window, its registry entry and its
   AppContent case are retired — nothing can open it anymore. */

/* ================= Sidebar definition ================= */

export const SIDEBAR = [
  { id: "wifi", label: "Wi-Fi", labelKey: "set.sb.wifi", color: "#0a84ff", Icon: Wifi },
  { id: "bluetooth", label: "Bluetooth", labelKey: "set.sb.bluetooth", color: "#0a84ff", Icon: Bluetooth },
  { id: "network", label: "Network", labelKey: "set.sb.network", color: "#0e7490", Icon: Globe },
  { id: "battery", label: "Battery", labelKey: "set.sb.battery", color: "#30d158", Icon: BatteryFull },
  "gap",
  { id: "general", label: "General", labelKey: "set.sb.general", color: "#8e8e93", Icon: Gear },
  { id: "accessibility", label: "Accessibility", labelKey: "set.sb.accessibility", color: "#0a84ff", Icon: Accessibility },
  { id: "appearance", label: "Appearance", labelKey: "set.sb.appearance", color: "#3a3a3c", Icon: Contrast },
  { id: "desktopdock", label: "Desktop & Dock", labelKey: "set.sb.desktopdock", color: "#636366", Icon: PanelBottom },
  { id: "displays", label: "Displays", labelKey: "set.sb.displays", color: "#0a84ff", Icon: Monitor },
  { id: "menubar", label: "Menu Bar", labelKey: "set.sb.menubar", color: "#48484a", Icon: PanelTop },
  { id: "spotlight", label: "Spotlight", labelKey: "set.sb.spotlight", color: "#4a6fa5", Icon: Search },
  { id: "wallpaper", label: "Wallpaper", labelKey: "set.sb.wallpaper", color: "#0e9594", Icon: Image },
  "gap",
  { id: "notifications", label: "Notifications", labelKey: "set.sb.notifications", color: "#ff3b30", Icon: Bell },
  { id: "sound", label: "Sound", labelKey: "set.sb.sound", color: "#fa2d48", Icon: Volume2 },
  { id: "focus", label: "Focus", labelKey: "set.sb.focus", color: "#5e5ce6", Icon: Moon },
  { id: "screentime", label: "Screen Time", labelKey: "set.sb.screentime", color: "#5e5ce6", Icon: Hourglass },
  "gap",
  { id: "lockscreen", label: "Lock Screen", labelKey: "set.sb.lockscreen", color: "#636366", Icon: Lock },
  { id: "privacy", label: "Privacy & Security", labelKey: "set.sb.privacy", color: "#6e7f8d", Icon: Hand },
  "gap",
  { id: "keyboard", label: "Keyboard", labelKey: "set.sb.keyboard", color: "#8e8e93", Icon: Keyboard },
  { id: "trackpad", label: "Trackpad", labelKey: "set.sb.trackpad", color: "#8e8e93", Icon: MousePointer },
];

/* Map a settingsPane deep-link request (menu bar / other UI) to a nav entry.
   Requests are one-shot: SettingsApp consumes and clears them. */
export function paneFromRequest(v) {
  switch (v) {
    case "about": case "About": return { pane: "general", view: "about" };
    case "general": case "General": return { pane: "general", view: "list" };
    case "Wi-Fi": return { pane: "wifi", view: null };
    case "Bluetooth": return { pane: "bluetooth", view: null };
    case "Battery": return { pane: "battery", view: null };
    case "Appearance": return { pane: "appearance", view: null };
    case "Wallpaper": return { pane: "wallpaper", view: null };
    default: return null;
  }
}

/* ================= Settings app ================= */

/* Sidebar row metrics per Settings → Appearance → "Sidebar icon size". */
export const SB_SIZE = {
  small: { tile: 18, icon: 10, py: 3, font: 12.5 },
  medium: { tile: 20, icon: 12, py: 5, font: 13 },
  large: { tile: 24, icon: 14, py: 7, font: 13.5 },
};

export function SettingsApp() {
  const t = useT();
  const lang = useLang();
  const settingsPane = useStore((s) => s.settingsPane);
  const set = useStore((s) => s.set);
  const sidebarSize = useStore((s) => s.prefs.sidebarSize);
  const sb = SB_SIZE[sidebarSize] || SB_SIZE.medium;
  const [query, setQuery] = useState("");
  const [hist, setHist] = useState([{ pane: "general", view: "list" }]);
  const [hi, setHi] = useState(0);
  const cur = hist[hi];

  const go = (entry) => {
    if (entry.pane === cur.pane && entry.view === cur.view) return;
    setHist((h) => [...h.slice(0, hi + 1), entry]);
    setHi(hi + 1);
  };

  /* Consume one-shot deep links (Apple menu, menu-bar dropdowns, the
     About This Mac window's "More Info..." button). */
  useEffect(() => {
    if (!settingsPane) return;
    const target = paneFromRequest(settingsPane);
    if (target) go(target);
    set({ settingsPane: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsPane]);

  const searching = query.trim().length > 0;
  const visible = searching
    ? SIDEBAR.filter((it) => it !== "gap" && (it.label.toLowerCase().includes(query.trim().toLowerCase()) || translate(lang, it.labelKey).toLowerCase().includes(query.trim().toLowerCase())))
    : SIDEBAR;

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      <aside className="w-[215px] shrink-0 flex flex-col m-2.5 max-[640px]:m-1.5 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl">
        <div className="px-3 pt-3 pb-1 shrink-0">
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-lg px-2.5 py-1.5">
            <Search size={12} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("common.search")} className="bg-transparent outline-none w-full text-[13px]" />
          </label>
        </div>
        <div className="flex-1 overflow-auto px-3 pb-3">
          {!searching && (
            <button onClick={() => go({ pane: "account", view: "main" })}
              style={cur.pane === "account" ? { background: "var(--accent, #0A84FF)" } : undefined}
              className={`flex items-center gap-2.5 w-full text-left px-1.5 py-2 mb-1 rounded-[10px] transition-colors ${cur.pane === "account" ? "text-white" : "hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"}`}>
              <Avatar size={44} />
              <div className="min-w-0">
                <div className="font-semibold text-[13px] leading-tight">{ME.name}</div>
                <div className={`text-[11px] leading-tight ${cur.pane === "account" ? "text-white/75" : "text-neutral-500 dark:text-white/50"}`}>{t("set.account")}</div>
              </div>
            </button>
          )}
          {visible.map((it, i) => it === "gap"
            ? <div key={`gap-${i}`} className="h-3" />
            : (
              <button key={it.id} onClick={() => go({ pane: it.id, view: it.id === "general" ? "list" : null })}
                style={{ paddingTop: sb.py, paddingBottom: sb.py, fontSize: sb.font, ...(cur.pane === it.id ? { background: "var(--accent, #0A84FF)" } : {}) }}
                className={`flex items-center gap-2.5 w-full text-left px-2 rounded-lg transition-colors ${cur.pane === it.id ? "text-white font-medium" : "hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"}`}>
                <span className="rounded-[5px] grid place-items-center text-white shrink-0" style={{ background: it.color, width: sb.tile, height: sb.tile }}>
                  <it.Icon size={sb.icon} />
                </span>
                <span className="truncate">{t(it.labelKey)}</span>
              </button>
            ))}
          {searching && visible.length === 0 && <p className="text-xs text-neutral-500 dark:text-white/50 px-2 py-3">{t("set.noResults", { q: query })}</p>}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center gap-1 px-3 pt-2.5 shrink-0">
          <button disabled={hi === 0} onClick={() => setHi(hi - 1)} aria-label={t("common.back")}
            className="w-7 h-6 grid place-items-center rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent">
            <ChevronLeft size={16} />
          </button>
          <button disabled={hi >= hist.length - 1} onClick={() => setHi(hi + 1)} aria-label={t("common.forward")}
            className="w-7 h-6 grid place-items-center rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent">
            <ChevronRight size={16} />
          </button>
          {cur.pane === "account" && (cur.view === "main" || !cur.view) && (
            <span className="font-semibold text-[15px] ml-2">{t("set.account")}</span>
          )}
        </div>
        <div className="flex-1 overflow-auto px-6 pb-6 pt-1">
          {cur.pane === "general"
            ? (cur.view === "list" || !cur.view ? <GeneralList go={go} /> : <GeneralSub view={cur.view} go={go} />)
            : cur.pane === "account"
              ? (cur.view === "main" || !cur.view ? <AppleAccountPane go={go} /> : <AccountSub view={cur.view} />)
              : <PaneContent id={cur.pane} />}
        </div>
      </div>
    </div>
  );
}

/* ================= Sidebar panes ================= */

export function PaneContent({ id }) {
  switch (id) {
    case "wifi": return <WifiPane />;
    case "bluetooth": return <BluetoothPane />;
    case "network": return <NetworkPane />;
    case "battery": return <BatteryPane />;
    case "accessibility": return <AccessibilityPane />;
    case "appearance": return <AppearancePane />;
    case "desktopdock": return <DesktopDockPane />;
    case "displays": return <DisplaysPane />;
    case "menubar": return <MenuBarPane />;
    case "spotlight": return <SpotlightPane />;
    case "wallpaper": return <WallpaperPane />;
    case "notifications": return <NotificationsPane />;
    case "sound": return <SoundPane />;
    case "focus": return <FocusPane />;
    case "screentime": return <ScreenTimePane />;
    case "lockscreen": return <LockScreenPane />;
    case "privacy": return <PrivacyPane />;
    case "keyboard": return <KeyboardPane />;
    case "trackpad": return <TrackpadPane />;
    default: return null;
  }
}
