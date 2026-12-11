"use client";
import { useEffect, useRef, useState } from "react";
import {
  Plus, Search, X, Star, Wifi, Share, Globe, Home, Pin, Route, BookOpen, MapPin, TrainFront, Hospital, MoonStar, Trees, Droplets, Mountain, Store, Sprout, Building2, Landmark, Navigation, Compass, Phone, ThumbsUp, Ellipsis, CreditCard, Users, Car, Clock,
} from "lucide-react";
import Avatar from "../../Avatar";
import { useT, tNow } from "@/lib/i18n";
import "leaflet/dist/leaflet.css";

/* ================= Maps — Ngoro / Jombang (Rizqi's home turf) ============
   Sidebar (Library + Recents) + floating place card over a REAL map:
   Leaflet + OpenStreetMap tiles, verified lat/lon per place (Nominatim),
   and real driving routes from OSRM (router.project-osrm.org) drawn from
   Home (Ngoro) to the selected place. Falls back to a straight dashed
   "estimasi" line when OSRM is unreachable. ============================= */
const MAP_PLACES = [
  { id: "home", name: "Home", cat: "Rumah", area: "Ngoro, Jombang", sub: "Lokasi Saya · Ngoro", color: "#0A84FF", Icon: Home, lat: -7.68386, lon: 112.25804,
    rating: "5.0", reviews: "1", price: "—", hours: "24 Jam",
    photos: ["from-sky-300 to-blue-500", "from-amber-200 to-orange-400"],
    about: "Rumah sekaligus studio kerja Rizqi di Kecamatan Ngoro, Kabupaten Jombang. Dari sini semua proyek freelance dikerjakan — termasuk macOS portofolio yang sedang kamu buka ini.",
    review: { text: "Tempat paling produktif di Ngoro. Kopi selalu tersedia.", by: "Rizqi" },
    good: [[Wifi, "Wi-Fi Fiber 50 Mbps"], [Car, "Parkir Motor & Mobil"], [Clock, "Buka 24 Jam"]] },
  { id: "kantor", name: "Kecamatan Ngoro", cat: "Kantor Kecamatan", area: "Ngoro, Jombang", sub: "Ngoro, Jombang", color: "#8E5BD6", Icon: Landmark, lat: -7.6922673, lon: 112.2716571,
    rating: "4.3", reviews: "128", price: "Gratis", hours: "07.30–14.00",
    photos: ["from-slate-300 to-slate-500", "from-indigo-300 to-indigo-500"],
    about: "Kantor Kecamatan Ngoro — pusat layanan administrasi untuk desa-desa di wilayah Ngoro, dari urusan KTP sampai perizinan usaha.",
    review: { text: "Pelayanannya makin cepat, petugasnya ramah.", by: "Warga Ngoro" },
    good: [[Clock, "Senin–Jumat"], [Car, "Parkir Tersedia"], [Users, "Ramah Keluarga"]] },
  { id: "alun", name: "Alun-Alun Jombang", cat: "Alun-Alun", area: "Jombang", sub: "Kota Jombang", color: "#34A853", Icon: Trees, lat: -7.5571786, lon: 112.2334209,
    rating: "4.6", reviews: "2.314", price: "Gratis", hours: "24 Jam",
    photos: ["from-lime-300 to-green-500", "from-sky-300 to-cyan-500"],
    about: "Lapangan kota di jantung Kabupaten Jombang, diapit Masjid Agung Baitul Mukminin dan Pendopo Kabupaten. Ramai tiap sore, dan jadi lokasi car free day setiap Minggu pagi.",
    review: { text: "Sore hari enak buat jogging, kuliner di sekelilingnya lengkap.", by: "Pengunjung" },
    good: [[Users, "Cocok untuk Keluarga"], [Car, "Parkir Luas"], [CreditCard, "Banyak Kuliner UMKM"]] },
  { id: "ringin", name: "Ringin Contong", cat: "Menara Air · Landmark", area: "Jombang", sub: "Kota Jombang", color: "#12A5B4", Icon: Droplets, lat: -7.5384517, lon: 112.2379869,
    rating: "4.5", reviews: "986", price: "Gratis", hours: "24 Jam",
    photos: ["from-teal-300 to-teal-600", "from-cyan-200 to-sky-400"],
    about: "Menara air peninggalan Belanda dari era 1920-an yang jadi ikon Kota Jombang. Namanya diambil dari pohon beringin (ringin) besar yang dulu menaungi kawasan ini.",
    review: { text: "Spot foto wajib kalau lagi main ke Jombang kota.", by: "Fotografer Lokal" },
    good: [[Users, "Cocok untuk Keluarga"], [Clock, "Bisa Dikunjungi Kapan Saja"], [Car, "Parkir di Tepi Jalan"]] },
  { id: "tebuireng", name: "Makam Gus Dur · Tebuireng", cat: "Wisata Religi", area: "Diwek, Jombang", sub: "Tebuireng, Diwek", color: "#1E8E5A", Icon: MoonStar, lat: -7.6080571, lon: 112.2363791,
    rating: "4.9", reviews: "12.480", price: "Gratis", hours: "24 Jam",
    photos: ["from-emerald-300 to-emerald-600", "from-green-200 to-teal-400"],
    about: "Kompleks Pondok Pesantren Tebuireng yang didirikan KH. Hasyim Asy'ari. Di sini dimakamkan beliau dan KH. Abdurrahman Wahid (Gus Dur), Presiden ke-4 RI — diziarahi peziarah dari seluruh Indonesia.",
    review: { text: "Suasananya tenang dan khidmat. Museum Islam Indonesia di sebelahnya juga wajib mampir.", by: "Peziarah" },
    good: [[Users, "Cocok untuk Keluarga"], [Car, "Parkir Bus & Mobil"], [BookOpen, "Museum Islam Indonesia"]] },
  { id: "stasiun", name: "Stasiun Jombang", cat: "Stasiun Kereta Api", area: "Jombang", sub: "Kota Jombang", color: "#F07D18", Icon: TrainFront, lat: -7.5580145, lon: 112.2332659,
    rating: "4.4", reviews: "1.702", price: "Rp •", hours: "04.00–23.00",
    photos: ["from-orange-300 to-orange-500", "from-amber-200 to-yellow-400"],
    about: "Stasiun utama di jalur selatan Jawa — pemberhentian kereta api jarak jauh jurusan Surabaya, Yogyakarta, sampai Jakarta. Titik berangkat Rizqi kalau ada urusan ke luar kota.",
    review: { text: "Stasiunnya bersih, kereta berangkat tepat waktu.", by: "Penumpang KA" },
    good: [[Wifi, "Wi-Fi Gratis"], [Car, "Parkir Inap Tersedia"], [CreditCard, "Menerima QRIS & Kartu"]] },
  { id: "rsud", name: "RSUD Jombang", cat: "Rumah Sakit", area: "Jombang", sub: "Kota Jombang", color: "#E5484D", Icon: Hospital, lat: -7.5500944, lon: 112.2373322,
    rating: "4.2", reviews: "3.915", price: "Rp ••", hours: "IGD 24 Jam",
    photos: ["from-rose-200 to-rose-400", "from-red-300 to-red-500"],
    about: "Rumah Sakit Umum Daerah Kabupaten Jombang — rumah sakit rujukan utama untuk wilayah Jombang dan sekitarnya, dengan IGD yang siaga 24 jam.",
    review: { text: "IGD-nya sigap, dokternya komunikatif.", by: "Pasien" },
    good: [[Clock, "IGD 24 Jam"], [Car, "Parkir Luas"], [CreditCard, "BPJS & Asuransi"]] },
  { id: "mojoagung", name: "Mojoagung", cat: "Kecamatan", area: "Mojoagung, Jombang", sub: "Gerbang Timur Jombang", color: "#D9930D", Icon: Store, lat: -7.5699054, lon: 112.344923,
    rating: "4.3", reviews: "764", price: "Rp •", hours: "24 Jam",
    photos: ["from-amber-300 to-orange-500", "from-yellow-200 to-amber-400"],
    about: "Kecamatan di jalur utama Jombang–Mojokerto. Persimpangan ramai tempat Rizqi biasa mampir isi bensin dan jajan sebelum lanjut ke Mojokerto atau Surabaya.",
    review: { text: "Kuliner malamnya ramai, sate dan baksonya enak.", by: "Pengendara" },
    good: [[Car, "SPBU & Rest Area Mini"], [CreditCard, "Menerima QRIS"], [Clock, "Ramai 24 Jam"]] },
  { id: "wonosalam", name: "Wonosalam", cat: "Wisata Alam", area: "Wonosalam, Jombang", sub: "Lereng Anjasmoro", color: "#2F7D32", Icon: Mountain, lat: -7.7089248, lon: 112.3708668,
    rating: "4.7", reviews: "1.208", price: "Rp •", hours: "07.00–17.00",
    photos: ["from-green-400 to-emerald-700", "from-lime-300 to-green-500"],
    about: "Kecamatan di lereng Gunung Anjasmoro — udaranya sejuk, terkenal dengan durian lokal, agrowisata, dan air terjun Tretes. Tujuan healing favorit warga Jombang saat akhir pekan.",
    review: { text: "Pagi-pagi kabutnya cantik banget, duriannya juara.", by: "Wisatawan" },
    good: [[Users, "Cocok untuk Keluarga"], [Trees, "Udara Sejuk Pegunungan"], [Car, "Parkir Tersedia"]] },
  { id: "kedungcinet", name: "Kedungcinet", cat: "Wisata Alam", area: "Plandaan, Jombang", sub: "Klitih, Plandaan", color: "#7CB342", Icon: Sprout, lat: -7.4664314, lon: 112.1849929,
    rating: "4.4", reviews: "96", price: "Gratis", hours: "24 Jam",
    photos: ["from-lime-200 to-green-400", "from-emerald-200 to-teal-400"],
    about: "Kawasan hutan dan sungai Kedung Cinet di Desa Klitih, Kecamatan Plandaan — aliran sungai jernih di antara tebing dan pepohonan rindang di utara Jombang. Enak buat trekking ringan atau sekadar menikmati suasana hutan.",
    review: { text: "Sunrise di tengah sawahnya bagus sekali.", by: "Pesepeda" },
    good: [[Trees, "Suasana Asri"], [Users, "Cocok untuk Keluarga"], [Clock, "Bisa Dikunjungi Kapan Saja"]] },
  { id: "mojokerto", name: "Mojokerto", cat: "Kota", area: "Mojokerto", sub: "Kota Tetangga · Timur", color: "#64748B", Icon: Building2, lat: -7.5413377, lon: 112.5094975,
    rating: "4.5", reviews: "5.430", price: "Rp •", hours: "24 Jam",
    photos: ["from-slate-300 to-slate-500", "from-indigo-200 to-indigo-400"],
    about: "Kota tetangga di timur Jombang, bekas jantung Kerajaan Majapahit di kawasan Trowulan. Sekitar 40 menit dari rumah Rizqi lewat Mojoagung.",
    review: { text: "Kotanya rapi, alun-alunnya hidup tiap malam.", by: "Pengunjung" },
    good: [[Car, "Akses Tol Trans Jawa"], [CreditCard, "Menerima QRIS"], [Users, "Cocok untuk Keluarga"]] },
];
/* Apple-Maps-style round pin as a Leaflet divIcon (inline styles only —
   this HTML is injected by Leaflet, outside React/Tailwind). */
