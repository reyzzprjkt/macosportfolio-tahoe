"use client";
import { useRef, useState } from "react";
import {
  Play, Pause, SkipBack, SkipForward,
} from "lucide-react";
import { TRACKS } from "@/constants/data";
import { useStore } from "@/store/useStore";
import TrackArt from "../../TrackArt";
import { useT } from "@/lib/i18n";

/* ================= Music — Apple Music layout + real player bar ================= */
const ALBUMS = TRACKS.map((t, i) => ({ ...t, color: ["from-rose-500 to-red-600", "from-indigo-500 to-purple-600", "from-amber-400 to-orange-600", "from-emerald-400 to-teal-600"][i % 4], secs: Number(t.dur.split(":")[0]) * 60 + Number(t.dur.split(":")[1]) }));
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export function MusicApp() {
  const t = useT();
  /* Playback state is SHARED with the Control Center Now Playing tile: it
     lives in the store (npIndex / npPlaying / npElapsed) and the audio
     engine + position ticker live in src/lib/player.js. So playback can
     be started/paused/skipped from either surface, and closing this
     window no longer stops the music — real macOS behaviour. */
  const idx = useStore((s) => s.npIndex);
  const playing = useStore((s) => s.npPlaying);
  const elapsed = useStore((s) => s.npElapsed);
  const toggle = useStore((s) => s.npToggle);
  const pick = useStore((s) => s.npPick);
  const step = useStore((s) => s.npStep);
  const npSeek = useStore((s) => s.npSeek);
  const [section, setSection] = useState("Listen Now");
  const SECTION_KEYS = { "Listen Now": "music.listenNow", Browse: "music.browse", Radio: "music.radio", "Recently Added": "music.recentlyAdded", Artists: "music.artists", Albums: "music.albums", Songs: "music.songs", Library: "music.library" };
  const sectionLabel = (s) => (SECTION_KEYS[s] ? t(SECTION_KEYS[s]) : s);
  const track = ALBUMS[idx];
  const seekBarRef = useRef(null);
  const seekFromEvent = (e) => {
    const r = seekBarRef.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    npSeek(ratio * track.secs);
  };
  return (
    <div className="flex flex-col h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      <div className="flex flex-1 min-h-0">
        {/* Nav — floating rounded sidebar card, same as Photos/Finder. */}
        <aside className="w-48 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
          <div className="overflow-y-auto p-3 flex-1">
          <div className="flex items-center gap-2 font-semibold text-rose-500 mb-3"><img src="/icons/music.svg" alt="" className="w-5 h-5" draggable={false} /> {t("music.title")}</div>
          {["Listen Now", "Browse", "Radio"].map((s) => (
            <button key={s} onClick={() => setSection(s)} className={`block w-full text-left px-2 py-[6px] rounded-md text-[13px] ${section === s ? "bg-black/10 dark:bg-white/15 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>{sectionLabel(s)}</button>
          ))}
          <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("music.library")}</div>
          {["Recently Added", "Artists", "Albums", "Songs"].map((s) => (
            <button key={s} onClick={() => setSection(s)} className={`block w-full text-left px-2 py-[6px] rounded-md text-[13px] ${section === s ? "bg-black/10 dark:bg-white/15 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>{sectionLabel(s)}</button>
          ))}
          <p className="px-2 pt-4 text-[10px] opacity-40 leading-relaxed">{t("music.demoNote")}</p>
          </div>
        </aside>
        <div className="flex-1 overflow-auto p-5 min-w-0">
          <h2 className="text-xl font-bold mb-1">{sectionLabel(section)}</h2>
          <p className="text-xs opacity-55 mb-4">{section === "Radio" ? t("music.radioSub") : section === "Songs" || section === "Library" ? t("music.librarySub") : t("music.topPicksSub")}</p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {ALBUMS.map((t, i) => (
              <button key={t.title} onClick={() => pick(i)} className="text-left group">
                <div className="aspect-square rounded-xl shadow relative overflow-hidden">
                  <TrackArt index={i} className="absolute inset-0 w-full h-full" />
                  {i === idx && <span className="absolute inset-0 bg-black/25 grid place-items-center text-white">{playing ? <Pause /> : <Play className="ml-0.5" />}</span>}
                </div>
                <div className={`mt-1.5 text-[13px] font-medium truncate ${i === idx ? "text-rose-500" : ""}`}>{t.title}</div>
                <div className="text-xs opacity-55 truncate">{t.artist}</div>
              </button>
            ))}
          </div>
          <h3 className="font-semibold mt-6 mb-2">{t("music.songs")}</h3>
          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
            {ALBUMS.map((t, i) => (
              <button key={t.title} onClick={() => pick(i)} className={`flex items-center gap-3 w-full text-left px-2 py-2 rounded-lg ${i === idx ? "bg-rose-500/10" : "hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"}`}>
                <span className="relative shrink-0">
                  <TrackArt index={i} className="w-8 h-8 rounded-md" />
                  {i === idx && playing && <span className="absolute inset-0 grid place-items-center bg-black/30 rounded-md text-white text-xs">♪</span>}
                </span>
                <span className="flex-1 min-w-0"><span className={`block truncate ${i === idx ? "text-rose-500 font-medium" : ""}`}>{t.title}</span><span className="block text-xs opacity-55 truncate">{t.artist}</span></span>
                <span className="text-xs opacity-50 tabular-nums">{t.dur}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Player bar */}
      <div className="shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.06] backdrop-blur px-4 py-2.5 flex items-center gap-3">
        <TrackArt index={idx} className="w-11 h-11 rounded-lg shadow shrink-0" />
        <div className="w-44 min-w-0 shrink-0"><div className="text-[13px] font-medium truncate">{track.title}</div><div className="text-xs opacity-55 truncate">{track.artist}</div></div>
        <div className="flex items-center gap-3 shrink-0">
          <button onClick={() => step(-1)} className="opacity-80 hover:opacity-100"><SkipBack size={19} /></button>
          <button onClick={toggle} className="opacity-90 hover:opacity-100">{playing ? <Pause size={24} /> : <Play size={24} className="ml-0.5" />}</button>
          <button onClick={() => step(1)} className="opacity-80 hover:opacity-100"><SkipForward size={19} /></button>
        </div>
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <span className="text-[11px] opacity-55 tabular-nums">{fmtTime(elapsed)}</span>
          <div ref={seekBarRef} role="slider" aria-label={t("music.seek")} aria-valuemin={0} aria-valuemax={track.secs} aria-valuenow={Math.round(elapsed)}
            title={t("music.seekHint")}
            onClick={seekFromEvent}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seekFromEvent(e); }}
            onPointerMove={(e) => { if (e.buttons === 1) seekFromEvent(e); }}
            className="flex-1 h-1.5 hover:h-2.5 transition-all bg-black/10 dark:bg-white/15 rounded-full overflow-hidden cursor-pointer touch-none">
            <div className="h-full bg-neutral-500 dark:bg-neutral-300 rounded-full pointer-events-none" style={{ width: `${Math.min(100, (elapsed / track.secs) * 100)}%` }} /></div>
          <span className="text-[11px] opacity-55 tabular-nums">-{fmtTime(Math.max(0, track.secs - elapsed))}</span>
        </div>
      </div>
    </div>
  );
}
