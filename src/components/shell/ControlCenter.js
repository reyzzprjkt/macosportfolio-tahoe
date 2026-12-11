"use client";
/* Control Center panel. */
import { useState } from "react";
import clsx from "clsx";
import { Wifi, WifiOff, Bluetooth, Moon, Sun, Volume2, Airplay, Play, Pause, SkipBack, SkipForward, Radio, Globe, Calculator, Contrast, Volume1, Camera, Timer, AudioWaveform } from "lucide-react";
import TrackArt from "../TrackArt";
import { useStore } from "@/store/useStore";
import { appById } from "../apps";
import { TRACKS } from "@/constants/data";
import { useT, useLang } from "@/lib/i18n";
import { stop, StageManagerIcon } from "./shared";

/* Control Center — macOS Tahoe floating tiles, geometry taken LITERALLY
   from Rizqi's dimension blueprint: total width 236 (113 + 9.2 + 113),
   every gap 9.2px. Wi-Fi / Focus / Dark Mode / Voice Memo capsules are
   113×52 (rounded-full); ALL round toggles (Bluetooth, AirDrop, Stage
   Manager, Mirroring, utility row) are 52 Ø; Now Playing is exactly
   113×113 with 40×40 artwork; Display / Sound are full-width 236×52
   capsules holding a single slider row (track ≈181×6, thumb 28×18);
   Edit Controls last, small and centered. */
