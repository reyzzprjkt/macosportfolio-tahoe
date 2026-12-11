"use client";
/* Desktop widgets (clock/calendar/weather). Desktop icons + the
   right-click menu live in DesktopMenu.js. */
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { CalendarDays } from "lucide-react";
import { Toggle } from "../apps/Settings/ui";
import { useStore } from "@/store/useStore";
import { useNgoroWeather, wmoInfo } from "@/lib/weather";
import { useT, tNow } from "@/lib/i18n";

/* ---------------- Widgets ----------------
   Tahoe glass widget set (top-left): analog Clock + month Calendar
   squares, a wide Weather widget, and two optional extras (Date card,
   digital Clock card) that ship hidden. Style comes from Settings →
   Appearance → "Icon & widget style" (prefs.widgetStyle): Default
   follows light/dark, Dark is always dark glass, Clear is the bright
   translucent glass from Rizqi's reference, Tinted mixes the accent in.
   Right-clicking a widget offers Remove / Edit Widgets; visibility is
   persisted in prefs.widgets. */
export function AnalogClock({ now }) {
  const sec = now.second(), min = now.minute(), hr = now.hour() % 12;
  const sDeg = sec * 6, mDeg = (min + sec / 60) * 6, hDeg = (hr + min / 60) * 30;
  return (
    <svg viewBox="0 0 100 100" className="w-[124px] h-[124px]" role="img" aria-label={tNow("widget.clockAria", { time: now.format("h:mm A") })}>
      <circle cx="50" cy="50" r="48" fill="rgba(255,255,255,0.05)" stroke="currentColor" strokeOpacity="0.25" />
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text key={n} x={50 + 37 * Math.sin(a)} y={50 - 37 * Math.cos(a) + 3.5} textAnchor="middle"
            fontSize="10.5" fontWeight={n % 3 === 0 ? 700 : 500} fill="currentColor" opacity={n % 3 === 0 ? 1 : 0.8}>{n}</text>
        );
      })}
      <g transform={`rotate(${hDeg} 50 50)`}><line x1="50" y1="54" x2="50" y2="27" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /></g>
      <g transform={`rotate(${mDeg} 50 50)`}><line x1="50" y1="54" x2="50" y2="17" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" /></g>
      <g transform={`rotate(${sDeg} 50 50)`}><line x1="50" y1="57" x2="50" y2="14" stroke="#FF9500" strokeWidth="1.3" strokeLinecap="round" /></g>
      <circle cx="50" cy="50" r="2.6" fill="currentColor" />
      <circle cx="50" cy="50" r="1.2" fill="#FF9500" />
    </svg>
  );
}