const PIN_SVG = (fill, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;
const pinIcon = (L, kind) => {
  if (kind === "home")
    return L.divIcon({ className: "osm-pin", iconSize: [18, 18], iconAnchor: [9, 9],
      html: `<div style="width:18px;height:18px;border-radius:9999px;background:#0A84FF;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.4)"></div>` });
  if (kind === "sel")
    return L.divIcon({ className: "osm-pin", iconSize: [42, 42], iconAnchor: [21, 21],
      html: `<div style="width:42px;height:42px;border-radius:9999px;background:#F7518E;border:4px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center">${PIN_SVG("#fff", 20)}</div>` });
  return L.divIcon({ className: "osm-pin", iconSize: [24, 24], iconAnchor: [12, 12],
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:#fff;border:1px solid rgba(0,0,0,.12);box-shadow:0 1px 5px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center">${PIN_SVG("#8a8a8e", 13)}</div>` });
};
const fmtDur = (sec) => {
  const m = Math.max(1, Math.round(sec / 60));
  return m >= 60 ? tNow("maps.durationHM", { h: Math.floor(m / 60), m: m % 60 }) : tNow("maps.durationM", { m });
};
const fmtKm = (m) => (m / 1000).toFixed(1).replace(".", ",") + " km";
const haversineKm = (a, b) => {
  const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLon = (b.lon - a.lon) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export function Maps() {
  const t = useT();
  const [sel, setSel] = useState(() => MAP_PLACES.find((p) => p.id === "alun"));
  const [cardOpen, setCardOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [cleared, setCleared] = useState(false);
  const [libSel, setLibSel] = useState("Pinned");
  const [favs, setFavs] = useState(() => new Set());
  const home = MAP_PLACES[0];
  const q = query.trim().toLowerCase();
  const list = q
    ? MAP_PLACES.filter((p) => `${p.name} ${p.area} ${p.cat}`.toLowerCase().includes(q))
    : cleared ? [] : MAP_PLACES;
  const select = (p) => { setSel(p); setCardOpen(true); };
  const toggleFav = (id) => setFavs((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  /* ---- Real map state: Leaflet instance + OSRM route cache ---- */
  const [routes, setRoutes] = useState({}); // placeId -> { main, alt, failed }
  const [mapReady, setMapReady] = useState(false);
  const mapDivRef = useRef(null);
  const leafRef = useRef(null); // { L, map, routeGroup, markers }
  const selectRef = useRef(null);
  selectRef.current = select;

  /* Init Leaflet once (client-only dynamic import — Leaflet touches
     `window` at module load, so it must never be imported during SSR).
     Cleanup removes the map so remounts/StrictMode don't duplicate it. */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapDivRef.current || leafRef.current) return;
      const map = L.map(mapDivRef.current, { zoomControl: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
      }).addTo(map);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
      map.setView([home.lat, home.lon], 11);
      const routeGroup = L.layerGroup().addTo(map);
      const markers = new Map();
      for (const p of MAP_PLACES) {
        const mk = L.marker([p.lat, p.lon], { icon: pinIcon(L, p.id === "home" ? "home" : "dot") }).addTo(map);
        mk.on("click", () => selectRef.current?.(p));
        markers.set(p.id, mk);
      }
      leafRef.current = { L, map, routeGroup, markers };
      setMapReady(true);
    })();
    return () => {
      cancelled = true;
      if (leafRef.current) { leafRef.current.map.remove(); leafRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* The Maps window can be dragged/resized — keep Leaflet's size in sync. */
  useEffect(() => {
    if (!mapReady || !mapDivRef.current) return;
    const ro = new ResizeObserver(() => leafRef.current?.map.invalidateSize());
    ro.observe(mapDivRef.current);
    return () => ro.disconnect();
  }, [mapReady]);

  /* Fetch the real driving route Home -> selected place from OSRM
     (cached per place in `routes`). Failure marks the place `failed`
     and the draw effect falls back to a straight dashed estimasi line. */
  useEffect(() => {
    if (sel.id === "home" || routes[sel.id]) return;
    let cancelled = false;
    (async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${home.lon},${home.lat};${sel.lon},${sel.lat}?overview=full&geometries=geojson&alternatives=1`;
        const res = await fetch(url);
        const data = await res.json();
        if (!data.routes?.length) throw new Error("OSRM: no route");
        const conv = (r) => ({ coords: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]), duration: r.duration, distance: r.distance });
        if (!cancelled) setRoutes((s) => ({ ...s, [sel.id]: { main: conv(data.routes[0]), alt: data.routes[1] ? conv(data.routes[1]) : null, failed: false } }));
      } catch {
        if (!cancelled) setRoutes((s) => ({ ...s, [sel.id]: { main: null, alt: null, failed: true } }));
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, routes]);

  /* Draw pins + route for the current selection and frame the view. */
  useEffect(() => {
    const ctx = leafRef.current;
    if (!mapReady || !ctx) return;
    const { L, map, markers, routeGroup } = ctx;
    map.invalidateSize();
    for (const p of MAP_PLACES) {
      const mk = markers.get(p.id);
      if (!mk) continue;
      mk.setIcon(pinIcon(L, p.id === "home" ? "home" : p.id === sel.id ? "sel" : "dot"));
      mk.setZIndexOffset(p.id === sel.id ? 1000 : 0);
    }
    routeGroup.clearLayers();
    if (sel.id === "home") { map.flyTo([home.lat, home.lon], 13, { duration: 0.6 }); return; }
    const rt = routes[sel.id];
    if (!rt) return; // fetch effect is on it; this effect re-runs when it lands
    const frame = { paddingTopLeft: [280, 40], paddingBottomRight: [40, 40], duration: 0.6 };
    if (rt.failed) {
      const line = L.polyline([[home.lat, home.lon], [sel.lat, sel.lon]], { color: "#0A84FF", weight: 4, dashArray: "2 8", lineCap: "round" }).addTo(routeGroup);
      map.flyToBounds(line.getBounds(), frame);
      return;
    }
    if (rt.alt) L.polyline(rt.alt.coords, { color: "#8E8E93", weight: 5, opacity: 0.85 }).addTo(routeGroup);
    L.polyline(rt.main.coords, { color: "#ffffff", weight: 9, opacity: 0.9 }).addTo(routeGroup);
    const main = L.polyline(rt.main.coords, { color: "#0A84FF", weight: 5.5 }).addTo(routeGroup);
    map.flyToBounds(main.getBounds(), frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, routes, mapReady]);

  /* Route chip data: real OSRM numbers, or a straight-line estimasi
     (haversine distance at ~35 km/h) when OSRM couldn't be reached. */
  const routeInfo = sel.id !== "home" ? routes[sel.id] : null;
  const estKm = haversineKm(home, sel);
  const stars = (r) => {
    const full = Math.round(parseFloat(r));
    return (
      <span className="flex gap-px justify-center">
        {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={11} className={i < full ? "fill-amber-400 text-amber-400" : "fill-black/15 text-black/15 dark:fill-white/20 dark:text-white/20"} />)}
      </span>
    );
  };
  const LIBRARY = [["Pinned", Pin], ["Places", MapPin], ["Guides", BookOpen], ["Routes", Route]];
  const LIB_KEYS = { Pinned: "maps.libPinned", Places: "maps.libPlaces", Guides: "maps.libGuides", Routes: "maps.libRoutes" };

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* ================= Sidebar — floating rounded card, same as Photos/Finder ================= */}
      <div className="w-[212px] shrink-0 flex flex-col m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl min-h-0">
        <div className="p-2.5 pb-1">
          <div className="flex items-center gap-1.5 rounded-lg bg-black/[0.05] dark:bg-white/10 px-2 py-1.5">
            <Search size={13} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && list[0]) select(list[0]); }}
              placeholder={t("maps.searchPlaceholder")} className="bg-transparent outline-none w-full text-xs" />
            {query && <button onClick={() => setQuery("")} className="opacity-50 hover:opacity-100 shrink-0"><X size={12} /></button>}
          </div>
        </div>
        <div className="px-3 pt-2 pb-1 text-[11px] font-semibold opacity-50">{t("maps.library")}</div>
        <div className="px-1.5">
          {LIBRARY.map(([label, I]) => (
            <button key={label} onClick={() => setLibSel(label)}
              className={`w-full flex items-center gap-2.5 rounded-md px-2 py-[5px] text-[12.5px] ${libSel === label ? "bg-black/[0.06] dark:bg-white/10 font-medium" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"}`}>
              <I size={14} className="text-[#F7518E]" />{t(LIB_KEYS[label])}
            </button>
          ))}
        </div>
        <div className="px-3 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("common.recents")}</div>
        <div className="flex-1 overflow-y-auto px-1.5 pb-1 min-h-0">
          {list.length === 0 && <div className="px-2 py-2 text-[11.5px] opacity-50">{q ? t("maps.noResults") : t("maps.noRecents")}</div>}
          {list.map((p) => (
            <button key={p.id} onClick={() => select(p)}
              className={`w-full flex items-center gap-2.5 rounded-md px-2 py-[5px] text-left ${sel.id === p.id ? "bg-[#0a84ff]/[0.12]" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"}`}>
              <span className="w-7 h-7 rounded-full grid place-items-center text-white shrink-0" style={{ background: p.color }}><p.Icon size={13} /></span>
              <span className="min-w-0">
                <span className={`block text-[12.5px] leading-tight truncate ${sel.id === p.id ? "font-semibold" : "font-medium"}`}>{p.name}</span>
                <span className="block text-[10.5px] opacity-55 truncate">{p.sub}</span>
              </span>
            </button>
          ))}
        </div>
        {!cleared && !q && (
          <button onClick={() => setCleared(true)} className="text-left px-3 py-1 text-[11.5px] text-[#0a84ff] hover:underline">{t("maps.clearRecents")}</button>
        )}
        <div className="px-3 py-2 border-t border-black/[0.06] dark:border-white/[0.08] text-[10.5px] opacity-50">{t("maps.terms")}</div>
      </div>

      {/* ================= Map area — real OpenStreetMap via Leaflet ================= */}
      <div className="relative flex-1 overflow-hidden bg-[#E8E2CF] dark:bg-[#26301F]">
        <div ref={mapDivRef} className="absolute inset-0 z-0" />

        {/* avatar + right controls */}
        <div className="absolute top-2.5 right-2.5 z-[1060]"><Avatar size={30} className="ring-2 ring-white/70 shadow" /></div>
        <div className="absolute right-2.5 top-[92px] z-[1060] flex flex-col gap-2">
          <button title="3D" className="w-9 h-9 rounded-full bg-white/85 dark:bg-neutral-800/85 backdrop-blur shadow ring-1 ring-black/5 dark:ring-white/10 text-[11px] font-bold grid place-items-center hover:bg-white dark:hover:bg-neutral-700">3D</button>
          <button title={t("maps.compass")} className="w-9 h-9 rounded-full bg-white/85 dark:bg-neutral-800/85 backdrop-blur shadow ring-1 ring-black/5 dark:ring-white/10 grid place-items-center hover:bg-white dark:hover:bg-neutral-700"><Compass size={16} /></button>
          <button title={t("maps.myLocation")} onClick={() => select(home)} className="w-9 h-9 rounded-full bg-white/85 dark:bg-neutral-800/85 backdrop-blur shadow ring-1 ring-black/5 dark:ring-white/10 grid place-items-center hover:bg-white dark:hover:bg-neutral-700"><Navigation size={15} className="text-[#0a84ff]" /></button>
        </div>

        {/* route chips — real OSRM duration + distance, top-center/right
            of the map so they never hide behind the place card */}
        {sel.id !== "home" && (
          <div className="absolute top-3 z-[1050] -translate-x-1/2 flex flex-col items-center gap-1.5 pointer-events-none" style={{ left: "calc(50% + 118px)" }}>
            {!routeInfo && (
              <span className="block bg-white/90 dark:bg-neutral-800/90 text-[10.5px] font-semibold px-2 py-[3px] rounded-md shadow ring-1 ring-black/10 whitespace-nowrap">{t("maps.calculatingRoute")}</span>
            )}
            {routeInfo && !routeInfo.failed && (
              <>
                <span className="block bg-[#0a84ff] text-white text-[10.5px] font-bold px-2 py-[3px] rounded-md shadow whitespace-nowrap">{fmtDur(routeInfo.main.duration)} · {t("maps.fastest")} · {fmtKm(routeInfo.main.distance)}</span>
                {routeInfo.alt && (
                  <span className="block bg-white/90 dark:bg-neutral-800/90 text-[10.5px] font-semibold px-2 py-[3px] rounded-md shadow ring-1 ring-black/10 whitespace-nowrap">{fmtDur(routeInfo.alt.duration)} · {fmtKm(routeInfo.alt.distance)}</span>
                )}
              </>
            )}
            {routeInfo?.failed && (
              <span className="block bg-[#0a84ff] text-white text-[10.5px] font-bold px-2 py-[3px] rounded-md shadow whitespace-nowrap">±{fmtDur(estKm / 35 * 3600)} · {fmtKm(estKm * 1000)} · {t("maps.estimate")}</span>
            )}
          </div>
        )}

        {/* ================= Place detail card =================
            max-h stops 64px short of the bottom edge so the Leaflet
            scale control (bottom-left) is never covered by the card. */}
        {cardOpen && (
          <div className="absolute left-3 top-3 z-[1100] w-[248px] max-h-[calc(100%-64px)] overflow-y-auto rounded-2xl bg-white/92 dark:bg-neutral-800/92 backdrop-blur-xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-3.5">
            <button onClick={() => setCardOpen(false)} title={t("common.close")} className="absolute right-2.5 top-2.5 p-1 rounded-full opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10"><X size={14} /></button>
            <div className="text-[10px] font-semibold tracking-wide opacity-40 flex items-center gap-1"><Share size={10} /> {t("maps.placeLabel")}</div>
            <div className="text-center mt-1">
              <div className="text-[16.5px] font-bold leading-tight px-3">{sel.name}</div>
              <div className="text-[11.5px] text-[#0a84ff] mt-0.5">{sel.cat} · {sel.area}</div>
            </div>
            <div className="flex justify-center gap-3 mt-2.5">
              <span className="flex flex-col items-center gap-1">
                <span className="w-9 h-9 rounded-full bg-[#0a84ff] text-white grid place-items-center"><Phone size={15} /></span>
                <span className="text-[9.5px] opacity-60">{t("maps.phone")}</span>
              </span>
              <span className="flex flex-col items-center gap-1">
                <span className="w-9 h-9 rounded-full bg-[#0a84ff] text-white grid place-items-center"><Globe size={15} /></span>
                <span className="text-[9.5px] opacity-60">{t("maps.website")}</span>
              </span>
              <span className="flex flex-col items-center gap-1">
                <span className="w-9 h-9 rounded-full bg-[#0a84ff] text-white grid place-items-center"><Navigation size={15} /></span>
                <span className="text-[9.5px] opacity-60">{t("maps.route")}</span>
              </span>
            </div>
            <div className="flex justify-between mt-3 px-1 text-center">
              <span className="flex-1">
                <span className="block text-[8.5px] font-semibold tracking-wider opacity-45">{t("maps.hoursLabel")}</span>
                <span className="block text-[10.5px] font-medium mt-0.5">{sel.hours}</span>
              </span>
              <span className="flex-1">
                <span className="block text-[8.5px] font-semibold tracking-wider opacity-45">{t("maps.reviewsLabel")}</span>
                <span className="block mt-0.5">{stars(sel.rating)}</span>
                <span className="block text-[10px] opacity-60">{sel.rating} ({sel.reviews})</span>
              </span>
              <span className="flex-1">
                <span className="block text-[8.5px] font-semibold tracking-wider opacity-45">{t("maps.priceLabel")}</span>
                <span className="block text-[10.5px] font-medium mt-0.5">{sel.price}</span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-3">
              {sel.photos.map((cls, i) => (
                <span key={i} className={`relative h-[74px] rounded-lg overflow-hidden bg-gradient-to-br ${cls} grid place-items-center`}>
                  <span className="absolute -right-3 -top-4 w-12 h-12 rounded-full bg-white/20" />
                  <sel.Icon size={26} className="text-white/85" />
                </span>
              ))}
            </div>
            <div className="text-[13px] font-semibold mt-3.5 mb-1.5">{t("maps.about")}</div>
            <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] p-2.5 text-[11.5px] leading-relaxed opacity-90">{sel.about}</div>
            <div className="text-[10.5px] text-[#0a84ff] mt-1.5">{t("maps.moreOnWikipedia")}</div>
            <div className="flex items-baseline justify-between mt-3.5 mb-1.5">
              <span className="text-[13px] font-semibold">{t("maps.ratingsReviews")}</span>
              <span className="text-[10.5px] text-[#0a84ff]">{t("maps.openReviews")}</span>
            </div>
            <div className="flex gap-2">
              <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] p-2.5 text-center w-[86px] shrink-0">
                <div className="text-[19px] font-bold leading-none">{sel.rating}</div>
                <div className="mt-1.5">{stars(sel.rating)}</div>
                <div className="text-[9.5px] opacity-55 mt-1">({sel.reviews})</div>
              </div>
              <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] p-2.5 flex-1">
                <p className="text-[11px] leading-snug italic opacity-85">“{sel.review.text}”</p>
                <p className="text-[10px] opacity-55 mt-1.5">— {sel.review.by}</p>
              </div>
            </div>
            <div className="text-[13px] font-semibold mt-3.5 mb-1.5">{t("maps.goodToKnow")}</div>
            <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.06] px-2.5 py-1">
              {sel.good.map(([I, text], i) => (
                <div key={i} className={`flex items-center gap-2 py-[5px] text-[11.5px] ${i > 0 ? "border-t border-black/[0.05] dark:border-white/[0.07]" : ""}`}>
                  <I size={13} className="opacity-55 shrink-0" />{text}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1 mt-3.5">
              <button title={t("maps.add")} className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><Plus size={15} /></button>
              <button title={t("maps.favourite")} onClick={() => toggleFav(sel.id)} className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
                <Star size={15} className={favs.has(sel.id) ? "fill-amber-400 text-amber-400" : ""} />
              </button>
              <button title={t("maps.like")} className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><ThumbsUp size={14} /></button>
              <button title={t("maps.more")} className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><Ellipsis size={15} /></button>
              <span className="flex-1" />
              <button className="bg-[#0a84ff] hover:bg-[#0077ed] text-white text-[11.5px] font-semibold px-3 py-1.5 rounded-full">{t("maps.addStop")}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
