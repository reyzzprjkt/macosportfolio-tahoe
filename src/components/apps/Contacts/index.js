"use client";
import { useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  Cake, Mail, MapPin, NotebookPen, Phone, Plus, Search, Trash2, UserRound, Users,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { CONTACT_COLORS } from "@/store/persisted";
import { useT } from "@/lib/i18n";

/* ================= Contacts — real address book, persisted =================
   Contacts + groups live in the shared store (`contacts` slice, persisted.js)
   and survive reloads like Notes/Reminders. Layout mirrors macOS Contacts:
   floating sidebar card (All Contacts + groups), searchable list in the
   middle, detail card on the right. Add / edit / delete all write back to
   the store. Avatars are initials on a per-contact colour. */
const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const initials = (name) => name.replace(/[()]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
const EMPTY = { name: "", company: "", phone: "", email: "", address: "", birthday: "", notes: "", groupId: "" };

const Avatar = ({ c, size = "w-9 h-9 text-[13px]" }) => (
  <span className={`${size} rounded-full shrink-0 grid place-items-center text-white font-semibold`} style={{ background: c.color || CONTACT_COLORS[0] }}>{initials(c.name)}</span>
);

export function Contacts() {
  const t = useT();
  const data = useStore((s) => s.contacts);
  const setContacts = useStore((s) => s.setContacts);
  const [view, setView] = useState("all"); // all | saved-group:<id>
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState(null); // null | "new" | "edit"
  const [form, setForm] = useState(EMPTY);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { groups, contacts } = data;
  const sorted = useMemo(() => [...contacts].sort((a, b) => a.name.localeCompare(b.name)), [contacts]);
  const inView = view.startsWith("group:") ? sorted.filter((c) => c.groupId === view.slice(6)) : sorted;
  const q = query.trim().toLowerCase();
  const shown = q ? inView.filter((c) => [c.name, c.company, c.phone, c.email].some((v) => (v || "").toLowerCase().includes(q))) : inView;
  const selected = contacts.find((c) => c.id === selectedId) || null;

  const update = (fn) => setContacts(fn(data));
  const pick = (id) => { setSelectedId(id); setMode(null); setConfirmDelete(false); };

  const startNew = () => {
    setForm({ ...EMPTY, groupId: view.startsWith("group:") ? view.slice(6) : "" });
    setMode("new"); setConfirmDelete(false);
  };
  const startEdit = () => {
    if (!selected) return;
    setForm({ name: selected.name, company: selected.company, phone: selected.phone, email: selected.email, address: selected.address, birthday: selected.birthday, notes: selected.notes, groupId: selected.groupId || "" });
    setMode("edit"); setConfirmDelete(false);
  };
  const save = () => {
    const name = form.name.trim();
    if (!name) return;
    const fields = { ...form, name, groupId: form.groupId || null };
    if (mode === "new") {
      const c = { id: uid("contact"), ...fields, color: CONTACT_COLORS[contacts.length % CONTACT_COLORS.length] };
      update((d) => ({ ...d, contacts: [...d.contacts, c] }));
      setSelectedId(c.id);
    } else if (selected) {
      update((d) => ({ ...d, contacts: d.contacts.map((c) => (c.id === selected.id ? { ...c, ...fields } : c)) }));
    }
    setMode(null);
  };
  const remove = () => {
    if (!selected) return;
    update((d) => ({ ...d, contacts: d.contacts.filter((c) => c.id !== selected.id) }));
    setSelectedId(null); setConfirmDelete(false); setMode(null);
  };

  const setF = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const inputCls = "w-full bg-black/[0.04] dark:bg-white/[0.07] rounded-md px-2.5 py-1.5 text-[13px] outline-none placeholder:opacity-40";
  const labelCls = "block text-[11px] font-semibold opacity-50 pt-2.5 pb-1";

  const groupRow = (key, label, icon, n) => (
    <button key={key} onClick={() => { setView(key); setMode(null); }}
      className={`flex w-full items-center gap-2 px-2 py-[6px] rounded-md text-[13px] ${view === key ? "bg-[var(--accent,#0a84ff)]/20 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
      <span className="text-slate-500 dark:text-slate-300">{icon}</span>
      <span className="flex-1 text-left truncate">{label}</span>
      <span className="opacity-40 text-[11px]">{n}</span>
    </button>
  );

  const detailRow = (icon, label, value) => value ? (
    <div className="flex gap-3 py-2 border-b border-black/5 dark:border-white/5">
      <span className="opacity-40 pt-0.5">{icon}</span>
      <div className="min-w-0"><div className="text-[11px] uppercase tracking-wide opacity-40">{label}</div>
        <div className="text-[13px] break-words">{value}</div></div>
    </div>
  ) : null;

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Sidebar — floating rounded card, same as Finder/Mail/Reminders. */}
      <aside className="w-40 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
          {groupRow("all", t("contacts.allContacts"), <Users size={14} />, contacts.length)}
          <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("contacts.groups")}</div>
          {groups.map((g) => groupRow(`group:${g.id}`, g.name, <UserRound size={14} />, contacts.filter((c) => c.groupId === g.id).length))}
        </div>
        <p className="px-3.5 pb-3 text-[10px] leading-snug opacity-40">{t("contacts.savedNote")}</p>
      </aside>

      {/* Contact list */}
      <div className="w-52 shrink-0 flex flex-col border-r border-black/[0.06] dark:border-white/[0.06] max-[760px]:w-44">
        <div className="p-2.5 pb-1.5">
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-md px-2 py-1.5">
            <Search size={13} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("contacts.searchPlaceholder")}
              className="bg-transparent outline-none w-full text-[13px]" />
          </label>
        </div>
        <div className="flex-1 overflow-y-auto px-1.5 pb-1.5">
          {shown.length === 0 && (
            <div className="p-3 text-center opacity-40 text-[12px]">{q ? t("contacts.noResults", { q: query.trim() }) : t("contacts.noContacts")}</div>
          )}
          {shown.map((c) => (
            <button key={c.id} onClick={() => pick(c.id)}
              className={`flex w-full items-center gap-2.5 px-2 py-[7px] rounded-lg text-left ${selectedId === c.id && !mode ? "bg-[var(--accent,#0a84ff)]/15" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
              <Avatar c={c} />
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium leading-tight">{c.name}</span>
                {c.company && <span className="block truncate text-[11px] opacity-50 leading-tight">{c.company}</span>}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between px-3 py-2 border-t border-black/[0.06] dark:border-white/[0.06]">
          <span className="text-[11px] opacity-50">{t("contacts.count", { n: shown.length })}</span>
          <button onClick={startNew} title={t("contacts.newContact")} className="flex items-center gap-1 text-[12px] font-medium text-[#0a84ff] hover:opacity-80">
            <Plus size={13} /> {t("contacts.newContact")}
          </button>
        </div>
      </div>

      {/* Detail / form */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {mode ? (
          <div className="p-5 max-w-md">
            <h2 className="text-lg font-semibold mb-1">{mode === "new" ? t("contacts.newContact") : t("contacts.editContact")}</h2>
            <label className={labelCls}>{t("contacts.name")} *</label>
            <input autoFocus value={form.name} onChange={setF("name")} className={inputCls} placeholder="Jane Appleseed" />
            <label className={labelCls}>{t("contacts.company")}</label>
            <input value={form.company} onChange={setF("company")} className={inputCls} />
            <label className={labelCls}>{t("contacts.phone")}</label>
            <input value={form.phone} onChange={setF("phone")} className={inputCls} />
            <label className={labelCls}>{t("contacts.email")}</label>
            <input value={form.email} onChange={setF("email")} className={inputCls} />
            <label className={labelCls}>{t("contacts.address")}</label>
            <input value={form.address} onChange={setF("address")} className={inputCls} />
            <label className={labelCls}>{t("contacts.birthday")}</label>
            <input type="date" value={form.birthday} onChange={setF("birthday")} className={inputCls} />
            <label className={labelCls}>{t("contacts.group")}</label>
            <select value={form.groupId} onChange={setF("groupId")} className={inputCls}>
              <option value="">{t("contacts.noGroup")}</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <label className={labelCls}>{t("contacts.notes")}</label>
            <textarea value={form.notes} onChange={setF("notes")} rows={3} className={`${inputCls} resize-none`} />
            <div className="flex gap-2 pt-4">
              <button onClick={save} disabled={!form.name.trim()} className="px-3.5 py-1.5 rounded-md bg-[#0a84ff] text-white text-[13px] font-medium disabled:opacity-40">{t("common.done")}</button>
              <button onClick={() => setMode(null)} className="px-3.5 py-1.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[13px]">{t("common.cancel")}</button>
            </div>
          </div>
        ) : selected ? (
          <div className="p-5">
            <div className="flex items-start gap-4">
              <Avatar c={selected} size="w-16 h-16 text-[22px]" />
              <div className="min-w-0 flex-1 pt-1">
                <h2 className="text-xl font-semibold leading-tight break-words">{selected.name}</h2>
                {selected.company && <div className="text-[13px] opacity-60">{selected.company}</div>}
                {selected.id === "contact-me" && <div className="text-[11px] font-medium text-[#0a84ff] mt-0.5">{t("contacts.myCard")}</div>}
                {selected.groupId && <div className="text-[11px] opacity-50 mt-0.5">{groups.find((g) => g.id === selected.groupId)?.name}</div>}
              </div>
              <button onClick={startEdit} className="shrink-0 px-3 py-1.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[13px] font-medium">{t("contacts.editContact")}</button>
            </div>
            <div className="mt-4">
              {detailRow(<Phone size={14} />, t("contacts.phone"), selected.phone)}
              {detailRow(<Mail size={14} />, t("contacts.email"), selected.email)}
              {detailRow(<MapPin size={14} />, t("contacts.address"), selected.address)}
              {detailRow(<Cake size={14} />, t("contacts.birthday"), selected.birthday ? dayjs(selected.birthday).format("MMMM D, YYYY") : "")}
              {detailRow(<NotebookPen size={14} />, t("contacts.notes"), selected.notes)}
            </div>
            {confirmDelete ? (
              <div className="flex items-center gap-2 mt-5">
                <span className="text-[13px] text-red-500">{t("contacts.deleteConfirm")}</span>
                <button onClick={remove} className="px-3 py-1 rounded-md bg-red-500 text-white text-[12px] font-medium">{t("contacts.deleteContact")}</button>
                <button onClick={() => setConfirmDelete(false)} className="px-3 py-1 rounded-md bg-black/[0.06] dark:bg-white/10 text-[12px]">{t("common.cancel")}</button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="flex items-center gap-1.5 mt-5 text-[13px] text-red-500 hover:opacity-80">
                <Trash2 size={13} /> {t("contacts.deleteContact")}
              </button>
            )}
          </div>
        ) : (
          <div className="h-full grid place-items-center p-6 text-center">
            <div>
              <Users size={36} className="mx-auto opacity-25" />
              <div className="mt-2 font-medium opacity-60">{t("contacts.noContactSelected")}</div>
              <div className="text-[12px] opacity-40 mt-0.5">{t("contacts.selectHint")}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
