"use client";
/* Launchpad overlay. */
import { useState } from "react";
import { useStore } from "@/store/useStore";
import { APPS, appById, AppIcon, storeAppById } from "../apps";
import { useT } from "@/lib/i18n";
import { MC_OPEN, MissionControlIcon } from "./shared";

export function Launchpad() {
  const t = useT();
  const { set, openApp } = useStore();
  const [q, setQ] = useState("");
  const list = APPS.filter((a) => !["aboutmac", "aboutapp"].includes(a.id) && a.title.toLowerCase().includes(q.toLowerCase()));
  /* Apps "installed" from the App Store get Launchpad tiles too (after
     the built-ins). They are NOT in APPS — clicking one opens the App
     Store on that app's product page via a one-shot request. */
  const storeInstalled = useStore((s) => s.storeState.installed);
  const storeTiles = storeInstalled.map((id) => storeAppById(id))
    .filter((a) => a && a.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="absolute inset-0 z-[9995] bg-black/30 backdrop-blur-2xl flex flex-col items-center pt-16" onClick={() => set({ launchpad: false })}>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onClick={(e) => e.stopPropagation()} placeholder={t("common.search")}
        className="w-64 text-center bg-white/20 text-white placeholder-white/60 rounded-lg py-1.5 outline-none ring-1 ring-white/30 mb-10" />
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-x-8 gap-y-7 px-8" onClick={(e) => e.stopPropagation()}>
        {/* Mission Control is an ACTION tile, not an app: it fires the
            overview overlay and never enters APPS, the Dock, the window
            system, APP_INFO or persisted state. */}
        {"mission control".includes(q.toLowerCase()) && (
          <button onClick={() => set(MC_OPEN)} className="flex flex-col items-center gap-1.5 w-16">
            <MissionControlIcon className="w-14 h-14 drop-shadow-lg" />
            <span className="text-white text-xs drop-shadow text-center leading-tight">{t("mc.title")}</span>
          </button>
        )}
        {list.map((a) => (
          <button key={a.id} onClick={() => openApp(a.id, a)} className="flex flex-col items-center gap-1.5 w-16">
            <AppIcon app={a} className="w-14 h-14 drop-shadow-lg" />
            <span className="text-white text-xs drop-shadow">{a.title}</span>
          </button>
        ))}
        {storeTiles.map((a) => (
          <button key={`store-${a.id}`}
            onClick={() => { set({ appStoreRequest: { id: a.id, nonce: Date.now() } }); openApp("appstore", appById("appstore")); }}
            className="flex flex-col items-center gap-1.5 w-16">
            <img src={a.icon} alt="" draggable={false}
              className="w-14 h-14 rounded-[13px] object-cover drop-shadow-lg ring-1 ring-white/25 select-none" />
            <span className="text-white text-xs drop-shadow text-center leading-tight">{a.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
