import { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning,
} from "lucide-react";

/* ---------------- Shared live weather: Ngoro, Jombang -------------------
   One data path for BOTH the desktop Weather widget and the Weather app,
   so the two always agree. Primary source Open-Meteo (no API key,
   CORS-open, built for static sites); fallback wttr.in; last resort the
   static Ngoro snapshot below so the UI never looks broken. The last good
   result is cached in localStorage for ~30 minutes under a shared key, so
   widget and app share one fetch and reloads don't refetch every time.
   All condition labels are Indonesian, temperatures °C. */

export const NGORO_CITY = "Ngoro, Jombang";
const NGORO_COORDS = { lat: -7.68386, lon: 112.25804 }; // Kecamatan Ngoro, Kab. Jombang — best Open-Meteo geocoding match
export const WX_CACHE_KEY = "ngoro-weather-v1";

/* Static Ngoro snapshot (a typical day) used before the first fetch
   resolves and whenever both live sources are unreachable. The daily rows
   are generated from today's date so the weekday names never go stale. */
const FALLBACK_DAILY_TEMPS = [[24, 32, 3], [24, 32, 2], [24, 33, 1], [23, 32, 2], [24, 33, 3], [24, 32, 1], [23, 31, 2]]; // [lo, hi, WMO code]
function fallbackDaily() {
  return FALLBACK_DAILY_TEMPS.map(([lo, hi, code], i) => ({
    day: i === 0 ? "Today" : dayjs().add(i, "day").format("ddd"),
    lo, hi, code,
  }));
}

export const WX_FALLBACK = {
  temp: 28, code: 3, hi: 32, lo: 24,
  hourly: [["Now", "28°", 3], ["13:00", "30°", 1], ["14:00", "31°", 1], ["15:00", "30°", 2], ["16:00", "29°", 2], ["17:00", "28°", 3]],
  hourlyFull: [["Now", "28°", 3], ["13:00", "30°", 1], ["14:00", "31°", 1], ["15:00", "30°", 2], ["16:00", "29°", 2], ["17:00", "28°", 3], ["18:00", "27°", 3], ["19:00", "27°", 3], ["20:00", "26°", 3], ["21:00", "26°", 3], ["22:00", "25°", 3], ["23:00", "25°", 3]],
  daily: [],
};

/* Fill any missing pieces (older cache entries predate hourlyFull/daily)
   from the static snapshot so consumers can render unconditionally. */
function normWx(d) {
  const base = { ...WX_FALLBACK, daily: fallbackDaily() };
  if (!d || typeof d !== "object") return base;
  return {
    ...base, ...d,
    hourly: Array.isArray(d.hourly) && d.hourly.length ? d.hourly : base.hourly,
    hourlyFull: Array.isArray(d.hourlyFull) && d.hourlyFull.length ? d.hourlyFull : base.hourlyFull,
    daily: Array.isArray(d.daily) && d.daily.length ? d.daily : base.daily,
  };
}

/* Condition labels live in the i18n dictionary (wx.* keys) so the
   widget/app follow the UI language; callers render t(info.labelKey). */
