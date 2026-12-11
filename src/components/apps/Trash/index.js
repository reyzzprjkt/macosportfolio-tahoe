"use client";
import { useStore } from "@/store/useStore";
import { H } from "../shared";
import { useT } from "@/lib/i18n";

export function Trash() {
  const t = useT();
  const { trashItems, emptyTrash } = useStore();
  return (<div className="p-5 text-sm"><div className="flex justify-between items-center"><H>{t("trash.title")}</H>
    {trashItems.length > 0 && <button onClick={emptyTrash} className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs">{t("trash.emptyTrash")}</button>}</div>
    {trashItems.length === 0 ? <div className="text-center py-10 opacity-50"><img src="/icons/trash.svg" alt={t("trash.title")} className="w-12 h-12 mx-auto mb-2" draggable={false} />{t("trash.empty")}</div>
      : trashItems.map((t) => <div key={t.id} className="flex items-center gap-2 py-2 border-b border-black/5 dark:border-white/5"><img src={t.node?.t === "dir" ? "/icons/folder.svg" : "/icons/file.svg"} alt="" className="w-5 h-5" draggable={false} />{t.name}</div>)}
    <p className="text-xs opacity-50 mt-3">{t("trash.tipA")}<code>rm</code>{t("trash.tipB")}</p></div>);
}

/* ================= Simple-but-real apps ================= */