export function ControlCenter() {
  const t = useT();
  const lang = useLang();
  const s = useStore();
  const [volume, setVolume] = useState(60);
  const [mirroring, setMirroring] = useState(false);
  const [flash, setFlash] = useState(false);
  const track = TRACKS[s.npIndex % TRACKS.length];
  const trackSecs = (Number(track.dur.split(":")[0]) * 60 + Number(track.dur.split(":")[1])) || 1;
  const openAndClose = (id) => { s.openApp(id, appById(id)); s.set({ controlCenter: false }); };
  const screenshot = () => { setFlash(true); setTimeout(() => setFlash(false), 320); };

  /* Tahoe: there is NO outer panel — every tile floats on the desktop,
     frosted individually (translucent fill + blur + soft shadow). */
  const tile = "rounded-[22px] backdrop-blur-2xl bg-white/50 ring-1 ring-white/40 shadow-lg dark:bg-neutral-900/55 dark:ring-white/10";
  /* Capsule variant: radius = half the height, like the Wi-Fi / Focus /
     Dark Mode / Voice Memo pills in the reference. */
  const capsule = "rounded-full backdrop-blur-2xl bg-white/50 ring-1 ring-white/40 shadow-lg dark:bg-neutral-900/55 dark:ring-white/10";
  /* Big round toggle like the Bluetooth / AirDrop circles in Tahoe:
     filled solid system blue (#0A84FF) with a white glyph when on —
     like real macOS/iOS Control Center — translucent gray when off.
     Fixed 52×52 — the same diameter as every other round toggle. */
  const BigCircle = ({ on, onClick, icon: I, label }) => (
    <button onClick={onClick} aria-label={label} title={label}
      className={clsx("w-[52px] h-[52px] shrink-0 rounded-full grid place-items-center shadow-lg ring-1 transition-colors",
        on ? "bg-[#0A84FF] ring-white/40 text-white" : "bg-neutral-400/30 dark:bg-white/[0.07] ring-white/30 text-neutral-500 dark:text-neutral-400")}>
      <I size={20} strokeWidth={1.8} />
    </button>
  );
  /* Small circle with a white glyph (Stage Manager / Mirroring row and
     the bottom utility row): solid #0A84FF when on, translucent gray
     otherwise. Diameter = the Focus pill height. */
  const SmallCircle = ({ on, onClick, icon: I, label }) => (
    <button onClick={onClick} aria-label={label} title={label}
      className={clsx("w-[52px] h-[52px] shrink-0 rounded-full grid place-items-center shadow-lg ring-1 backdrop-blur-2xl transition-colors",
        on ? "bg-[#0A84FF] ring-white/40 text-white" : "bg-neutral-500/35 ring-white/30 text-white hover:bg-neutral-500/45")}>
      <I size={18} strokeWidth={1.8} />
    </button>
  );

  return (
    <div className="absolute right-2 top-9 z-[9997] w-[236px] flex flex-col gap-[9.2px] text-neutral-900 dark:text-white" onClick={stop}>
      {flash && <div className="fixed inset-0 z-[10000] bg-white pointer-events-none" />}

      {/* Rows 1–2 (blueprint): left column 113 wide — Wi-Fi capsule
          113×52, then the two 52px circles (52 + 9.2 + 52 ≈ 113);
          Now Playing exactly 113×113 beside it */}
      <div className="flex gap-[9.2px]">
        <div className="w-[113px] shrink-0 flex flex-col gap-[9.2px]">
          <button onClick={() => s.set({ wifi: !s.wifi })}
            className={clsx(capsule, "w-full h-[52px] flex items-center gap-[6px] pl-[5px] pr-1.5 text-left transition-opacity", !s.wifi && "opacity-60")}>
            <span className={clsx("w-[34px] h-[34px] rounded-full grid place-items-center shrink-0 shadow-sm", s.wifi ? "bg-[#0A84FF] text-white" : "bg-neutral-300 text-neutral-500")}>
              {s.wifi ? <Wifi size={16} /> : <WifiOff size={16} />}
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold leading-[1.1] truncate">Wi-Fi</span>
              <span className="block text-[8.5px] opacity-60 leading-[1.15] truncate">{s.wifi ? s.wifiNetwork : t("cc.off")}</span>
            </span>
          </button>
          <div className="flex justify-between">
            <BigCircle on={s.bluetooth} onClick={() => s.set({ bluetooth: !s.bluetooth })} icon={Bluetooth} label={t("cc.bluetooth")} />
            <BigCircle on={s.airdrop} onClick={() => s.set({ airdrop: !s.airdrop })} icon={Radio} label={t("cc.airdrop")} />
          </div>
        </div>

        {/* Now Playing: exactly 113×113 — 40×40 artwork on top,
            title/artist, transport controls pinned to the bottom */}
        <div className={clsx(tile, "rounded-[24px] w-[113px] h-[113px] shrink-0 min-w-0 py-2.5 pl-2.5 pr-1 flex flex-col")}>
          <TrackArt index={s.npIndex % TRACKS.length} className="w-10 h-10 rounded-[10px] shrink-0 shadow-sm" />
          <div className="mt-1.5 text-[10.5px] font-semibold leading-tight truncate">{track.title}</div>
          <div className="text-[9px] opacity-60 leading-tight truncate">{track.artist}</div>
          {/* Progress of the shared playback position (same npElapsed the
              Music app's seek bar shows) — inside the same 113×113 tile. */}
          <div className="mt-auto mb-1.5 h-1 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden" role="progressbar" aria-label={t("cc.playbackProgress")} aria-valuemin={0} aria-valuemax={trackSecs} aria-valuenow={Math.round(s.npElapsed)}>
            <div className="h-full rounded-full bg-neutral-700 dark:bg-white/85" style={{ width: `${Math.min(100, (s.npElapsed / trackSecs) * 100)}%` }} />
          </div>
          <div className="flex items-center justify-between px-0.5">
            <button aria-label={t("cc.prevTrack")} onClick={() => s.npStep(-1)} className="hover:opacity-60"><SkipBack size={14} fill="currentColor" /></button>
            <button aria-label={s.npPlaying ? t("cc.pause") : t("cc.play")} onClick={() => s.npToggle()} className="hover:opacity-60">
              {s.npPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
            </button>
            <button aria-label={t("cc.nextTrack")} onClick={() => s.npStep(1)} className="hover:opacity-60"><SkipForward size={14} fill="currentColor" /></button>
          </div>
        </div>
      </div>

      {/* Row 3 (blueprint): Focus capsule 113×52; beside it a 113×52
          group holding the two 52px Stage Manager / Mirroring circles */}
      <div className="flex gap-[9.2px]">
        <button onClick={() => s.set({ focus: !s.focus })} className={clsx(capsule, "w-[113px] shrink-0 h-[52px] flex items-center gap-[7px] pl-[5px] pr-2 text-left")}>
          <span className={clsx("w-[34px] h-[34px] rounded-full grid place-items-center text-white shrink-0", s.focus ? "bg-[#5E5CE6]" : "bg-neutral-400/80")}><Moon size={15} /></span>
          <span className="text-[11px] font-semibold truncate">{t("cc.focus")}</span>
        </button>
        <div className="w-[113px] shrink-0 flex justify-between">
          {/* Language switch (Rizqi's choice, 2026-12-02): the circle
              immediately right of Focus — formerly the cosmetic Stage
              Manager toggle — now flips the persisted UI language
              en ↔ id, live everywhere. Lit blue while Indonesian is
              active, gray in English. Same 52px geometry as before. */}
          <SmallCircle on={lang === "id"} onClick={() => s.setPref({ lang: lang === "id" ? "en" : "id" })} icon={Globe} label={t("cc.language")} />
          <SmallCircle on={mirroring} onClick={() => setMirroring(!mirroring)} icon={Airplay} label={t("cc.screenMirroring")} />
        </div>
      </div>

      {/* Row 4 (blueprint): Display — full-width 236×52 capsule, one
          row only: small sun, slider (track ≈181×6), big sun */}
      <div className={clsx(capsule, "w-full h-[52px] px-2.5 flex items-center gap-0.5")}>
        <Sun size={13} className="opacity-50 shrink-0" />
        <input type="range" min="40" max="100" value={s.brightness} onChange={(e) => s.set({ brightness: Number(e.target.value) })} className="cc-slider flex-1 min-w-0" aria-label={t("cc.brightness")} />
        <Sun size={18} className="opacity-70 shrink-0" />
      </div>

      {/* Row 5 (blueprint): Sound — full-width 236×52 capsule, one
          row only: low volume, slider, high volume */}
      <div className={clsx(capsule, "w-full h-[52px] px-2.5 flex items-center gap-0.5")}>
        <Volume1 size={14} className="opacity-60 shrink-0" />
        <input type="range" min="0" max="100" value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="cc-slider flex-1 min-w-0" aria-label={t("cc.volume")} />
        <Volume2 size={17} className="opacity-70 shrink-0" />
      </div>

      {/* Row 6 (blueprint): Dark Mode + Voice Memo capsules, 113×52 each */}
      <div className="flex gap-[9.2px]">
        <button onClick={() => s.setPref({ appearanceMode: s.dark ? "light" : "dark" })} className={clsx(capsule, "w-[113px] shrink-0 h-[52px] flex items-center gap-[7px] pl-[5px] pr-2 text-left")}>
          <span className={clsx("w-[34px] h-[34px] rounded-full grid place-items-center text-white shrink-0", s.dark ? "bg-neutral-900 ring-1 ring-white/30" : "bg-neutral-400/70")}><Contrast size={15} /></span>
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold leading-[1.1] truncate">{t("cc.darkMode")}</span>
            <span className="block text-[9px] opacity-60 leading-[1.1]">{s.dark ? t("cc.on") : t("cc.off")}</span>
          </span>
        </button>
        <button onClick={() => openAndClose("music")} className={clsx(capsule, "w-[113px] shrink-0 h-[52px] flex items-center gap-[4px] pl-[5px] pr-1 text-left")}>
          <span className="w-[30px] h-[30px] rounded-full grid place-items-center bg-neutral-400/70 text-white shrink-0"><AudioWaveform size={14} /></span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold leading-[1.1] tracking-[-0.01em] truncate">{t("cc.voiceMemo")}</span>
          </span>
        </button>
      </div>

      {/* Row 7: four utility circles spread across the full width.
          Stage Manager lives here (its original circle beside Focus is
          the language switcher now, Rizqi's choice) — lit blue while
          on, like the real tile. */}
      <div className="flex items-center justify-between">
        <SmallCircle on={s.prefs.stageManager} onClick={() => s.setStageManager(!s.prefs.stageManager)} icon={StageManagerIcon} label={t("cc.stageManager")} />
        <SmallCircle onClick={() => openAndClose("clock")} icon={Timer} label={t("cc.timer")} />
        <SmallCircle onClick={() => openAndClose("calculator")} icon={Calculator} label={t("cc.calculator")} />
        <SmallCircle onClick={screenshot} icon={Camera} label={t("cc.screenshot")} />
      </div>

      {/* Edit Controls: small centered pill */}
      <div className="flex justify-center">
        <span className="h-[26px] px-3 rounded-full backdrop-blur-2xl bg-white/50 ring-1 ring-white/40 shadow-lg dark:bg-neutral-900/55 dark:ring-white/10 flex items-center text-[10px] select-none">{t("cc.editControls")}</span>
      </div>
    </div>
  );
}
