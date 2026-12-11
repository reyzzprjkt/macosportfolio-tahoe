"use client";
import { appInfo } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { appById, AppIcon } from "../shared";
import { useT } from "@/lib/i18n";

/* Generic per-app About panel (app id "aboutapp") — what the app-name
   menu's "About ⟨App⟩" opens on real macOS: the app's own icon, name and
   version. The target app comes from the store (aboutAppId), set by the
   menu bar just before opening, so re-opening for another app swaps the
   content in the same window. About This Mac stays in the Apple menu. */
export function AboutAppPanel() {
  const t = useT();
  const aboutAppId = useStore((s) => s.aboutAppId);
  const target = appById(aboutAppId) || appById("finder");
  const info = appInfo(target.id);
  return (
    <div className="h-full flex flex-col items-center px-6 pt-3 pb-4 text-center overflow-auto">
      <AppIcon app={target} className="w-[72px] h-[72px] drop-shadow-md" />
      <h1 className="text-[17px] font-semibold mt-3 leading-tight">{target.title}</h1>
      <p className="text-xs text-neutral-500 dark:text-white/50 mt-1">{t("about.version", { version: info.version, build: info.build })}</p>
      <p className="text-xs text-neutral-500 dark:text-white/50 mt-2.5 leading-relaxed">{info.blurb}</p>
      <p className="mt-auto pt-4 text-[10px] text-neutral-400 dark:text-white/35">{t("about.copyright")}</p>
    </div>
  );
}
