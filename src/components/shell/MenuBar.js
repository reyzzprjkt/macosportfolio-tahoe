"use client";
/* Menu bar, Apple/app menus, status icons, Force Quit dialog. */
import { useState } from "react";
import clsx from "clsx";
import { Wifi, WifiOff, Bluetooth, Search, CircleUserRound, Lock, Zap } from "lucide-react";
import AppleLogo from "../AppleLogo";
import Avatar from "../Avatar";
import { useStore } from "@/store/useStore";
import { APPS, appById, AppIcon } from "../apps";
import { ME, SOCIALS } from "@/constants/data";
import { useT, tNow } from "@/lib/i18n";
import { useMedia, stop, ControlCenterIcon } from "./shared";

/* ---------------- Menu bar ----------------
   Composition (items, order, dropdown contents) follows the reference
   portfolio's navbar: Apple menu, active-app menu, Projects / Contact /
   Resume menus on the left; Bluetooth, Wi-Fi, Spotlight, user profile,
   Control Center, battery and clock on the right. One dropdown at a time,
   tracked in the store as mbMenu. */
export const MB_PANEL = "absolute top-[30px] z-[9999] w-64 rounded-xl bg-white/80 dark:bg-neutral-900/90 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-1.5 text-sm text-neutral-800 dark:text-white";

export function MbSep() { return <div className="my-1 h-px bg-black/10 dark:bg-white/10" />; }

export function MbLabel({ children }) {
  return <div className="px-3 pt-1.5 pb-0.5 text-[11px] font-semibold uppercase tracking-wide opacity-40">{children}</div>;
}

export function MbItem({ label, meta, onClick, disabled }) {
  return (
    <button disabled={disabled} onClick={onClick}
      className={clsx("flex w-full items-center text-left px-3 py-1.5 rounded-md", disabled ? "opacity-40 cursor-default" : "hover:bg-blue-500 hover:text-white")}>
      <span className="flex-1">{label}</span>
      {meta && <span className="text-xs opacity-50 ml-3 shrink-0">{meta}</span>}
    </button>
  );
}

export function MbToggle({ on, onClick }) {
  return (
    <button onClick={onClick} aria-label={tNow("menu.toggle")}
      className={clsx("w-9 h-5 rounded-full p-0.5 transition-colors shrink-0", on ? "bg-blue-500" : "bg-neutral-300 dark:bg-neutral-600")}>
      <span className={clsx("block w-4 h-4 bg-white rounded-full shadow transition-transform", on && "translate-x-4")} />
    </button>
  );
}

export function MbHead({ title, on, onToggle }) {
  return (
    <div className="flex items-center px-3 py-1.5">
      <span className="flex-1 font-semibold">{title}</span>
      <MbToggle on={on} onClick={onToggle} />
    </div>
  );
}

