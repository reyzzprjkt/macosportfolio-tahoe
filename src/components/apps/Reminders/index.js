"use client";
import { useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  Bell, CalendarDays, Check, ChevronDown, ListChecks, Plus, Trash2, X,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";

/* ================= Reminders — real lists, dates, persistence ==============
   Items live in the shared store (persisted.js `reminders` slice) and survive
   reloads like Notes/Calendar. Smart lists mirror macOS: Today (due today or
   overdue), Scheduled (any due date), All, Completed. Custom lists can be
   added; deleting one moves its items into the first list. */
const LIST_COLORS = ["#f59e0b", "#3b82f6", "#22c55e", "#ef4444", "#a855f7", "#ec4899"];
const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function Reminders() {
  const t = useT();
  const reminders = useStore((s) => s.reminders);
  const setReminders = useStore((s) => s.setReminders);
  const [view, setView] = useState("today"); // today | scheduled | all | completed | list:<id>
  const [draft, setDraft] = useState("");
  const [showDone, setShowDone] = useState(false);
  const [newList, setNewList] = useState(false);
  const [listName, setListName] = useState("");

  const { lists, items } = reminders;
  const today = dayjs().format("YYYY-MM-DD");
  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);
  const counts = useMemo(() => ({
    today: open.filter((i) => i.due && i.due <= today).length,
    scheduled: open.filter((i) => i.due).length,
    all: open.length,
    completed: done.length,
  }), [items, today]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeList = view.startsWith("list:") ? lists.find((l) => l.id === view.slice(5)) : null;
  const title = activeList ? activeList.name
    : view === "today" ? t("common.today") : view === "scheduled" ? t("reminders.scheduled")
    : view === "all" ? t("reminders.all") : t("reminders.completed");
  const color = activeList?.color || "#f59e0b";

  let shown = [];
  if (activeList) shown = items.filter((i) => i.listId === activeList.id);
  else if (view === "today") shown = open.filter((i) => i.due && i.due <= today);
  else if (view === "scheduled") shown = open.filter((i) => i.due).sort((a, b) => (a.due || "").localeCompare(b.due || ""));
  else if (view === "all") shown = open;
  else shown = done;
  const visible = view === "completed" ? shown : shown.filter((i) => !i.done);
  const hiddenDone = view !== "completed" ? shown.filter((i) => i.done).length : 0;

  const update = (fn) => setReminders(fn(reminders));
  const toggle = (id) => update((r) => ({ ...r, items: r.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) }));
  const remove = (id) => update((r) => ({ ...r, items: r.items.filter((i) => i.id !== id) }));
  const setDue = (id, due) => update((r) => ({ ...r, items: r.items.map((i) => (i.id === id ? { ...i, due: due || null } : i)) }));
  const clearDone = () => update((r) => ({ ...r, items: r.items.filter((i) => !i.done) }));
  const addItem = () => {
    const t = draft.trim();
    if (!t) return;
    const listId = activeList ? activeList.id : lists[0].id;
    const due = view === "today" ? today : null;
    update((r) => ({ ...r, items: [...r.items, { id: uid("rem"), listId, title: t, done: false, due }] }));
    setDraft("");
  };
  const addList = () => {
    const name = listName.trim();
    if (!name) return;
    const list = { id: uid("list"), name: name.slice(0, 40), color: LIST_COLORS[lists.length % LIST_COLORS.length] };
    update((r) => ({ ...r, lists: [...r.lists, list] }));
    setListName(""); setNewList(false); setView(`list:${list.id}`);
  };
  const deleteList = (id) => {
    if (lists.length <= 1) return;
    const first = lists.find((l) => l.id !== id);
    update((r) => ({
      lists: r.lists.filter((l) => l.id !== id),
      items: r.items.map((i) => (i.listId === id ? { ...i, listId: first.id } : i)),
    }));
    if (view === `list:${id}`) setView("all");
  };

  const dueLabel = (due) => {
    if (!due) return null;
    if (due === today) return t("common.today");
    if (due === dayjs().add(1, "day").format("YYYY-MM-DD")) return t("common.tomorrow");
    if (due < today) return t("reminders.overdue", { date: dayjs(due).format("MMM D") });
    return dayjs(due).format("MMM D, YYYY");
  };

  const smartRow = (key, label, icon, n) => (
    <button key={key} onClick={() => setView(key)}
      className={`flex w-full items-center gap-2 px-2 py-[6px] rounded-md text-[13px] ${view === key ? "bg-orange-500/20 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
      <span className="text-orange-500">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      <span className="opacity-40 text-[11px]">{n}</span>
    </button>
  );

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Sidebar — floating rounded card, same as Notes/Photos/Finder. */}
      <aside className="w-44 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
          {smartRow("today", t("common.today"), <CalendarDays size={14} />, counts.today)}
          {smartRow("scheduled", t("reminders.scheduled"), <Bell size={14} />, counts.scheduled)}
          {smartRow("all", t("reminders.all"), <ListChecks size={14} />, counts.all)}
          {smartRow("completed", t("reminders.completed"), <Check size={14} />, counts.completed)}
          <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("reminders.myLists")}</div>
          {lists.map((l) => (
            <div key={l.id} className={`group flex items-center gap-2 px-2 py-[6px] rounded-md text-[13px] ${view === `list:${l.id}` ? "bg-orange-500/20 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
              <button onClick={() => setView(`list:${l.id}`)} className="flex flex-1 items-center gap-2 min-w-0 text-left">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: l.color }} />
                <span className="flex-1 truncate">{l.name}</span>
                <span className="opacity-40 text-[11px]">{items.filter((i) => i.listId === l.id && !i.done).length}</span>
              </button>
              {lists.length > 1 && (
                <button title={t("reminders.deleteListTitle")} onClick={() => deleteList(l.id)}
                  className="hidden group-hover:block opacity-50 hover:opacity-100 shrink-0"><X size={12} /></button>
              )}
            </div>
          ))}
          {newList ? (
            <div className="flex gap-1 px-1 pt-1">
              <input autoFocus value={listName} onChange={(e) => setListName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addList(); if (e.key === "Escape") setNewList(false); }}
                placeholder={t("reminders.listNamePlaceholder")} className="w-full bg-black/[0.05] dark:bg-white/10 rounded-md px-2 py-1 text-[13px] outline-none" />
              <button onClick={addList} className="text-orange-600 font-medium text-[13px] px-1">{t("reminders.add")}</button>
            </div>
          ) : (
            <button onClick={() => setNewList(true)} className="flex items-center gap-1.5 px-2 py-1.5 text-[13px] text-orange-600 dark:text-orange-400 font-medium">
              <Plus size={13} /> {t("reminders.addList")}
            </button>
          )}
        </div>
      </aside>

      {/* Items */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="px-5 pt-4 pb-2 flex items-baseline gap-2">
          <h2 className="text-xl font-bold" style={{ color }}>{title}</h2>
          <span className="text-xs opacity-50">{t("reminders.remaining", { n: visible.length })}</span>
          {view === "completed" && done.length > 0 && (
            <button onClick={clearDone} className="ml-auto flex items-center gap-1 text-red-500 text-xs px-1"><Trash2 size={12} /> {t("reminders.clearCompleted")}</button>
          )}
        </div>
        <div className="flex-1 overflow-auto px-3 pb-2">
          {visible.length === 0 && <div className="p-4 text-center opacity-40 text-[13px]">{t("reminders.empty")}</div>}
          {visible.map((it) => (
            <div key={it.id} className="group flex items-center gap-3 px-2 py-2 border-b border-black/5 dark:border-white/5">
              <button onClick={() => toggle(it.id)} aria-label={it.done ? t("reminders.markNotDone") : t("reminders.markDone")}
                className={`w-5 h-5 shrink-0 rounded-full border grid place-items-center ${it.done ? "bg-orange-500 border-orange-500 text-white" : "border-neutral-400 hover:border-orange-500"}`}>
                {it.done && <Check size={12} />}
              </button>
              <span className={`flex-1 min-w-0 truncate ${it.done ? "line-through opacity-50" : ""}`}>{it.title}</span>
              {it.due ? (
                <span className={`text-xs shrink-0 ${it.due < today && !it.done ? "text-red-500 font-medium" : "opacity-50"}`}>{dueLabel(it.due)}</span>
              ) : <span className="text-xs opacity-30 shrink-0">{t("reminders.noDate")}</span>}
              <input type="date" value={it.due || ""} onChange={(e) => setDue(it.id, e.target.value)} title={t("reminders.dueDate")}
                className="w-[22px] shrink-0 opacity-0 group-hover:opacity-60 focus:opacity-100 bg-transparent outline-none text-[11px] cursor-pointer" />
              <button onClick={() => remove(it.id)} aria-label={t("reminders.deleteReminder")} className="shrink-0 opacity-0 group-hover:opacity-60 hover:opacity-100 hover:text-red-500"><X size={14} /></button>
            </div>
          ))}
          {hiddenDone > 0 && (
            <button onClick={() => setShowDone(!showDone)} className="flex items-center gap-1 px-2 py-2 text-xs opacity-60 hover:opacity-100">
              <ChevronDown size={13} className={showDone ? "rotate-180" : ""} /> {t("reminders.completedCount", { n: hiddenDone })}
            </button>
          )}
          {showDone && hiddenDone > 0 && shown.filter((i) => i.done).map((it) => (
            <div key={it.id} className="flex items-center gap-3 px-2 py-2 border-b border-black/5 dark:border-white/5 opacity-60">
              <span className="w-5 h-5 shrink-0 rounded-full bg-orange-500 text-white grid place-items-center"><Check size={12} /></span>
              <span className="flex-1 min-w-0 truncate line-through">{it.title}</span>
              <button onClick={() => remove(it.id)} aria-label={t("reminders.deleteReminder")} className="shrink-0 hover:text-red-500"><X size={14} /></button>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.06]">
          <label className="flex items-center gap-2 bg-black/[0.04] dark:bg-white/[0.07] rounded-lg px-3 py-2">
            <Plus size={14} className="opacity-50 shrink-0" />
            <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addItem(); }}
              placeholder={t("reminders.newPlaceholder")} className="bg-transparent outline-none w-full text-[13px]" />
            {draft.trim() && <button onClick={addItem} className="text-orange-600 dark:text-orange-400 text-[13px] font-medium shrink-0">{t("reminders.add")}</button>}
          </label>
          <p className="text-[11px] opacity-40 mt-2 px-1">{t("reminders.savedNote")}</p>
        </div>
      </div>
    </div>
  );
}
