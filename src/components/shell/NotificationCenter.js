"use client";
/* Notification Center panel. */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import dayjs from "dayjs";
import { X } from "lucide-react";
import { useStore } from "@/store/useStore";
import { appById, AppIcon, INITIAL_MAIL, INITIAL_CONVS, PHOTO_ITEMS } from "../apps";
import { useT, tNow } from "@/lib/i18n";
import { stop } from "./shared";
import { AnalogClock, CalendarWidget, WeatherWidget } from "./DesktopIcons";

/* ---------------- Notification Center ----------------
   Opens from the menu-bar clock, like a real Mac: a frosted Tahoe panel
   floating off the right edge (same glass language as the Control Center
   tiles / Photos sidebar card), widgets on top, then notifications
   grouped by app. Notification content is derived from data the
   portfolio already has — the persisted Calendar events, the Mail seed
   inbox, the Messages seed threads, and Rizqi's real Photos albums — so
   it always agrees with what the apps themselves show. Clicking a card
   opens its app; Clear (hover, per group) dismisses the group for the
   session only (store.ncCleared, never persisted). */
/* "15:00" → "3:00 PM" (calendar events store HH:mm strings). */
export function fmtTime12(t) {
  if (!t) return "";
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h)) return String(t);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m || 0).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

/* Relative day label for a YYYY-MM-DD date, macOS-NC style. */
export function mailWhen(iso) {
  const d = dayjs().startOf("day").diff(dayjs(iso).startOf("day"), "day");
  if (d <= 0) return tNow("common.today");
  if (d === 1) return tNow("nc.daysAgo1");
  if (d < 7) return tNow("nc.daysAgo", { d });
  return dayjs(iso).format("MMM D");
}