export function MenuBar({ battery, charging, clock }) {
  const t = useT();
  const s = useStore();
  const mobileBar = useMedia("(max-width: 640px)");
  const [btDevices, setBtDevices] = useState([
    { name: "Magic Keyboard", connected: true },
    { name: "AirPods Pro", connected: true },
    { name: "Magic Mouse", connected: false },
  ]);
  const level = battery !== null ? battery : 100;
  const close = () => s.set({ mbMenu: null });
  const toggle = (name) => (e) => { e.stopPropagation(); s.set({ mbMenu: s.mbMenu === name ? null : name, controlCenter: false, notifCenter: false, missionControl: false, contextMenu: null }); };
  const openSettings = (pane) => { s.set({ settingsPane: pane || "general" }); s.openApp("settings", appById("settings")); close(); };
  /* Like real macOS Tahoe, "About This Mac" opens System Settings at
     General → About (the classic standalone window is retired). */
  const openAbout = () => openSettings("about");
  const open = (id) => { s.openApp(id, appById(id)); close(); };
  const sleep = () => { close(); s.goSleep(); };
  const lock = () => { close(); s.set({ powerState: "locked" }); };
  const activeId = (APPS.find((a) => a.title === s.activeApp) || {}).id;
  /* "About ⟨App⟩" in the app-name menu opens the per-app About panel for
     the ACTIVE app (real macOS behavior) — About This Mac lives only in
     the Apple menu (openAbout above). The panel window speaks for its
     target app, so the menu bar keeps showing the target's name. */
  const openAboutApp = () => {
    const target = appById(activeId) || appById("finder");
    s.set({ aboutAppId: target.id });
    s.openApp("aboutapp", { ...appById("aboutapp"), title: target.title });
    close();
  };
  const hideApp = () => { s.set({ windows: s.windows.map((w) => (w.appId === activeId ? { ...w, minimized: true } : w)) }); close(); };
  const hideOthers = () => { s.set({ windows: s.windows.map((w) => (w.appId === activeId ? w : { ...w, minimized: true })) }); close(); };
  const quitApp = () => { s.windows.filter((w) => w.appId === activeId).forEach((w) => s.closeApp(w.uid)); close(); };
  /* Menu Bar Border pref (default OFF) = the macOS Tahoe look. OFF renders
     the bar FULLY CLEAR: no background tint, no backdrop blur, no shadow —
     the wallpaper shows straight through and only the glyphs float on it.
     With no dark glass behind them, the glyphs follow the appearance like
     a real clear Tahoe bar: near-black in light mode, white in dark mode
     (hover/active pills and the battery glyph follow suit). ON restores
     the frosted bar exactly as it was: bg-black/25 + backdrop-blur-xl +
     shadow-sm divider, white glyphs in both modes. */
  const borderOn = !!s.prefs.menuBarBorder;
  const clearLight = !borderOn && !s.dark; // clear bar over the light wallpaper
  const pillOn = clearLight ? "bg-black/15" : "bg-white/25";
  const pillHover = clearLight ? "hover:bg-black/10" : "hover:bg-white/15";
  const btnCls = (name) => clsx("flex items-center justify-center px-2 py-0.5 rounded-md transition-colors", s.mbMenu === name ? pillOn : pillHover);
  const networks = [
    { name: "Home Network", locked: true },
    { name: "Coffee Shop 5G", locked: true },
    { name: "iPhone (Rizqi)", locked: true },
    { name: "Airport Free WiFi", locked: false },
  ];
  return (
    <div className={clsx("absolute top-0 inset-x-0 h-7 z-[9998] flex items-center px-2 sm:px-3 gap-0.5 sm:gap-1 text-[13px]",
      borderOn ? "text-white bg-black/25 backdrop-blur-xl shadow-sm" : (s.dark ? "text-white" : "text-neutral-900"))}>
      {/* Apple menu */}
      <div className="relative flex items-center">
        {/* Optical correction: the logo glyph's ink centroid sits ~1.3px below
            its box centre (heavy body, thin leaf), so the centred box still
            reads as "too low" next to the text/icons. Nudge the glyph up so
            its visual centre lands on the bar's centre line (probe-verified). */}
        <button onClick={toggle("apple")} aria-label={t("menu.appleMenu")} className={clsx("flex items-center px-2 py-0.5 rounded-md transition-colors", s.mbMenu === "apple" ? pillOn : pillHover)}><AppleLogo size={15} style={{ transform: "translateY(-1.3px)" }} /></button>
        {s.mbMenu === "apple" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.aboutThisMac")} onClick={openAbout} />
            <MbItem label={t("menu.systemSettings")} onClick={() => openSettings()} />
            <MbItem label={t("menu.appStore")} onClick={() => open("appstore")} />
            <MbSep />
            <MbItem label={t("menu.recentItems")} meta="›" disabled />
            <MbItem label={t("menu.forceQuit")} meta="⌥⌘⎋" onClick={() => { close(); s.set({ forceQuitOpen: true }); }} />
            <MbSep />
            <MbItem label={t("menu.sleep")} onClick={sleep} />
            <MbItem label={t("menu.restart")} onClick={() => window.location.reload()} />
            <MbItem label={t("menu.shutDown")} onClick={() => { close(); s.set({ powerState: "off" }); }} />
            <MbSep />
            <MbItem label={t("menu.lockScreen")} meta="⌃⌘Q" onClick={lock} />
            <MbItem label={t("menu.logOut", { name: ME.name })} meta="⇧⌘Q" onClick={lock} />
          </div>
        )}
      </div>

      {/* Active app menu */}
      <div className="relative flex items-center">
        <button onClick={toggle("app")} className={clsx("font-semibold", btnCls("app"))}>{s.activeApp}</button>
        {s.mbMenu === "app" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.aboutApp", { app: s.activeApp })} onClick={openAboutApp} />
            <MbItem label={t("menu.preferences")} meta="⌘," onClick={() => openSettings()} />
            <MbSep />
            <MbItem label={t("menu.hideApp", { app: s.activeApp })} meta="⌘H" onClick={hideApp} />
            <MbItem label={t("menu.hideOthers")} meta="⌥⌘H" onClick={hideOthers} />
            <MbItem label={t("menu.quitApp", { app: s.activeApp })} meta="⌘Q" onClick={quitApp} />
          </div>
        )}
      </div>

      {/* Projects menu */}
      <div className="relative hidden md:flex items-center">
        <button onClick={toggle("projects")} className={btnCls("projects")}>{t("menu.projects")}</button>
        {s.mbMenu === "projects" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.openProjectsFinder")} onClick={() => open("finder")} />
            <MbItem label={t("menu.viewProjectsSafari")} onClick={() => open("safari")} />
            <MbSep />
            <MbItem label={t("menu.githubProfile")} onClick={() => { close(); window.open("https://github.com/reyzzprjkt", "_blank", "noopener,noreferrer"); }} />
            <MbItem label={t("menu.launchpadOverview")} onClick={() => { close(); s.set({ launchpad: true }); }} />
          </div>
        )}
      </div>

      {/* Contact menu */}
      <div className="relative hidden md:flex items-center">
        <button onClick={toggle("contact")} className={btnCls("contact")}>{t("menu.contact")}</button>
        {s.mbMenu === "contact" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.openContacts")} onClick={() => open("contacts")} />
            <MbItem label={t("menu.sendEmail")} onClick={() => open("mail")} />
            <MbSep />
            {SOCIALS.map((so) => <MbItem key={so.name} label={so.name} onClick={() => { close(); window.open(so.url, "_blank", "noopener,noreferrer"); }} />)}
          </div>
        )}
      </div>

      {/* Resume menu */}
      <div className="relative hidden md:flex items-center">
        <button onClick={toggle("resume")} className={btnCls("resume")}>{t("menu.resume")}</button>
        {s.mbMenu === "resume" && (
          <div className={clsx(MB_PANEL, "left-0")} onClick={stop}>
            <MbItem label={t("menu.openResume")} onClick={() => open("resume")} />
            <MbItem label={t("menu.printPdf")} onClick={() => { open("resume"); setTimeout(() => window.print(), 700); }} />
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Bluetooth — icon exists only while Bluetooth is on */}
      {s.bluetooth && (
        <div className="relative flex items-center">
          <button onClick={toggle("bluetooth")} aria-label={t("cc.bluetooth")} className={btnCls("bluetooth")}><Bluetooth size={14} /></button>
          {s.mbMenu === "bluetooth" && (
            <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
              <MbHead title={t("cc.bluetooth")} on={s.bluetooth} onToggle={() => s.set({ bluetooth: !s.bluetooth })} />
              <MbSep />
              <MbLabel>{t("menu.myDevices")}</MbLabel>
              {btDevices.map((d, i) => (
                <button key={d.name} onClick={() => setBtDevices(btDevices.map((x, j) => (j === i ? { ...x, connected: !x.connected } : x)))}
                  className="flex w-full items-center px-3 py-1.5 rounded-md hover:bg-blue-500 hover:text-white text-left">
                  <span className="flex-1">{d.name}</span>
                  <span className="text-xs opacity-50">{d.connected ? t("menu.connected") : t("menu.notConnected")}</span>
                </button>
              ))}
              <MbSep />
              <MbItem label={t("menu.bluetoothSettings")} onClick={() => openSettings("Bluetooth")} />
            </div>
          )}
        </div>
      )}

      {/* Wi-Fi */}
      <div className="relative flex items-center">
        <button onClick={toggle("wifi")} aria-label="Wi-Fi" className={btnCls("wifi")}>{s.wifi ? <Wifi size={14} /> : <WifiOff size={14} />}</button>
        {s.mbMenu === "wifi" && (
          <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
            <MbHead title="Wi-Fi" on={s.wifi} onToggle={() => s.set({ wifi: !s.wifi })} />
            <MbSep />
            {s.wifi ? (<>
              <MbLabel>{t("menu.availableNetworks")}</MbLabel>
              {networks.map((n) => (
                <button key={n.name} onClick={() => s.set({ wifiNetwork: n.name })}
                  className="flex w-full items-center gap-2 px-3 py-1.5 rounded-md hover:bg-blue-500 hover:text-white text-left">
                  <Wifi size={13} className="opacity-70 shrink-0" />
                  <span className="flex-1">{n.name}</span>
                  {s.wifiNetwork === n.name && <span className="text-xs opacity-60">{t("menu.connected")}</span>}
                  {n.locked && <Lock size={11} className="opacity-50 shrink-0" />}
                </button>
              ))}
            </>) : (
              <div className="px-3 py-3 text-center opacity-60">{t("menu.wifiDisabled")}</div>
            )}
            <MbSep />
            <MbItem label={t("menu.wifiSettings")} onClick={() => openSettings("Wi-Fi")} />
          </div>
        )}
      </div>

      {/* Spotlight */}
      <button onClick={(e) => { e.stopPropagation(); s.set({ spotlight: true, mbMenu: null, controlCenter: false, notifCenter: false, missionControl: false }); }} aria-label="Spotlight" title="Spotlight"
        className={clsx("flex items-center justify-center px-2 py-0.5 rounded-md transition-colors", pillHover)}><Search size={14} /></button>

      {/* User profile — hidden on phones so the clock fits the bar */}
      <div className="relative hidden sm:flex items-center">
        <button onClick={toggle("user")} aria-label={t("menu.userProfile")} className={btnCls("user")}><CircleUserRound size={15} /></button>
        {s.mbMenu === "user" && (
          <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar size={40} />
              <div className="min-w-0">
                <div className="font-semibold leading-tight">{ME.name}</div>
                <div className="text-xs opacity-55 leading-tight">{ME.title}</div>
              </div>
            </div>
            <div className="px-3 py-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium">iCloud</span>
                <span className="text-[11px] opacity-55">{t("menu.storageUsed", { used: "32.4", total: 50 })}</span>
              </div>
              <div className="flex h-2 rounded-full overflow-hidden mt-1.5 gap-[2px]">
                <span className="bg-sky-400" style={{ width: "38%" }} />
                <span className="bg-amber-400" style={{ width: "18%" }} />
                <span className="bg-emerald-400" style={{ width: "9%" }} />
                <span className="bg-neutral-300 dark:bg-neutral-600 flex-1" />
              </div>
            </div>
            <MbSep />
            <MbItem label={t("menu.systemSettings")} onClick={() => openSettings()} />
            <MbItem label={t("menu.lockScreen")} onClick={lock} />
            <MbItem label={t("menu.logOut", { name: ME.name })} onClick={lock} />
          </div>
        )}
      </div>

      {/* Control Center */}
      <button onClick={(e) => { e.stopPropagation(); s.set({ controlCenter: !s.controlCenter, mbMenu: null, notifCenter: false, missionControl: false }); }} aria-label={t("menu.controlCenter")}
        className={clsx("flex items-center justify-center px-2 py-0.5 rounded-md transition-colors", s.controlCenter ? pillOn : pillHover)}>
        <ControlCenterIcon />
      </button>

      {/* Battery */}
      <div className="relative flex items-center">
        <button onClick={toggle("battery")} aria-label={t("menu.battery")} className={clsx("flex items-center gap-1.5 px-2 py-0.5 rounded-md transition-colors", s.mbMenu === "battery" ? pillOn : pillHover)}>
          <span className="text-xs tabular-nums hidden sm:inline">{level}%</span>
          {charging && <Zap size={10} fill="currentColor" />}
          <span className="relative inline-block w-[25px] h-[12px] shrink-0">
            <span className={clsx("absolute inset-0 rounded-[4px] border", clearLight ? "border-black/50" : "border-white/60")} />
            <span className={clsx("absolute left-[2px] top-[2px] bottom-[2px] rounded-[2px]", level <= 20 ? "bg-red-400" : (clearLight ? "bg-neutral-900" : "bg-white"))} style={{ width: `calc((100% - 4px) * ${level / 100})` }} />
            <span className={clsx("absolute -right-[4px] top-1/2 -translate-y-1/2 w-[2px] h-[5px] rounded-r-sm", clearLight ? "bg-black/50" : "bg-white/60")} />
          </span>
        </button>
        {s.mbMenu === "battery" && (
          <div className={clsx(MB_PANEL, "right-0 w-72")} onClick={stop}>
            <div className="px-3 py-1.5 font-semibold">{t("menu.battery")}</div>
            <MbSep />
            <div className="px-3 py-1.5 flex"><span className="flex-1 opacity-60">{t("menu.powerSource")}</span><span>{charging ? t("menu.powerAdapter") : t("menu.batteryPower")}</span></div>
            <div className="px-3 py-1.5 flex"><span className="flex-1 opacity-60">{t("menu.currentCharge")}</span><span>{level}%</span></div>
            <MbSep />
            <MbItem label={t("menu.batterySettings")} onClick={() => openSettings("Battery")} />
          </div>
        )}
      </div>

      {/* Date/time — clicking toggles Notification Center, like a real
          Mac. Padding mirrors the old span (pl-1.5, text ending at the
          bar's right padding via -mr-2) so the clock doesn't move. */}
      <button onClick={(e) => { e.stopPropagation(); s.set({ notifCenter: !s.notifCenter, controlCenter: false, mbMenu: null, contextMenu: null, missionControl: false }); }}
        aria-label={t("menu.notifCenter")} aria-pressed={s.notifCenter}
        className={clsx("tabular-nums pl-1.5 pr-2 -mr-2 py-0.5 rounded-md whitespace-nowrap transition-colors", s.notifCenter ? pillOn : pillHover)}>
        {clock.format(mobileBar ? "h:mm A" : "ddd MMM D  h:mm A")}
      </button>
    </div>
  );
}

