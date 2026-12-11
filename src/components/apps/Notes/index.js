"use client";
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  Plus, Search, Trash2,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { open } from "../shared";
import { useT } from "@/lib/i18n";

/* ================= Notes — folders, live list, editor ================= */
export function Notes() {
  const t = useT();
  // Notes live in the shared store and persist across reloads (localStorage).
  const notes = useStore((s) => s.notes);
  const setNotes = useStore((s) => s.setNotes);
  const [folder, setFolder] = useState("All");
  const [selId, setSelId] = useState(1);
  const [q, setQ] = useState("");
  const folders = ["All", ...new Set(notes.map((n) => n.folder))];
  const list = notes.filter((n) => (folder === "All" || n.folder === folder) && n.body.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.updated.localeCompare(a.updated));
  const sel = notes.find((n) => n.id === selId);
  const title = (n) => n.body.split("\n")[0] || t("notes.newNote");
  const snippet = (n) => n.body.split("\n").slice(1).join(" ").trim() || t("notes.noAdditionalText");
  /* One-shot "open this note" requests from Spotlight: show All iCloud
     (so the note can't be hidden by a folder/search filter) and select it.
     Consumed once per nonce, then cleared. */
  const notesRequest = useStore((s) => s.notesRequest);
  const storeSet = useStore((s) => s.set);
  const consumedNoteNonce = useRef(0);
  useEffect(() => {
    if (!notesRequest || notesRequest.nonce === consumedNoteNonce.current) return;
    consumedNoteNonce.current = notesRequest.nonce;
    if (notes.some((n) => n.id === notesRequest.id)) { setFolder("All"); setQ(""); setSelId(notesRequest.id); }
    storeSet({ notesRequest: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notesRequest]);
  const add = () => { const n = { id: Date.now(), folder: folder === "All" ? "Notes" : folder, body: "", updated: dayjs().format("YYYY-MM-DD") }; setNotes([n, ...notes]); setSelId(n.id); };
  const del = () => { if (!sel) return; const rest = notes.filter((n) => n.id !== sel.id); setNotes(rest); setSelId(rest[0]?.id); };
  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Folders — floating rounded sidebar card, same as Photos/Finder. */}
      <aside className="w-40 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
        <div className="px-2 pt-1 pb-1 text-[11px] font-semibold opacity-50">iCloud</div>
        {folders.map((f) => (
          <button key={f} onClick={() => setFolder(f)} className={`flex w-full text-left px-2 py-[6px] rounded-md text-[13px] ${folder === f ? "bg-amber-400/40 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <span className="flex-1">{f === "All" ? t("notes.allIcloud") : f}</span><span className="opacity-40 text-[11px]">{f === "All" ? notes.length : notes.filter((n) => n.folder === f).length}</span>
          </button>
        ))}
        </div>
      </aside>
      <div className="w-60 shrink-0 border-r border-black/[0.07] dark:border-white/[0.07] flex flex-col">
        <label className="flex items-center gap-1.5 m-2 bg-black/[0.05] dark:bg-white/10 rounded-lg px-2.5 py-1.5">
          <Search size={13} className="opacity-50" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("common.search")} className="bg-transparent outline-none w-full text-[13px]" />
        </label>
        <div className="flex-1 overflow-auto px-2 pb-2 space-y-1">
          {list.map((n) => (
            <button key={n.id} onClick={() => setSelId(n.id)} className={`block w-full text-left p-2.5 rounded-xl ${selId === n.id ? "bg-amber-400/30 ring-1 ring-amber-400/60" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"}`}>
              <div className="font-semibold text-[13px] truncate">{title(n)}</div>
              <div className="text-xs opacity-60 truncate"><span className="mr-1.5">{dayjs(n.updated).format("M/D/YY")}</span>{snippet(n)}</div>
              <div className="text-[11px] opacity-40 mt-0.5">📁 {n.folder}</div>
            </button>
          ))}
          {list.length === 0 && <div className="p-3 text-center opacity-50">{t("notes.noNotes")}</div>}
        </div>
        <div className="flex gap-2 p-2 border-t border-black/[0.06] dark:border-white/[0.06]">
          <button onClick={add} className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-[13px] font-medium px-1"><Plus size={14} /> {t("notes.new")}</button>
          <button onClick={del} disabled={!sel} className="flex items-center gap-1 text-red-500 text-[13px] px-1 disabled:opacity-30"><Trash2 size={13} /> {t("notes.delete")}</button>
        </div>
      </div>
      <div className="flex-1 min-w-0 p-5 overflow-auto">
        {sel ? (<>
          <div className="text-center text-[11px] opacity-45 mb-3">{dayjs(sel.updated).format("MMMM D, YYYY [at] h:mm A")}</div>
          <textarea autoFocus value={sel.body} onChange={(e) => setNotes(notes.map((n) => (n.id === sel.id ? { ...n, body: e.target.value, updated: dayjs().format("YYYY-MM-DD") } : n)))}
            className="w-full h-[85%] bg-transparent outline-none resize-none text-[14px] leading-relaxed" placeholder={t("notes.editorPlaceholder")} />
        </>) : <div className="h-full grid place-items-center opacity-40">{t("notes.noNoteSelected")}</div>}
      </div>
    </div>
  );
}