export function CalendarWidget({ now, onGlass }) {
  const firstDow = now.startOf("month").day();
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: now.daysInMonth() }, (_, i) => i + 1)];
  return (
    <div className="w-full h-full flex flex-col p-[10px]">
      <div className="text-[11px] font-bold uppercase tracking-[0.08em] leading-[15px]">{now.format("MMMM")}</div>
      <div className="grid grid-cols-7 mt-[3px] text-center">
        {Array.from({ length: 7 }, (_, i) => <div key={i} className="text-[8.5px] font-semibold opacity-50 h-[13px]">{now.day(i).format("dd")[0]}</div>)}
      </div>
      <div className="grid grid-cols-7 text-center flex-1 items-center">
        {cells.map((d, i) => (
          <div key={i} className="flex items-center justify-center h-4">
            {d && (d === now.date()
              ? <span className={`w-4 h-4 rounded-full grid place-items-center text-[9.5px] font-bold ${onGlass ? "bg-white text-neutral-900" : "text-white"}`}
                  style={onGlass ? undefined : { background: "var(--accent)" }}>{d}</span>
              : <span className="text-[9.5px] opacity-90">{d}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

export const WIDGET_DEFS = [
  { id: "clock", nameKey: "widget.def.clock" },
  { id: "calendar", nameKey: "widget.def.calendar" },
  { id: "weather", nameKey: "widget.def.weather" },
  { id: "date", nameKey: "widget.def.date" },
  { id: "clockDigital", nameKey: "widget.def.clockDigital" },
];

export function WeatherWidget({ glass, glassStyle, onCtx }) {
  const t = useT();
  /* Live Ngoro weather — shared hook (also drives the Weather app). */
  const wx = useNgoroWeather();
  const info = wmoInfo(wx.code);
  const MainIcon = info.Icon;
  return (
    <div onContextMenu={onCtx} className={`${glass} w-[312px] p-4`} style={glassStyle}>
      <div className="flex justify-between items-start">
        <div>
          <div className="font-medium text-[15px] leading-tight">Ngoro, Jombang</div>
          <div className="text-[38px] font-light leading-[1.05]">{wx.temp}°</div>
        </div>
        <div className="text-right">
          <MainIcon size={20} className="ml-auto" />
          <div className="text-xs mt-1">{t(info.labelKey)}</div>
          <div className="text-xs opacity-80">H:{wx.hi}° L:{wx.lo}°</div>
        </div>
      </div>
      <div className="h-px bg-current opacity-15 my-2.5" />
      <div className="flex justify-between">
        {wx.hourly.map(([t, temp, code]) => {
          const hr = t === "Now" ? null : Number(t.slice(0, 2));
          const label = hr === null ? tNow("common.now") : `${hr % 12 === 0 ? 12 : hr % 12} ${hr >= 12 ? "PM" : "AM"}`;
          const HIcon = wmoInfo(code).Icon;
          return (
            <div key={t} className="flex flex-col items-center">
              <span className="text-[10px] opacity-75">{label}</span>
              <HIcon size={14} className="my-1" />
              <span className="text-xs font-medium">{temp}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Widgets() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const dark = useStore((s) => s.dark);
  const setPref = useStore((s) => s.setPref);
  const [now, setNow] = useState(() => dayjs());
  const [menu, setMenu] = useState(null); // {x, y, id}
  const [editOpen, setEditOpen] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(dayjs()), 1000); return () => clearInterval(t); }, []);

  const vis = prefs.widgets || {};
  const setVis = (id, v) => setPref({ widgets: { ...vis, [id]: v } });
  const onGlass = prefs.widgetStyle !== "default" || dark;
  const glassCls = {
    default: dark ? "bg-black/40 text-white ring-white/15" : "bg-white/70 text-neutral-800 ring-black/[0.06]",
    dark: "bg-black/45 text-white ring-white/15",
    clear: "bg-white/10 text-white ring-white/25 backdrop-saturate-[1.8]",
    tinted: "text-white ring-white/20",
  }[prefs.widgetStyle] || "";
  const glassStyle = prefs.widgetStyle === "tinted"
    ? { background: "color-mix(in srgb, var(--accent) 30%, rgba(255,255,255,0.06))" } : undefined;
  const glass = `rounded-[26px] backdrop-blur-2xl shadow-lg ring-1 ${glassCls}`;
  const onCtx = (id) => (e) => { e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, y: e.clientY, id }); };

  return (
    <div className="absolute left-4 top-12 z-0 hidden sm:flex flex-col gap-3 select-none">
      {(vis.clock || vis.calendar) && (
        <div className="flex gap-3">
          {vis.clock && (
            <div onContextMenu={onCtx("clock")} className={`${glass} w-[150px] h-[150px] grid place-items-center`} style={glassStyle}>
              <AnalogClock now={now} />
            </div>
          )}
          {vis.calendar && (
            <div onContextMenu={onCtx("calendar")} className={`${glass} w-[150px] h-[150px]`} style={glassStyle}>
              <CalendarWidget now={now} onGlass={onGlass} />
            </div>
          )}
        </div>
      )}

      {vis.weather && <WeatherWidget glass={glass} glassStyle={glassStyle} onCtx={onCtx("weather")} />}

      {vis.date && (
        <div onContextMenu={onCtx("date")} className={`${glass} w-[312px] p-4`} style={glassStyle}>
          <div className={`text-xs font-semibold uppercase ${onGlass ? "text-white/85" : "text-rose-500"}`}>{now.format("dddd")}</div>
          <div className="text-4xl font-light">{now.format("D")}</div>
          <div className="text-sm opacity-70">{now.format("MMMM YYYY")} · {t("widget.noEvents")}</div>
        </div>
      )}

      {vis.clockDigital && (
        <div onContextMenu={onCtx("clockDigital")} className={`${glass} w-[312px] p-4`} style={glassStyle}>
          <div className="text-3xl font-light tabular-nums">{now.format("HH:mm")}<span className="text-lg opacity-60">:{now.format("ss")}</span></div>
          <div className="text-xs opacity-70 flex items-center gap-1 mt-0.5"><CalendarDays size={12} /> Ngoro · WIB (UTC+7)</div>
        </div>
      )}

      {/* Widget context menu (macOS style, same chrome as the menu-bar
          dropdowns): Remove Widget / Edit Widgets... */}
      {menu && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => setMenu(null)}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setMenu(null); }} />
          <div className="fixed z-[9999] w-52 rounded-xl bg-white/85 dark:bg-neutral-900/90 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-1.5 text-sm text-neutral-800 dark:text-white"
            style={{ left: Math.min(menu.x, window.innerWidth - 220), top: Math.min(menu.y, window.innerHeight - 110) }}>
            <button onClick={() => { setVis(menu.id, false); setMenu(null); }}
              className="block w-full text-left px-3 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">{t("widget.remove")}</button>
            <button onClick={() => { setEditOpen(true); setMenu(null); }}
              className="block w-full text-left px-3 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">{t("widget.edit")}</button>
          </div>
        </>
      )}

      {/* Edit Widgets panel: every widget (including removed ones) with a
          switch, so anything can be brought back. */}
      {editOpen && (
        <div className="fixed inset-0 z-[9997] bg-black/25 backdrop-blur-[2px] grid place-items-center" onClick={() => setEditOpen(false)}>
          <div className="w-[300px] rounded-2xl bg-white/90 dark:bg-neutral-900/95 backdrop-blur-2xl shadow-2xl p-4 text-neutral-800 dark:text-white" onClick={(e) => e.stopPropagation()}>
            <div className="font-semibold text-[15px]">{t("widget.editTitle")}</div>
            <p className="text-xs opacity-60 mt-0.5 mb-2">{t("widget.editSub")}</p>
            <div className="divide-y divide-black/5 dark:divide-white/5">
              {WIDGET_DEFS.map((wd) => (
                <div key={wd.id} className="flex items-center py-2.5">
                  <span className="flex-1 text-sm">{t(wd.nameKey)}</span>
                  <Toggle on={!!vis[wd.id]} onClick={() => setVis(wd.id, !vis[wd.id])} />
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-3">
              <button onClick={() => setEditOpen(false)} className="px-3.5 py-1.5 text-sm rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15">{t("common.done")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