export function wmoInfo(code) {
  if (code === 0) return { labelKey: "wx.clear", Icon: Sun };
  if (code === 1) return { labelKey: "wx.mostlyClear", Icon: CloudSun };
  if (code === 2) return { labelKey: "wx.partlyCloudy", Icon: CloudSun };
  if (code === 3) return { labelKey: "wx.overcast", Icon: Cloud };
  if (code === 45 || code === 48) return { labelKey: "wx.fog", Icon: CloudFog };
  if (code >= 51 && code <= 57) return { labelKey: "wx.drizzle", Icon: CloudDrizzle };
  if (code === 61 || code === 80) return { labelKey: "wx.lightRain", Icon: CloudRain };
  if (code === 63 || code === 65 || code === 66 || code === 67 || code === 81 || code === 82) return { labelKey: "wx.rain", Icon: CloudRain };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { labelKey: "wx.snow", Icon: CloudSnow };
  if (code >= 95) return { labelKey: "wx.thunderstorm", Icon: CloudLightning };
  return { labelKey: "wx.overcast", Icon: Cloud };
}
/* wttr.in speaks WWO weather codes, not WMO — translate the common ones. */
function wwoToWmo(c) {
  const n = parseInt(c, 10);
  if (n === 113) return 0;
  if (n === 116) return 2;
  if (n === 119 || n === 122) return 3;
  if ([143, 248, 260].includes(n)) return 45;
  if ([176, 263, 266].includes(n)) return 51;
  if ([293, 296, 353].includes(n)) return 61;
  if ([299, 302, 305, 308, 356, 359].includes(n)) return 63;
  if ([200, 386, 389, 392, 395].includes(n)) return 95;
  if ([179, 182, 185, 227, 230, 320, 323, 326, 329, 332, 335, 338, 350, 362, 365, 368, 371, 374, 377].includes(n)) return 71;
  return 3;
}
async function fetchOpenMeteo() {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${NGORO_COORDS.lat}&longitude=${NGORO_COORDS.lon}&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FJakarta&forecast_days=7`;
  const r = await fetch(u);
  if (!r.ok) throw new Error("open-meteo failed");
  const j = await r.json();
  const curHour = (j.current.time || "").slice(0, 13);
  let idx = j.hourly.time.findIndex((t) => t.startsWith(curHour));
  if (idx < 0) idx = new Date().getHours();
  const buildHourly = (count) => {
    const out = [];
    for (let k = 0; k < count && idx + k < j.hourly.time.length; k++) {
      const i = idx + k;
      out.push([k === 0 ? "Now" : j.hourly.time[i].slice(11, 16), `${Math.round(j.hourly.temperature_2m[i])}°`, j.hourly.weather_code[i]]);
    }
    return out;
  };
  const daily = (j.daily.time || []).map((d, i) => ({
    day: i === 0 ? "Today" : dayjs(d).format("ddd"),
    lo: Math.round(j.daily.temperature_2m_min[i]),
    hi: Math.round(j.daily.temperature_2m_max[i]),
    code: j.daily.weather_code[i],
  }));
  return {
    temp: Math.round(j.current.temperature_2m), code: j.current.weather_code,
    hi: Math.round(j.daily.temperature_2m_max[0]), lo: Math.round(j.daily.temperature_2m_min[0]),
    hourly: buildHourly(6), hourlyFull: buildHourly(12), daily,
  };
}
async function fetchWttr() {
  const r = await fetch("https://wttr.in/Ngoro,Jombang?format=j1");
  if (!r.ok) throw new Error("wttr failed");
  const j = await r.json();
  const cc = j.current_condition[0];
  const today = j.weather[0];
  const hourly = [["Now", `${Math.round(+cc.temp_C)}°`, wwoToWmo(cc.weatherCode)]];
  const nowH = new Date().getHours();
  for (const h of today.hourly || []) {
    if (hourly.length >= 6) break;
    const hh = Math.floor(parseInt(h.time, 10) / 100);
    if (hh > nowH) hourly.push([`${String(hh).padStart(2, "0")}:00`, `${Math.round(+h.tempC)}°`, wwoToWmo(h.weatherCode)]);
  }
  /* Wider hourly strip for the Weather app: the rest of today plus
     tomorrow, in wttr.in's 3-hour steps. */
  const hourlyFull = [["Now", `${Math.round(+cc.temp_C)}°`, wwoToWmo(cc.weatherCode)]];
  (j.weather || []).forEach((d, di) => {
    for (const h of d.hourly || []) {
      if (hourlyFull.length >= 12) break;
      const hh = Math.floor(parseInt(h.time, 10) / 100);
      if (di === 0 && hh <= nowH) continue;
      hourlyFull.push([`${String(hh).padStart(2, "0")}:00`, `${Math.round(+h.tempC)}°`, wwoToWmo(h.weatherCode)]);
    }
  });
  /* wttr.in's free feed covers 3 days; pad the remaining rows from the
     static snapshot (same dates, generated sequentially) so the app's
     7-day list never comes up short. */
  const daily = (j.weather || []).map((d, i) => {
    const mid = (d.hourly || [])[4] || (d.hourly || [])[0] || {};
    return {
      day: i === 0 ? "Today" : dayjs(d.date).format("ddd"),
      lo: Math.round(+d.mintempC), hi: Math.round(+d.maxtempC),
      code: wwoToWmo(mid.weatherCode || "113"),
    };
  });
  if (daily.length && daily.length < 7) daily.push(...fallbackDaily().slice(daily.length));
  return {
    temp: Math.round(+cc.temp_C), code: wwoToWmo(cc.weatherCode),
    hi: Math.round(+today.maxtempC), lo: Math.round(+today.mintempC),
    hourly, hourlyFull, daily,
  };
}

async function fetchChain() {
  try { return await fetchOpenMeteo(); } catch { try { return await fetchWttr(); } catch { return null; } }
}

/* The one weather hook: instant static snapshot, then the shared cache,
   then a live fetch (Open-Meteo → wttr.in) when the cache is stale. */
export function useNgoroWeather() {
  const [wx, setWx] = useState(() => normWx(null));
  useEffect(() => {
    let alive = true;
    let fresh = false;
    try {
      const raw = localStorage.getItem(WX_CACHE_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        if (c && c.data) { setWx(normWx(c.data)); fresh = Date.now() - c.ts < 30 * 60 * 1000; }
      }
    } catch { /* cache is best-effort */ }
    if (fresh) return undefined;
    (async () => {
      const data = await fetchChain();
      if (data && alive) {
        setWx(normWx(data));
        try { localStorage.setItem(WX_CACHE_KEY, JSON.stringify({ ts: Date.now(), data })); } catch { /* ignore */ }
      }
    })();
    return () => { alive = false; };
  }, []);
  return wx;
}
