"use client";
import { useNgoroWeather, wmoInfo } from "@/lib/weather";
import { useT } from "@/lib/i18n";

export function Weather() {
  const t = useT();
  /* Same live Ngoro data path as the desktop Weather widget (shared hook,
     shared cache): Open-Meteo → wttr.in → static Ngoro snapshot. */
  const wx = useNgoroWeather();
  const info = wmoInfo(wx.code);
  const hourLabel = (h) => {
    if (h === "Now") return t("common.now");
    const hr = Number(h.slice(0, 2));
    return `${hr % 12 === 0 ? 12 : hr % 12} ${hr >= 12 ? "PM" : "AM"}`;
  };
  return (<div className="h-full overflow-y-auto bg-gradient-to-b from-sky-500 to-indigo-600 text-white p-6 text-sm">
    <div className="text-2xl font-semibold">Ngoro, Jombang</div><div className="text-6xl font-thin my-1">{wx.temp}°</div>
    <div className="opacity-90">{t(info.labelKey)} · H:{wx.hi}° L:{wx.lo}°</div>
    <div className="flex gap-4 mt-6 bg-white/15 rounded-2xl p-3 overflow-x-auto">{wx.hourlyFull.map(([h, t, code], i) => { const HIcon = wmoInfo(code).Icon; return (<div key={`${h}-${i}`} className="text-center shrink-0"><div className="text-xs opacity-80">{hourLabel(h)}</div><HIcon className="mx-auto my-1" size={18} /><div className="font-medium">{t}</div></div>); })}</div>
    <div className="mt-4 bg-white/15 rounded-2xl p-3">{wx.daily.map((d) => { const DIcon = wmoInfo(d.code).Icon; return (<div key={d.day} className="flex items-center py-1"><span className="w-16">{d.day === "Today" ? t("common.today") : d.day}</span><DIcon size={15} className="opacity-90" /><span className="flex-1" /><span className="opacity-80">{d.lo}°</span><span className="font-medium ml-3">{d.hi}°</span></div>); })}</div>
    <p className="text-[11px] opacity-70 mt-3">{t("weather.footer")}</p></div>);
}