export function NotificationCenter() {
  const t = useT();
  const s = useStore();
  const ref = useRef(null);
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => { const t = setInterval(() => setNow(dayjs()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (ref.current) gsap.fromTo(ref.current, { x: 56, opacity: 0 }, { x: 0, opacity: 1, duration: 0.32, ease: "power3.out" });
  }, []);
  const openFromNotif = (id) => { s.openApp(id, appById(id)); s.set({ notifCenter: false }); };
  const clearGroup = (appId) => s.set({ ncCleared: [...s.ncCleared, appId] });

  /* ---- Groups, built from the portfolio's real data ---- */
  const groups = [];
  /* Calendar: today's events, else the next upcoming one. */
  const todayKey = now.format("YYYY-MM-DD");
  const todays = s.calendarEvents[todayKey] || [];
  const calItems = [];
  if (todays.length) {
    todays.forEach((ev) => calItems.push({ title: ev.title, body: t("nc.todayAt", { cal: ev.cal, time: fmtTime12(ev.time) }), when: fmtTime12(ev.time) }));
  } else {
    const nextKey = Object.keys(s.calendarEvents).filter((k) => k > todayKey && (s.calendarEvents[k] || []).length).sort()[0];
    if (nextKey) {
      const ev = s.calendarEvents[nextKey][0];
      const when = dayjs(nextKey).diff(dayjs(todayKey), "day") === 1 ? t("common.tomorrow") : dayjs(nextKey).format("ddd");
      calItems.push({ title: ev.title, body: t("nc.dayAt", { cal: ev.cal, when, time: fmtTime12(ev.time) }), when });
    }
  }
  if (calItems.length) groups.push({ appId: "calendar", items: calItems });
  /* Mail: the top two inbox messages from the Mail app's seed data. */
  const mailItems = INITIAL_MAIL.inbox.slice(0, 2).map((m) => ({
    title: m.subject,
    body: (m.body.split("\n").find((l) => l.trim()) || m.from),
    when: mailWhen(m.date),
  }));
  if (mailItems.length) groups.push({ appId: "mail", items: mailItems });
  /* Messages: the latest snippet of the two most recent seed threads. */
  const msgItems = INITIAL_CONVS.slice(0, 2).map((c, i) => ({
    title: c.name,
    body: c.msgs[c.msgs.length - 1]?.t || "",
    when: t("nc.hoursAgo", { h: i === 0 ? 1 : 3 }),
  })).filter((n) => n.body);
  if (msgItems.length) groups.push({ appId: "messages", items: msgItems });
  /* Photos: a "Memories" card from Rizqi's biggest real-photo album. */
  const albumCounts = {};
  PHOTO_ITEMS.forEach((p) => { if (p.src) albumCounts[p.album] = (albumCounts[p.album] || 0) + 1; });
  const topAlbum = Object.entries(albumCounts).sort((a, b) => b[1] - a[1])[0];
  if (topAlbum) groups.push({ appId: "photos", items: [{ title: t("nc.memories"), body: t("nc.photosBody", { album: topAlbum[0], count: topAlbum[1] }), when: t("nc.hoursAgo", { h: 2 }) }] });

  /* Settings → Notifications (persisted prefs.notifAllow) gates whole
     groups on top of the session-only Clear (ncCleared): an app whose
     "Allow notifications" switch is off never appears here. */
  const notifAllow = s.prefs.notifAllow || {};
  const visible = groups.filter((g) => notifAllow[g.appId] !== false && !s.ncCleared.includes(g.appId));
  const tile = "rounded-[22px] bg-white/55 dark:bg-white/[0.08] ring-1 ring-black/[0.04] dark:ring-white/[0.06] shadow backdrop-blur-2xl";

  return (
    <div ref={ref} onClick={stop}
      className="absolute right-2 top-9 z-[9996] w-[min(344px,calc(100vw-16px))] max-h-[calc(100vh-48px)] overflow-y-auto no-scrollbar rounded-[26px] bg-white/60 dark:bg-neutral-900/60 backdrop-blur-2xl ring-1 ring-black/[0.06] dark:ring-white/10 shadow-2xl p-3 text-neutral-800 dark:text-white">
      {/* Widgets — the desktop widget components in compact form; the
          weather tile reads the shared useNgoroWeather() hook via
          WeatherWidget, so it agrees with the desktop + Weather app. */}
      <div className="flex gap-2.5">
        <div className={`${tile} flex-1 h-[150px] grid place-items-center overflow-hidden`}>
          <AnalogClock now={now} />
        </div>
        <div className={`${tile} flex-1 h-[150px] overflow-hidden`}>
          <CalendarWidget now={now} onGlass={s.dark} />
        </div>
      </div>
      <div className="mt-2.5">
        <WeatherWidget glass={tile} onCtx={(e) => e.preventDefault()} />
      </div>

      {/* Notifications, grouped by app */}
      {visible.length > 0 && <div className="mt-4 mb-1 px-1 text-[15px] font-semibold">{t("nc.title")}</div>}
      {visible.map((g) => {
        const app = appById(g.appId);
        return (
          <div key={g.appId} className="group/g relative mt-2">
            {/* Hover Clear — dismisses the whole group for the session */}
            <button onClick={() => clearGroup(g.appId)} aria-label={t("nc.clearAria", { app: app.title })}
              className="absolute -top-1.5 right-1 z-10 flex items-center gap-1 rounded-full bg-neutral-700/70 dark:bg-white/25 text-white text-[11px] font-medium pl-2 pr-2.5 py-[3px] backdrop-blur-md opacity-0 group-hover/g:opacity-100 transition-opacity">
              <X size={11} /> {t("nc.clear")}
            </button>
            <div className="space-y-2">
              {g.items.map((n, i) => (
                <button key={i} onClick={() => openFromNotif(g.appId)}
                  className="block w-full text-left rounded-[20px] bg-white/55 dark:bg-white/[0.08] ring-1 ring-black/[0.04] dark:ring-white/[0.06] shadow px-3 py-2.5 backdrop-blur-2xl hover:bg-white/75 dark:hover:bg-white/[0.13] transition-colors">
                  <div className="flex items-center gap-1.5">
                    <AppIcon app={app} className="w-4 h-4 shrink-0" />
                    <span className="flex-1 text-[11px] font-medium uppercase tracking-wide opacity-55">{app.title}</span>
                    <span className="text-[11px] opacity-50 shrink-0">{n.when}</span>
                  </div>
                  <div className="text-[13px] font-semibold leading-snug mt-1 truncate">{n.title}</div>
                  <div className="text-[12.5px] leading-snug opacity-80 line-clamp-2">{n.body}</div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {visible.length === 0 && <div className="py-8 text-center text-[13px] opacity-50">{t("nc.none")}</div>}
    </div>
  );
}
