"use client";
/* Lock screen and power overlays (sleep/lock/shutdown). */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import clsx from "clsx";
import { Wifi, Zap, Power } from "lucide-react";
import Avatar from "../Avatar";
import { useStore } from "@/store/useStore";
import { ME } from "@/constants/data";
import { useT, tNow } from "@/lib/i18n";

/* ---------------- Lock screen (macOS Tahoe style) ----------------
   Shown for powerState "locked" (after boot as the login window, Lock
   Screen / Log Out, and on wake from Sleep). The background is the user's
   CURRENT wallpaper, sharp — the
   desktop underneath is untouched, so unlocking returns to it exactly. */
export function LockScreen({ wp, dark, battery, charging, clock }) {
  const t = useT();
  const s = useStore();
  const [pw, setPw] = useState("");
  /* Settings → Lock Screen: with "Show password hints" off, the hint is
     not shown automatically — the "?" button reveals it for this lock. */
  const [hintRevealed, setHintRevealed] = useState(false);
  const showUser = s.prefs.lockShowUser;
  const hintVisible = s.prefs.lockShowHints || hintRevealed;
  const rootRef = useRef(null);
  const groupRef = useRef(null);
  const inputRef = useRef(null);
  const hintRef = useRef(null);
  const level = battery !== null ? battery : 100;
  const bg = dark && wp.cssDark ? wp.cssDark : wp.css;

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    /* Boot lock (power-on login window): appear fully opaque — fading in
       from transparent would let the desktop ghost through right after the
       boot screen. Manual locks keep the fade. Consume the flag either way
       is unnecessary: only boot() sets it, and only this mount reads it. */
    if (s.bootLock) { s.set({ bootLock: false }); return; }
    if (rootRef.current) gsap.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
  }, []);

  const focusField = () => inputRef.current?.focus();
  const submit = (e) => {
    e.preventDefault();
    if (pw.length === 0) {
      /* Wrong-password shake (empty submit), like the real thing. */
      if (groupRef.current) gsap.fromTo(groupRef.current, { x: 0 },
        { duration: 0.45, ease: "power1.inOut", keyframes: [{ x: -11 }, { x: 11 }, { x: -8 }, { x: 8 }, { x: -5 }, { x: 0 }] });
      focusField();
      return;
    }
    /* Any password unlocks: length ≥ 1, value never trimmed — even a
       single space counts. Fade out, desktop state fully preserved. */
    gsap.to(rootRef.current, {
      opacity: 0, duration: 0.35, ease: "power1.out",
      onComplete: () => s.set({ powerState: null }),
    });
  };

  return (
    <div ref={rootRef} className="absolute inset-0 z-[10000] text-white overflow-hidden"
      style={{ background: bg }} onClick={focusField}>
      {/* Top-right status: battery level, Wi-Fi, power (→ Sleep) */}
      <div className="absolute top-0 right-0 flex items-center gap-3.5 px-5 py-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
        <span className="relative inline-block w-[25px] h-[12px] shrink-0" aria-label={t("lock.batteryAria", { level })}>
          <span className="absolute inset-0 rounded-[4px] border border-white/70" />
          <span className={clsx("absolute left-[2px] top-[2px] bottom-[2px] rounded-[2px]", level <= 20 ? "bg-red-400" : "bg-white")} style={{ width: `calc((100% - 4px) * ${level / 100})` }} />
          <span className="absolute -right-[4px] top-1/2 -translate-y-1/2 w-[2px] h-[5px] rounded-r-sm bg-white/70" />
        </span>
        {charging && <Zap size={11} fill="currentColor" className="-ml-2.5" />}
        <Wifi size={16} />
        <button aria-label={t("menu.sleep")} onClick={(e) => { e.stopPropagation(); s.goSleep(); }}
          className="grid place-items-center hover:opacity-75 transition-opacity">
          <Power size={15} />
        </button>
      </div>

      {/* Date + huge clock, top centre */}
      <div className="absolute inset-x-0 top-[8%] flex flex-col items-center pointer-events-none">
        <div className="text-[22px] leading-tight font-semibold text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]">{clock.format("ddd MMM D")}</div>
        <div className="font-bold text-white/90 leading-none tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.25)] tabular-nums"
          style={{ fontSize: "clamp(76px, 8.5vw, 132px)" }}>{clock.format("h:mm")}</div>
      </div>

      {/* Bottom-centre login cluster */}
      <div className="absolute inset-x-0 bottom-[6.5%] flex flex-col items-center">
        <div className="text-[13px] font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] mb-4">{ME.tagline}</div>
        <div ref={groupRef} className="flex flex-col items-center">
          {showUser && (
            <>
              <button aria-label={ME.name} onClick={(e) => { e.stopPropagation(); focusField(); }} className="rounded-full shadow-lg">
                <Avatar size={56} />
              </button>
              <div className="text-[15px] font-semibold mt-2.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">{ME.name}</div>
            </>
          )}
          <form onSubmit={submit} className="flex items-center gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
            <input ref={inputRef} type="password" value={pw} onChange={(e) => setPw(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Escape") setPw(""); }}
              placeholder={t("lock.enterPassword")} aria-label={t("lock.enterPassword")} autoComplete="off"
              className="w-[204px] rounded-full bg-white/25 backdrop-blur-md px-4 py-[7px] text-[13px] text-white placeholder-white/75 shadow-inner outline-none ring-1 ring-white/20 focus:ring-white/50" />
            <button type="button" aria-label={t("lock.passwordHint")}
              onClick={() => {
                focusField();
                setHintRevealed(true);
                /* Re-emphasise the hint line below with a quick pulse. */
                if (hintRef.current) gsap.fromTo(hintRef.current, { scale: 1 }, { scale: 1.14, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.inOut" });
              }}
              className="w-[26px] h-[26px] rounded-full bg-white/25 backdrop-blur-md ring-1 ring-white/20 grid place-items-center text-[13px] font-medium hover:bg-white/35 transition-colors">?</button>
          </form>
          {hintVisible && (
            <div ref={hintRef} className="text-[11px] leading-snug text-center text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] mt-3 max-w-[280px]">
              {t("lock.hint")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Power overlays (Sleep / Lock / Shut Down) ---------------- */
export function PowerOverlay({ wp, dark, battery, charging, clock }) {
  const s = useStore();
  if (!s.powerState) return null;
  if (s.powerState === "off") return (
    <div className="absolute inset-0 z-[10000] bg-black grid place-items-center">
      <button onClick={() => window.location.reload()} aria-label={tNow("lock.powerOn")}
        className="w-14 h-14 rounded-full ring-1 ring-white/25 text-white/40 hover:text-white hover:ring-white/60 grid place-items-center transition">
        <Power size={22} />
      </button>
    </div>
  );
  if (s.powerState === "locked") return <LockScreen wp={wp} dark={dark} battery={battery} charging={charging} clock={clock} />;
  /* sleep: black screen; click or any key wakes — to the lock screen or
     straight to the desktop, per Settings → Lock Screen → Require
     password (see wakeFromSleep in the store) */
  return <div className="absolute inset-0 z-[10000] bg-black cursor-pointer" onClick={() => s.wakeFromSleep()} />;
}
