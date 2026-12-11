"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  Check, Plus, ChevronLeft, ChevronRight, ChevronDown, LayoutGrid, Images, Heart, Trash2, EyeOff, Lock, Minus, Download, History, Camera, Layers, RectangleHorizontal, Map as MapIcon, Users,
} from "lucide-react";
import { PROJECTS, WALLPAPERS } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { open } from "../shared";
import { useT } from "@/lib/i18n";

/* ================= Photos — Tahoe Library view =================
   Floating rounded sidebar card (same treatment as Settings), a grid of
   rounded thumbnails with real Finder-style filenames underneath, floating
   dark capsule controls (aspect, −/+ zoom, Years/Months/Days grouping).
   Portfolio assets (Monterey, project covers) are generated CSS; Rizqi's
   own photos are real files in public/photos/ referenced via `src` and
   rendered as <img>. Favourites live
   in the persisted store slice `photoFavs` (photo ids), so they survive
   reloads and are cleared by "Reset demo data" like everything else. */
export const PHOTO_ITEMS = [
  { id: "monterey", file: "IMG_2041.HEIC", name: "Monterey", css: WALLPAPERS[0].css, date: "2026-11-20", kind: "photo", album: "Wallpapers", wallpaperId: "monterey" },
  ...PROJECTS.map((p, i) => ({
    id: `project-${i}`, name: `${p.name} Cover`, album: "Projects", kind: "photo",
    file: ["IMG_1987.HEIC", "IMG_1993.HEIC"][i],
    date: ["2026-12-10", "2026-12-11"][i],
    css: p.grad,
  })),
  /* Rizqi's real photos — files in public/photos/ (sent 2026-11-29).
     Display filenames/dates are presentational (WhatsApp strips EXIF);
     the damaged-port shot keeps its real watermark date, 2026-06-08. */
  { id: "rz-01", src: "/photos/rizqi-01.jpg", file: "IMG_2401.HEIC", name: "Tarik Kabel Fiber", date: "2026-11-24", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-02", src: "/photos/rizqi-02.jpg", file: "IMG_2402.HEIC", name: "Naik Tiang ODP", date: "2026-11-10", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-03", src: "/photos/rizqi-03.jpg", file: "IMG_2403.JPG", name: "Kerja di Tiang ODP", date: "2026-11-10", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-04", src: "/photos/rizqi-04.jpg", file: "IMG_2404.HEIC", name: "Di Atas Tiang", date: "2026-10-28", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-05", src: "/photos/rizqi-05.jpg", file: "IMG_2405.JPG", name: "Port ODP Close-Up", date: "2026-10-28", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-06", src: "/photos/rizqi-06.jpg", file: "IMG_2406.HEIC", name: "Lembur Malam", date: "2026-09-19", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-07", src: "/photos/rizqi-07.jpg", file: "IMG_2407.JPG", name: "Siap Berangkat", date: "2026-08-30", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-08", src: "/photos/rizqi-08.jpg", file: "IMG_2408.HEIC", name: "Rehat Sejenak", date: "2026-08-12", kind: "photo", album: "Kerja Lapangan" },
  { id: "rz-09", src: "/photos/rizqi-09.jpg", file: "IMG_2409.JPG", name: "Servis Laptop Acer", date: "2026-07-15", kind: "photo", album: "Servis & Tech" },
  { id: "rz-10", src: "/photos/rizqi-10.jpg", file: "IMG_2410.HEIC", name: "Port Charger Rusak", date: "2026-06-08", kind: "photo", album: "Servis & Tech" },
  { id: "rz-11", src: "/photos/rizqi-11.jpg", file: "IMG_2411.JPG", name: "Komponen SMD", date: "2026-05-21", kind: "photo", album: "Servis & Tech" },
  { id: "rz-12", src: "/photos/rizqi-12.jpg", file: "IMG_2412.JPG", name: "Intel Core i9-11900K", date: "2026-03-14", kind: "photo", album: "Servis & Tech" },
  { id: "rz-13", src: "/photos/rizqi-13.jpg", file: "IMG_2413.HEIC", name: "GeekVape & Crackz", date: "2026-02-08", kind: "photo", album: "Servis & Tech" },
  { id: "rz-14", src: "/photos/rizqi-14.jpg", file: "IMG_2414.JPG", name: "Duo Siamese", date: "2026-11-02", kind: "photo", album: "Pets", people: true },
  { id: "rz-15", src: "/photos/rizqi-15.jpg", file: "IMG_2415.JPG", name: "Meme Kucing Jawa", date: "2026-06-25", kind: "photo", album: "Pets", people: true },
  { id: "rz-16", src: "/photos/rizqi-16.jpg", file: "IMG_2416.HEIC", name: "Kitten Oren 1", date: "2026-11-26", kind: "photo", album: "Pets", people: true },
  { id: "rz-17", src: "/photos/rizqi-17.jpg", file: "IMG_2417.HEIC", name: "Kitten Oren 2", date: "2026-11-26", kind: "photo", album: "Pets", people: true },
  { id: "rz-18", src: "/photos/rizqi-18.jpg", file: "IMG_2418.HEIC", name: "Kitten Oren 3", date: "2026-11-25", kind: "photo", album: "Pets", people: true },
  { id: "rz-19", src: "/photos/rizqi-19.jpg", file: "IMG_2419.HEIC", name: "Merah Putih Ngoro", date: "2026-08-17", kind: "photo", album: "Jombang" },
  { id: "rz-20", src: "/photos/rizqi-20.jpg", file: "IMG_2420.JPG", name: "Ngoro di Malam Hari", date: "2026-10-03", kind: "photo", album: "Jombang" },
  { id: "rz-21", src: "/photos/rizqi-21.jpg", file: "IMG_2421.HEIC", name: "Cuci Truk Kuning", date: "2026-04-18", kind: "photo", album: "Jombang" },
  { id: "rz-22", src: "/photos/rizqi-22.jpg", file: "IMG_2422.HEIC", name: "Selfie Spion — Berhelm", date: "2026-11-15", kind: "photo", album: "Jombang", people: true },
  { id: "rz-23", src: "/photos/rizqi-23.jpg", file: "IMG_2423.JPG", name: "Selfie Spion di Rumah", date: "2026-09-27", kind: "photo", album: "Jombang", people: true },
  { id: "rz-24", src: "/photos/rizqi-24.jpg", file: "IMG_2424.HEIC", name: "Nongkrong Malam", date: "2025-12-31", kind: "photo", album: "Jombang", people: true },
  { id: "rz-25", src: "/photos/rizqi-25.jpg", file: "IMG_2425.JPG", name: "Jalan Pinus Wonosalam", date: "2026-01-11", kind: "photo", album: "Jalan-Jalan", people: true },
  { id: "rz-26", src: "/photos/rizqi-26.jpg", file: "IMG_2426.HEIC", name: "Pantai Berkabut", date: "2025-12-26", kind: "photo", album: "Jalan-Jalan", people: true },
  { id: "rz-27", src: "/photos/rizqi-27.jpg", file: "IMG_2427.JPG", name: "Anime Pink", date: "2026-11-05", kind: "photo", album: "Wallpapers" },
  { id: "rz-28", src: "/photos/rizqi-28.jpg", file: "IMG_2428.HEIC", name: "Gojo Satoru", date: "2026-10-19", kind: "photo", album: "Wallpapers" },
  { id: "rz-29", src: "/photos/rizqi-29.jpg", file: "IMG_2429.PNG", name: "Speedtest 82 Mbps", date: "2026-11-21", kind: "screenshot", album: "Kerja Lapangan" },
  { id: "rz-30", src: "/photos/rizqi-30.jpg", file: "IMG_2430.JPG", name: "Foto Bareng Teman SMA", date: "2026-05-16", kind: "photo", album: "Jombang", people: true },
];
/* Sidebar albums (Screenshots lives under Pinned instead), first-seen order. */
const PHOTO_ALBUMS = (() => {
  const m = new Map();
  for (const p of PHOTO_ITEMS) {
    if (p.album === "Screenshots") continue;
    if (!m.has(p.album)) m.set(p.album, { name: p.album, cover: p.css, coverSrc: p.src, count: 0 });
    m.get(p.album).count++;
  }
  return [...m.values()];
})();
const PHOTO_ZOOMS = [96, 132, 176, 232]; // grid minmax px per zoom step
const PHOTO_MODES = ["Years", "Months", "Days", "All Photos"];
const PHOTO_MODE_KEYS = { Years: "photos.years", Months: "photos.months", Days: "photos.days", "All Photos": "photos.allPhotos" };
/* "May 31 – Jun 6, 2026"-style range label for a set of photos. */
function photoRangeLabel(items) {
  if (!items.length) return "";
  const ds = items.map((p) => dayjs(p.date)).sort((a, b) => a.valueOf() - b.valueOf());
  const a = ds[0], b = ds[ds.length - 1];
  if (a.isSame(b, "day")) return a.format("MMM D, YYYY");
  if (a.isSame(b, "month")) return `${a.format("MMM D")} – ${b.format("D, YYYY")}`;
  if (a.isSame(b, "year")) return `${a.format("MMM D")} – ${b.format("MMM D, YYYY")}`;
  return `${a.format("MMM D, YYYY")} – ${b.format("MMM D, YYYY")}`;
}
export function Photos() {
  const t = useT();
  const set = useStore((s) => s.set);
  const favsArr = useStore((s) => s.photoFavs);
  const favs = useMemo(() => new Set(favsArr || []), [favsArr]);
  const [section, setSection] = useState({ type: "library" });
  const [viewing, setViewing] = useState(null);
  const [sel, setSel] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [mode, setMode] = useState("Years");
  const [modeOpen, setModeOpen] = useState(false);
  const [square, setSquare] = useState(false);
  const toggleFav = (id) => set({ photoFavs: favs.has(id) ? (favsArr || []).filter((x) => x !== id) : [...(favsArr || []), id] });
  const sorted = useMemo(() => [...PHOTO_ITEMS].sort((a, b) => b.date.localeCompare(a.date) || b.file.localeCompare(a.file)), []);
  const go = (s) => { setSection(s); setSel(null); };
  /* One-shot "show this photo" requests from Spotlight: jump to the
     Library and open the photo in the viewer. Consumed once per nonce. */
  const photosRequest = useStore((s) => s.photosRequest);
  const consumedPhotoNonce = useRef(0);
  useEffect(() => {
    if (!photosRequest || photosRequest.nonce === consumedPhotoNonce.current) return;
    consumedPhotoNonce.current = photosRequest.nonce;
    const item = PHOTO_ITEMS.find((p) => p.id === photosRequest.id);
    if (item) { setSection({ type: "library" }); setSel(item.id); setViewing(item); }
    set({ photosRequest: null });
  }, [photosRequest]);

  /* Resolve the current sidebar selection into a titled, filtered view. */
  const view = (() => {
    switch (section.type) {
      case "favorites": return { title: t("photos.favorites"), items: sorted.filter((p) => favs.has(p.id)), empty: { icon: Heart, title: t("photos.noFavoritesTitle"), sub: t("photos.noFavoritesSub") } };
      case "recent": { const it = sorted.slice(0, 8); return { title: t("photos.recentlySaved"), items: it, sub: photoRangeLabel(it) }; }
      case "map": return { title: t("photos.map"), items: sorted, sub: "Jombang, Jawa Timur" };
      case "screenshots": return { title: t("photos.screenshots"), items: sorted.filter((p) => p.kind === "screenshot"), empty: { icon: Camera, title: t("photos.noScreenshotsTitle"), sub: t("photos.noScreenshotsSub") } };
      case "people": return { title: t("photos.peoplePets"), items: sorted.filter((p) => p.people), sub: "Rizqi & Family", empty: { icon: Users, title: t("photos.noPeopleTitle"), sub: t("photos.noPeopleSub") } };
      case "deleted": return { title: t("photos.recentlyDeleted"), items: [], locked: { title: t("photos.deletedLockedTitle"), sub: t("photos.deletedLockedSub") } };
      case "hidden": return { title: t("photos.hidden"), items: [], locked: { title: t("photos.hiddenLockedTitle"), sub: t("photos.hiddenLockedSub") } };
      case "album": { const it = sorted.filter((p) => p.album === section.album); return { title: section.album, items: it, sub: photoRangeLabel(it) }; }
      case "collections": return { title: t("photos.collections"), items: sorted, sub: t("photos.collectionsSub", { albums: PHOTO_ALBUMS.length, count: sorted.length }) };
      case "albums": return { title: t("photos.albums"), items: sorted, sub: t("photos.albumsSub", { albums: PHOTO_ALBUMS.length }) };
      default: return { title: t("photos.library"), items: sorted, sub: photoRangeLabel(sorted) };
    }
  })();
  const items = view.items;

  if (viewing) {
    const p = viewing;
    const list = items.some((x) => x.id === p.id) ? items : sorted;
    const idx = list.findIndex((x) => x.id === p.id);
    const prev = idx > 0 ? list[idx - 1] : null;
    const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    return (
      <div className="flex flex-col h-full text-sm bg-neutral-100 dark:bg-neutral-950">
        <div className="flex items-center gap-2 px-3 py-2 shrink-0">
          <button onClick={() => setViewing(null)} className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[13px]"><ChevronLeft size={15} /> {view.title}</button>
          <div className="flex-1" />
          <button onClick={() => prev && setViewing(prev)} disabled={!prev} title={t("photos.previous")} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"><ChevronLeft size={17} /></button>
          <button onClick={() => next && setViewing(next)} disabled={!next} title={t("photos.next")} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"><ChevronRight size={17} /></button>
          <button onClick={() => toggleFav(p.id)} title={t("photos.favorite")} className={`p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 ${favs.has(p.id) ? "text-rose-500" : "opacity-70"}`}><Heart size={17} fill={favs.has(p.id) ? "currentColor" : "none"} /></button>
          {(p.wallpaperId || p.src) && <button onClick={() => set({ wallpaper: p.wallpaperId || p.src })} className="px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs">{t("photos.setWallpaper")}</button>}
        </div>
        {p.src
          ? <div className="flex-1 min-h-0 m-3 mt-0 rounded-xl shadow-lg overflow-hidden bg-black/85"><img src={p.src} alt={p.name} draggable={false} className="block w-full h-full object-contain" /></div>
          : <div className="flex-1 m-3 mt-0 rounded-xl shadow-lg" style={{ background: p.css }} />}
        <div className="text-center pb-3 shrink-0"><div className="font-medium">{p.name}</div><div className="text-xs opacity-55">{p.file} · {dayjs(p.date).format("MMM D, YYYY")} · {p.album}</div></div>
      </div>
    );
  }

  /* Group the grid by the Years/Months/Days mode (Collections groups by album). */
  const groups = (() => {
    if (section.type === "collections") return PHOTO_ALBUMS.map((a) => ({ label: a.name, items: sorted.filter((p) => p.album === a.name) })).filter((g) => g.items.length);
    if (mode === "All Photos") return [{ label: null, items }];
    const key = (d) => (mode === "Years" ? d.format("YYYY") : mode === "Months" ? d.format("MMMM YYYY") : d.format("MMM D, YYYY"));
    const m = new Map();
    for (const p of items) { const k = key(dayjs(p.date)); if (!m.has(k)) m.set(k, []); m.get(k).push(p); }
    return [...m.entries()].map(([label, gItems]) => ({ label, items: gItems }));
  })();

  /* Every sidebar glyph shares the Library icon's blue (#0A84FF, fixed in
     both light and dark mode, exactly like the Library row itself). */
  const iconBlue = "text-[#0A84FF]";
  const Row = ({ icon: Icon, label, active, onClick, lock, thumb, thumbSrc }) => (
    <button onClick={onClick} className={`flex items-center gap-2.5 w-full text-left px-2 py-[7px] rounded-[10px] text-[13px] transition-colors ${active ? "bg-black/[0.07] dark:bg-white/10 font-medium" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"}`}>
      {thumbSrc
        ? <img src={thumbSrc} alt="" draggable={false} className="w-[22px] h-[22px] rounded-[5px] shrink-0 shadow-sm ring-1 ring-black/10 object-cover" />
        : thumb
        ? <span className="w-[22px] h-[22px] rounded-[5px] shrink-0 shadow-sm ring-1 ring-black/10" style={{ background: thumb }} />
        : <Icon size={17} className={`shrink-0 ${iconBlue}`} />}
      <span className="flex-1 truncate">{label}</span>
      {lock && <Lock size={12} className={`${iconBlue} opacity-60 shrink-0`} />}
    </button>
  );
  const GroupLabel = ({ children }) => <div className="px-2 pt-3.5 pb-1 text-[11px] font-semibold opacity-50">{children}</div>;

  const Thumb = (p) => (
    <div key={p.id} className="min-w-0">
      <div onClick={() => setSel(p.id)} onDoubleClick={() => setViewing(p)} title={t("photos.openHint", { name: p.name })}
        className="relative w-full rounded-[10px] overflow-hidden group shadow-sm cursor-pointer"
        style={{ background: p.css, aspectRatio: square ? "1 / 1" : "4 / 3", boxShadow: sel === p.id ? "0 0 0 2.5px var(--accent, #0A84FF)" : undefined }}>
        {p.src && <img src={p.src} alt={p.name} draggable={false} className="absolute inset-0 w-full h-full object-cover" />}
        <span onClick={(e) => { e.stopPropagation(); toggleFav(p.id); }} title={t("photos.favorite")}
          className={`absolute top-1.5 left-1.5 w-[20px] h-[20px] rounded-full bg-white/85 shadow grid place-items-center transition-opacity ${favs.has(p.id) ? "opacity-100 text-rose-500" : "text-neutral-500 opacity-0 group-hover:opacity-100"}`}>
          <Heart size={11} fill={favs.has(p.id) ? "currentColor" : "none"} />
        </span>
        {p.icloud && <span className="absolute top-1.5 right-1.5 w-[18px] h-[18px] rounded-full bg-white/85 text-neutral-600 grid place-items-center shadow"><Download size={10} /></span>}
        {favs.has(p.id) && <Heart size={14} className="absolute bottom-1.5 left-1.5 text-white drop-shadow-md" fill="currentColor" />}
        {p.kind === "video" && <span className="absolute bottom-1.5 right-1.5 text-[10px] font-medium text-white bg-black/55 rounded px-1 py-px">{p.dur}</span>}
      </div>
      <div className="mt-1 text-[11px] leading-tight text-neutral-500 dark:text-neutral-400 truncate">{p.file}</div>
    </div>
  );

  const capsule = "h-8 rounded-full bg-neutral-800/90 dark:bg-neutral-700/90 text-white shadow-md backdrop-blur flex items-center shrink-0";

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      <aside className="w-[216px] max-[640px]:w-[152px] shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2 flex-1">
          <Row icon={Images} label={t("photos.library")} active={section.type === "library"} onClick={() => go({ type: "library" })} />
          <Row icon={Layers} label={t("photos.collections")} active={section.type === "collections"} onClick={() => go({ type: "collections" })} />
          <GroupLabel>{t("photos.pinned")}</GroupLabel>
          <Row icon={Heart} label={t("photos.favorites")} active={section.type === "favorites"} onClick={() => go({ type: "favorites" })} />
          <Row icon={History} label={t("photos.recentlySaved")} active={section.type === "recent"} onClick={() => go({ type: "recent" })} />
          <Row icon={MapIcon} label={t("photos.map")} active={section.type === "map"} onClick={() => go({ type: "map" })} />
          <Row icon={Camera} label={t("photos.screenshots")} active={section.type === "screenshots"} onClick={() => go({ type: "screenshots" })} />
          <Row icon={Users} label={t("photos.peoplePets")} active={section.type === "people"} onClick={() => go({ type: "people" })} />
          <Row icon={Trash2} label={t("photos.recentlyDeleted")} lock active={section.type === "deleted"} onClick={() => go({ type: "deleted" })} />
          <Row icon={EyeOff} label={t("photos.hidden")} lock active={section.type === "hidden"} onClick={() => go({ type: "hidden" })} />
          <GroupLabel>{t("photos.albums")}</GroupLabel>
          <Row icon={LayoutGrid} label={t("photos.allAlbums")} active={section.type === "albums"} onClick={() => go({ type: "albums" })} />
          {PHOTO_ALBUMS.map((a) => (
            <Row key={a.name} label={a.name} thumb={a.cover} thumbSrc={a.coverSrc} active={section.type === "album" && section.album === a.name} onClick={() => go({ type: "album", album: a.name })} />
          ))}
        </div>
      </aside>

      <div className="flex-1 relative min-w-0 flex flex-col">
        {/* Translucent header — the grid scrolls underneath it. */}
        <div className="absolute inset-x-0 top-0 z-20 flex items-start gap-2.5 px-5 pt-4 pb-3 bg-[#f5f5f7]/75 dark:bg-[#1e1e1e]/75 backdrop-blur-xl">
          <div className="flex-1 min-w-0">
            <h2 className="text-[22px] leading-6 font-bold truncate">{view.title}</h2>
            <div className="text-[13px] opacity-55 truncate">{view.sub || photoRangeLabel(items)}</div>
          </div>
          <button onClick={() => setSquare(!square)} title={t("photos.toggleAspect")} className={`${capsule} px-2.5 hover:bg-neutral-700 dark:hover:bg-neutral-600`}><RectangleHorizontal size={15} /></button>
          <div className={capsule}>
            <button onClick={() => setZoom((z) => Math.max(0, z - 1))} disabled={zoom === 0} title={t("photos.zoomOut")} className="pl-3 pr-2 h-full grid place-items-center disabled:opacity-35"><Minus size={15} /></button>
            <span className="w-px h-4 bg-white/25" />
            <button onClick={() => setZoom((z) => Math.min(PHOTO_ZOOMS.length - 1, z + 1))} disabled={zoom === PHOTO_ZOOMS.length - 1} title={t("photos.zoomIn")} className="pr-3 pl-2 h-full grid place-items-center disabled:opacity-35"><Plus size={15} /></button>
          </div>
          <div className="relative shrink-0">
            <button onClick={() => setModeOpen((o) => !o)} className={`${capsule} px-3 gap-1 text-[13px] font-medium hover:bg-neutral-700 dark:hover:bg-neutral-600`}>{t(PHOTO_MODE_KEYS[mode])}<ChevronDown size={13} /></button>
            {modeOpen && (
              <>
                <button aria-hidden className="fixed inset-0 z-30 cursor-default" onClick={() => setModeOpen(false)} />
                <div className="absolute right-0 top-10 z-40 w-44 rounded-xl bg-white dark:bg-neutral-800 shadow-xl ring-1 ring-black/10 dark:ring-white/10 p-1 text-[13px] text-neutral-800 dark:text-neutral-100">
                  {PHOTO_MODES.map((m) => (
                    <button key={m} onClick={() => { setMode(m); setModeOpen(false); }} className="flex items-center w-full px-2 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-left">
                      <span className="w-5 shrink-0">{mode === m && <Check size={13} />}</span>{t(PHOTO_MODE_KEYS[m])}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-5 pt-[74px]">
          {view.locked ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center gap-1.5 opacity-70">
              <Lock size={34} className="opacity-40 mb-1" />
              <div className="text-[15px] font-semibold">{view.locked.title}</div>
              <p className="text-[13px] opacity-60 max-w-[260px]">{view.locked.sub}</p>
            </div>
          ) : section.type === "albums" ? (
            <div className="grid gap-x-3 gap-y-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${PHOTO_ZOOMS[zoom] + 40}px, 1fr))` }}>
              {PHOTO_ALBUMS.map((a) => (
                <button key={a.name} onClick={() => go({ type: "album", album: a.name })} className="text-left min-w-0 group">
                  <span className="relative block w-full rounded-[12px] overflow-hidden shadow-sm ring-1 ring-black/[0.04] group-hover:shadow-md transition-shadow" style={{ background: a.cover, aspectRatio: "4 / 3" }}>{a.coverSrc && <img src={a.coverSrc} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />}</span>
                  <span className="block mt-1.5 text-[13px] font-medium truncate">{a.name}</span>
                  <span className="block text-[12px] opacity-50">{t("photos.countPhotos", { count: a.count })}</span>
                </button>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center gap-1.5 opacity-70">
              {view.empty && <view.empty.icon size={34} className="opacity-40 mb-1" />}
              <div className="text-[15px] font-semibold">{view.empty ? view.empty.title : t("photos.noPhotos")}</div>
              <p className="text-[13px] opacity-60 max-w-[260px]">{view.empty ? view.empty.sub : t("photos.nothingHere")}</p>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.label || "all"} className="mb-5">
                {g.label && <h3 className="text-[15px] font-semibold mb-2.5">{g.label}</h3>}
                <div className="grid gap-x-2 gap-y-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${PHOTO_ZOOMS[zoom]}px, 1fr))` }}>
                  {g.items.map(Thumb)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
