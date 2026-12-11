"use client";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { useT } from "@/lib/i18n";

export function ClockApp() {
  const t = useT();
  const [now, setNow] = useState(dayjs()); const [sw, setSw] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(dayjs()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!run) return; const t = setInterval(() => setSw((s) => s + 1), 1000); return () => clearInterval(t); }, [run]);
  return (<div className="p-6 text-sm text-center"><div className="text-6xl font-thin tabular-nums">{now.format("HH:mm:ss")}</div>
    <div className="opacity-60 mt-1">{now.format("dddd, MMMM D YYYY")} · Ngoro (WIB)</div>
    <div className="mt-8 p-4 rounded-2xl bg-black/5 dark:bg-white/5"><div className="font-medium mb-1">{t("clock.stopwatch")}</div>
      <div className="text-3xl tabular-nums">{String(Math.floor(sw / 60)).padStart(2, "0")}:{String(sw % 60).padStart(2, "0")}</div>
      <div className="flex gap-2 justify-center mt-3"><button onClick={() => setRun(!run)} className="px-4 py-1.5 rounded-full bg-blue-500 text-white">{run ? t("clock.stop") : t("clock.start")}</button>
      <button onClick={() => { setSw(0); setRun(false); }} className="px-4 py-1.5 rounded-full bg-black/10 dark:bg-white/10">{t("clock.reset")}</button></div></div></div>);
}
