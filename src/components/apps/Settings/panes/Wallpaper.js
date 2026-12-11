"use client";
import { WALLPAPERS } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { PaneTitle, Note } from "../ui";

export function WallpaperPane() {
  const t = useT();
  const wallpaper = useStore((s) => s.wallpaper);
  const dark = useStore((s) => s.dark);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.wallpaper")}</PaneTitle>
      <div className="grid grid-cols-2 gap-3">
        {WALLPAPERS.map((w) => (
          <button key={w.id} onClick={() => set({ wallpaper: w.id })}
            className={`rounded-xl overflow-hidden ring-2 text-left bg-white dark:bg-white/[0.05] ${wallpaper === w.id ? "ring-blue-500" : "ring-transparent"}`}>
            <div className="h-24" style={{ background: dark && w.cssDark ? w.cssDark : w.css }} />
            <div className="p-2">
              <div className="text-[13px] font-medium">{w.name}</div>
              {w.cssDark && <div className="text-[11px] text-neutral-500 dark:text-white/50">{t("set.wp.dynamic")}</div>}
            </div>
          </button>
        ))}
      </div>
      <Note>{t("set.wp.note")}</Note>
    </div>
  );
}