/* ---------------- Force Quit dialog ---------------- */
export function ForceQuit() {
  const t = useT();
  const s = useStore();
  const apps = [...new Map(s.windows.map((w) => [w.appId, appById(w.appId)])).values()];
  const quit = (appId) => s.windows.filter((w) => w.appId === appId).forEach((w) => s.closeApp(w.uid));
  return (
    <div className="absolute inset-0 z-[9999] bg-black/40 backdrop-blur-[2px] grid place-items-center" onClick={() => s.set({ forceQuitOpen: false })}>
      <div className="w-[min(340px,92vw)] rounded-2xl bg-white/90 dark:bg-neutral-900/95 backdrop-blur-2xl shadow-2xl p-4 text-neutral-800 dark:text-white" onClick={stop}>
        <div className="font-semibold text-[15px]">{t("fq.title")}</div>
        <p className="text-xs opacity-60 mt-0.5 mb-3">{t("fq.sub")}</p>
        <div className="rounded-xl ring-1 ring-black/10 dark:ring-white/10 divide-y divide-black/5 dark:divide-white/5 max-h-56 overflow-y-auto">
          {apps.length === 0 && <div className="px-3 py-4 text-sm opacity-60 text-center">{t("fq.none")}</div>}
          {apps.map((a) => (
            <div key={a.id} className="flex items-center gap-2.5 px-3 py-2 bg-white/50 dark:bg-white/5">
              <AppIcon app={a} className="w-6 h-6 shrink-0" />
              <span className="flex-1 text-sm">{a.title}</span>
              <button onClick={() => quit(a.id)} className="text-xs font-medium px-2.5 py-1 rounded-md bg-red-500 text-white hover:bg-red-600">{t("fq.forceQuit")}</button>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-3">
          <button onClick={() => s.set({ forceQuitOpen: false })} className="px-3.5 py-1.5 text-sm rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15">{t("common.cancel")}</button>
        </div>
      </div>
    </div>
  );
}
