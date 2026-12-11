"use client";
import { useState } from "react";
import dayjs from "dayjs";
import {
  ChevronLeft, ChevronRight, Trash2, Pencil, Home,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";

/* ================= Calendar — real month, clickable days, add events ================= */
const CAL_DEFS = [["Home", "#ff9500"], ["Work", "#0a84ff"], ["Clients", "#28c840"]];
export function CalendarApp() {
  const t = useT();
  const [monthOff, setMonthOff] = useState(0);
  const [selected, setSelected] = useState(dayjs().format("YYYY-MM-DD"));
  const [hidden, setHidden] = useState(() => new Set());
  const [newTitle, setNewTitle] = useState("");
  const [editing, setEditing] = useState(null); // {idx, title, time, cal} into events[selected]
  // Events live in the shared store and persist across reloads (localStorage).
  const events = useStore((s) => s.calendarEvents);
  const setEvents = useStore((s) => s.setCalendarEvents);
  const base = dayjs().add(monthOff, "month");
  const start = base.startOf("month"); const first = start.day(); const days = start.daysInMonth();
  const cells = [...Array(first).fill(null), ...Array(days).fill(0).map((_, i) => i + 1)];
  const dayKey = (d) => start.date(d).format("YYYY-MM-DD");
  const visible = (ev) => CAL_DEFS.filter(([n]) => !hidden.has(n)).map(([n]) => n).includes(ev.cal);
  const dayEvents = (events[selected] || []).filter(visible);
  const calColor = (name) => CAL_DEFS.find(([n]) => n === name)?.[1] || "#999";
  const addEvent = () => {
    if (!newTitle.trim()) return;
    setEvents((ev) => ({ ...ev, [selected]: [...(ev[selected] || []), { title: newTitle.trim(), time: "12:00", cal: "Home" }] }));
    setNewTitle("");
  };
  const saveEdit = () => {
    if (!editing || !editing.title.trim()) return;
    setEvents((ev) => ({ ...ev, [selected]: (ev[selected] || []).map((x, i) => (i === editing.idx ? { title: editing.title.trim(), time: editing.time || "12:00", cal: editing.cal } : x)) }));
    setEditing(null);
  };
  const deleteEvent = (idx) => {
    setEvents((ev) => ({ ...ev, [selected]: (ev[selected] || []).filter((_, i) => i !== idx) }));
    setEditing(null);
  };
  const miniCells = cells;
  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Mini month + Calendars — floating rounded sidebar card, same as Photos/Finder. */}
      <aside className="w-52 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-3 flex-1">
        <div className="text-rose-500 font-semibold text-sm">{base.format("MMMM")}</div>
        <div className="text-xl font-bold mb-2">{base.format("YYYY")}</div>
        <div className="grid grid-cols-7 gap-[2px] text-center text-[10px]">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="opacity-45 py-0.5">{dayjs().day(i).format("dd")[0]}</div>)}
          {miniCells.map((d, i) => <div key={i} className={`py-[3px] rounded-full ${d && dayKey(d) === selected ? "bg-rose-500 text-white font-bold" : d === dayjs().date() && monthOff === 0 ? "text-rose-500 font-bold" : "opacity-80"}`}>{d || ""}</div>)}
        </div>
        <div className="pt-4 pb-1 text-[11px] font-semibold opacity-50">{t("calendar.calendars")}</div>
        {CAL_DEFS.map(([name, hex]) => (
          <label key={name} className="flex items-center gap-2 py-1 cursor-pointer text-[13px]">
            <input type="checkbox" checked={!hidden.has(name)} onChange={() => setHidden((h) => { const n = new Set(h); n.has(name) ? n.delete(name) : n.add(name); return n; })} className="accent-rose-500" />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: hex }} />{t("calendar.cal" + name)}
          </label>
        ))}
        <p className="pt-4 text-[10px] opacity-40 leading-relaxed">{t("calendar.hint")}</p>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0 p-4 overflow-auto">
        <div className="flex items-center gap-2 mb-3">
          <div className="text-xl font-bold flex-1">{base.format("MMMM YYYY")}</div>
          <button onClick={() => setMonthOff(monthOff - 1)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"><ChevronLeft size={16} /></button>
          <button onClick={() => { setMonthOff(0); setSelected(dayjs().format("YYYY-MM-DD")); setEditing(null); }} className="px-2.5 py-1 rounded-lg ring-1 ring-black/15 dark:ring-white/20 text-xs">{t("common.today")}</button>
          <button onClick={() => setMonthOff(monthOff + 1)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"><ChevronRight size={16} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="text-[11px] opacity-50 py-1">{dayjs().day(i).format("ddd")}</div>)}
          {cells.map((d, i) => {
            if (!d) return <div key={i} />;
            const k = dayKey(d); const evs = (events[k] || []).filter(visible);
            const isToday = k === dayjs().format("YYYY-MM-DD");
            return (
              <button key={i} onClick={() => { setSelected(k); setEditing(null); }} className={`min-h-14 rounded-xl p-1 text-left align-top ring-1 ${k === selected ? "ring-rose-500 bg-rose-500/[0.07]" : "ring-black/[0.05] dark:ring-white/[0.06] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"}`}>
                <span className={`inline-grid place-items-center w-6 h-6 rounded-full text-[13px] ${isToday ? "bg-rose-500 text-white font-bold" : ""}`}>{d}</span>
                {evs.slice(0, 2).map((ev, j) => <span key={j} className="block truncate text-[10px] mt-0.5 px-1 rounded text-white" style={{ background: calColor(ev.cal) }}>{ev.title}</span>)}
                {evs.length > 2 && <span className="block text-[10px] opacity-50 px-1">{t("calendar.more", { n: evs.length - 2 })}</span>}
              </button>
            );
          })}
        </div>
        <div className="mt-4 p-3 rounded-xl bg-black/[0.04] dark:bg-white/[0.05]">
          <div className="font-medium text-[13px]">{dayjs(selected).format("dddd, MMMM D")}</div>
          {dayEvents.length === 0 && <div className="opacity-55 text-[13px] mt-1">{t("calendar.noEvents")}</div>}
          {(events[selected] || []).map((ev, i) => {
            if (!visible(ev)) return null;
            if (editing?.idx === i) {
              return (
                <div key={i} className="mt-2 p-2 rounded-lg bg-white/70 dark:bg-white/10 flex flex-col gap-2">
                  <input autoFocus value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="bg-transparent outline-none text-[13px] font-medium" placeholder={t("calendar.eventTitlePlaceholder")} />
                  <div className="flex items-center gap-2">
                    <input type="time" value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })} className="bg-transparent outline-none text-[13px] tabular-nums" />
                    <select value={editing.cal} onChange={(e) => setEditing({ ...editing, cal: e.target.value })} className="bg-transparent outline-none text-[13px]">
                      {CAL_DEFS.map(([n]) => <option key={n} value={n}>{t("calendar.cal" + n)}</option>)}
                    </select>
                    <div className="flex-1" />
                    <button onClick={saveEdit} className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs">{t("calendar.save")}</button>
                    <button onClick={() => setEditing(null)} className="px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/10 text-xs">{t("common.cancel")}</button>
                    <button onClick={() => deleteEvent(i)} title={t("calendar.deleteEvent")} className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-500"><Trash2 size={14} /></button>
                  </div>
                </div>
              );
            }
            return (
              <div key={i} className="group flex items-center gap-2 mt-1.5 text-[13px]">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: calColor(ev.cal) }} />
                <span className="opacity-60 tabular-nums">{ev.time}</span>
                <span className="flex-1 truncate">{ev.title}</span>
                <button onClick={() => setEditing({ idx: i, title: ev.title, time: ev.time, cal: ev.cal })} title={t("calendar.editEvent")} className="p-1 rounded-md opacity-0 group-hover:opacity-70 hover:!opacity-100 hover:bg-black/5 dark:hover:bg-white/10"><Pencil size={13} /></button>
                <button onClick={() => deleteEvent(i)} title={t("calendar.deleteEvent")} className="p-1 rounded-md opacity-0 group-hover:opacity-70 hover:!opacity-100 hover:bg-red-500/15 text-red-500"><Trash2 size={13} /></button>
              </div>
            );
          })}
          <form className="flex gap-2 mt-3" onSubmit={(e) => { e.preventDefault(); addEvent(); }}>
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t("calendar.newEventPlaceholder", { date: dayjs(selected).format("MMM D") })} className="flex-1 bg-white/70 dark:bg-white/10 rounded-lg px-3 py-1.5 outline-none text-[13px]" />
            <button className="px-3 py-1.5 rounded-lg bg-rose-500 text-white text-[13px]">{t("calendar.add")}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
