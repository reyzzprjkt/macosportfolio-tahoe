"use client";
import dayjs from "dayjs";
import {
  Store, Clock,
} from "lucide-react";
import { useStore } from "@/store/useStore";

export const APPS = [
  { id: "finder", title: "Finder", icon: "/icons/finder.svg", color: "bg-gradient-to-b from-sky-400 to-blue-600", w: 1020, h: 640 },
  { id: "safari", title: "Safari", icon: "/icons/safari.svg", color: "bg-gradient-to-b from-cyan-400 to-blue-500", w: 900, h: 580 },
  { id: "mail", title: "Mail", icon: "/icons/mail.svg", color: "bg-gradient-to-b from-blue-400 to-indigo-500", w: 880, h: 540 },
  { id: "photos", title: "Photos", icon: "/icons/photos.svg", color: "bg-gradient-to-b from-amber-300 to-rose-400", w: 900, h: 560 },
  { id: "music", title: "Music", icon: "/icons/music.svg", color: "bg-gradient-to-b from-rose-400 to-red-500", w: 800, h: 540 },
  { id: "terminal", title: "Terminal", icon: "/icons/terminal.svg", color: "bg-gradient-to-b from-neutral-600 to-neutral-900", w: 720, h: 480 },
  { id: "notes", title: "Notes", icon: "/icons/notes.svg", color: "bg-gradient-to-b from-yellow-300 to-amber-400", w: 760, h: 480 },
  { id: "calendar", title: "Calendar", icon: "/icons/calendar.svg", color: "bg-gradient-to-b from-rose-400 to-red-500", w: 840, h: 540 },
  { id: "calculator", title: "Calculator", icon: "/icons/calculator.svg", color: "bg-gradient-to-b from-neutral-500 to-neutral-800", w: 360, h: 480 },
  { id: "weather", title: "Weather", icon: "/icons/weather.svg", color: "bg-gradient-to-b from-sky-400 to-indigo-500", w: 620, h: 480 },
  { id: "maps", title: "Maps", icon: "/icons/maps.svg", color: "bg-gradient-to-b from-emerald-400 to-teal-600", w: 760, h: 520 },
  { id: "resume", title: "Resume", icon: "/icons/resume.svg", color: "bg-gradient-to-b from-slate-400 to-slate-600", w: 700, h: 560 },
  { id: "settings", title: "Settings", icon: "/icons/settings.svg", color: "bg-gradient-to-b from-neutral-400 to-neutral-600", w: 760, h: 580 },
  { id: "aboutapp", title: "About", icon: "/icons/finder.svg", color: "bg-gradient-to-b from-neutral-400 to-neutral-600", w: 300, h: 330, fixed: true, hideTitle: true },
  { id: "clock", title: "Clock", icon: "/icons/clock.svg", color: "bg-gradient-to-b from-neutral-600 to-black", w: 520, h: 420 },
  { id: "appstore", title: "App Store", icon: "/icons/appstore.svg", color: "bg-gradient-to-b from-blue-400 to-blue-600", w: 980, h: 620 },
  { id: "contacts", title: "Contacts", icon: "/icons/contacts.svg", color: "bg-gradient-to-b from-slate-400 to-slate-600", w: 860, h: 520 },
  { id: "reminders", title: "Reminders", icon: "/icons/reminders.svg", color: "bg-gradient-to-b from-orange-400 to-amber-500", w: 720, h: 480 },
  { id: "messages", title: "Messages", icon: "/icons/messages.svg", color: "bg-gradient-to-b from-green-400 to-emerald-500", w: 700, h: 460 },
  { id: "whatsapp", title: "WhatsApp", icon: "/icons/whatsapp.svg", color: "bg-gradient-to-b from-emerald-400 to-green-600", w: 980, h: 620 },
  { id: "telegram", title: "Telegram", icon: "/icons/telegram.svg", color: "bg-gradient-to-b from-sky-400 to-blue-500", w: 980, h: 620 },
  { id: "vscode", title: "VS Code", icon: "/icons/vscode.svg", color: "bg-gradient-to-b from-sky-500 to-blue-700", w: 1040, h: 640 },
  { id: "tv", title: "TV", icon: "/icons/tv.svg", color: "bg-gradient-to-b from-neutral-700 to-black", w: 920, h: 600 },
  { id: "tips", title: "Tips", icon: "/icons/tips.svg", color: "bg-gradient-to-b from-yellow-300 to-amber-500", w: 760, h: 520 },
  { id: "trash", title: "Trash", icon: "/icons/trash.svg", color: "bg-gradient-to-b from-neutral-300 to-neutral-500", w: 560, h: 400 },
];
export const appById = (id) => APPS.find((a) => a.id === id);

/* App icons: MacTahoe icon theme by vinceliuice (GPL-3.0) — plain <img> so the
   project stays static-export friendly. See README "Icon Pack & Credits". */
export const AppIcon = ({ app, className = "" }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={app.icon} alt={app.title} draggable={false} className={className} />
);

export const H = ({ children }) => <h2 className="text-lg font-semibold mb-2">{children}</h2>;
export const open = (id) => { const a = appById(id); useStore.getState().openApp(id, a); };
export const fmtDate = (iso) => (iso ? dayjs(iso).format("MMM D, YYYY") : "—");
export const fileIcon = (node, cls = "w-10 h-10", style) => node.t === "dir"
  ? <img src="/icons/folder.svg" alt="" draggable={false} className={cls} style={style} />
  : node.app
    ? <img src={appById(node.app)?.icon || "/icons/file.svg"} alt="" draggable={false} className={cls} style={style} />
    : node.pdf
      ? <img src="/icons/resume.svg" alt="" draggable={false} className={cls} style={style} />
      : node.kind === "PNG Image"
        ? <img src="/icons/photos.svg" alt="" draggable={false} className={cls} style={style} />
        : <img src="/icons/file.svg" alt="" draggable={false} className={cls} style={style} />;
