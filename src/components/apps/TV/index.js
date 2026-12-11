"use client";
import { useEffect, useMemo, useState } from "react";
import {
  Play, Plus, Check, Search, ChevronLeft, Clock, Star, Film, Tv as TvIcon, Bookmark, Compass,
} from "lucide-react";
import { useT, tNow } from "@/lib/i18n";

/* ================= TV — real catalogue from the iTunes Search API ================
   Same idea as the App Store rebuild (real Apple catalogue, official artwork):
   no key needed, CORS enabled. Each result carries a real poster
   (artworkUrl100, upscaled to 600px), a real trailer (previewUrl, .m4v),
   genre / year / rating / runtime / description and US store prices.
   Full films can't stream free legally — same as Music — so trailers play
   for real and Buy/Rent marks the title Owned inside the demo (persisted).
   Shelves are cached in localStorage for 30 min, like the Weather app. */

const CACHE_KEY = "tvCacheV1";
const UP_NEXT_KEY = "tvUpNextV1";
const OWNED_KEY = "tvOwnedV1";
const CACHE_MS = 30 * 60 * 1000;

const bigArt = (u) => (u ? u.replace("100x100bb.jpg", "600x600bb.jpg") : "");
const norm = (r) => ({
  id: r.trackId,
  title: r.trackName,
  artist: r.artistName,
  kind: r.kind === "feature-movie" ? "movie" : "show",
  genre: r.primaryGenreName || "—",
  year: r.releaseDate ? r.releaseDate.slice(0, 4) : "—",
  rating: r.contentAdvisoryRating || "—",
  mins: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 60000) : null,
  price: r.trackHdPrice ?? r.trackPrice ?? null,
  rent: r.trackHdRentalPrice ?? r.trackRentalPrice ?? null,
  desc: r.longDescription || r.shortDescription || "",
  art: bigArt(r.artworkUrl100),
  preview: r.previewUrl || "",
  url: r.trackViewUrl || "",
});

async function searchiTunes(term, limit = 25) {
  const res = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=US&limit=${limit}`
  );
  if (!res.ok) throw new Error(`iTunes ${res.status}`);
  const data = await res.json();
  return (data.results || [])
    .filter((r) => r.kind === "feature-movie" || r.kind === "tv-episode")
    .map(norm);
}

const dedupShows = (items) => {
  const seen = new Set();
  return items.filter((it) => {
    if (it.kind !== "show") return true;
    const key = `${it.artist}-${it.title.split(",")[0]}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const readJSON = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};

const money = (v) => (v == null ? "—" : `$${Number(v).toFixed(2)}`);

function Poster({ it, onOpen }) {
  return (
    <button onClick={() => onOpen(it)} className="text-left group shrink-0 w-[120px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={it.art} alt={it.title} draggable={false}
        className="w-[120px] h-[180px] object-cover rounded-xl ring-1 ring-white/10 group-hover:ring-white/40 transition" />
      <div className="font-medium text-[13px] leading-tight mt-1.5 line-clamp-2 group-hover:underline">{it.title}</div>
      <div className="text-xs opacity-60">{it.genre} · {it.year}</div>
    </button>
  );
}

function Row({ title, items, onOpen }) {
  if (!items?.length) return null;
  return (
    <div className="mt-5">
      <div className="font-semibold text-[15px] mb-2">{title}</div>
      <div className="flex gap-3 overflow-x-auto pb-1">{items.map((it) => <Poster key={it.id} it={it} onOpen={onOpen} />)}</div>
    </div>
  );
}

export function TV() {
  const t = useT();
  const [tab, setTab] = useState("watch");
  const [shelves, setShelves] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [upNext, setUpNext] = useState([]);
  const [owned, setOwned] = useState([]);

  useEffect(() => {
    setUpNext(readJSON(UP_NEXT_KEY, []));
    setOwned(readJSON(OWNED_KEY, []));
  }, []);
  useEffect(() => { try { window.localStorage.setItem(UP_NEXT_KEY, JSON.stringify(upNext)); } catch {} }, [upNext]);
  useEffect(() => { try { window.localStorage.setItem(OWNED_KEY, JSON.stringify(owned)); } catch {} }, [owned]);

  const load = async (force = false) => {
    setLoading(true); setError("");
    try {
      const cached = !force ? readJSON(CACHE_KEY, null) : null;
      if (cached && Date.now() - cached.ts < CACHE_MS) { setShelves(cached.data); setLoading(false); return; }
      const [trending, movies, shows] = await Promise.all([
        searchiTunes("2025", 25),
        searchiTunes("action", 25),
        searchiTunes("drama", 25),
      ]);
      const data = {
        trending: trending.filter((i) => i.kind === "movie").slice(0, 8),
        movies: movies.filter((i) => i.kind === "movie").slice(0, 12),
        shows: dedupShows(shows.filter((i) => i.kind === "show")).slice(0, 12),
      };
      try { window.localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data })); } catch {}
      setShelves(data);
    } catch (e) { setError(tNow("tv.errorLoad")); }
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const doSearch = async (e) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearching(true); setResults(null);
    try { setResults(await searchiTunes(q, 25)); }
    catch { setResults([]); setError(tNow("tv.errorSearch")); }
    setSearching(false);
  };

  const inUpNext = (id) => upNext.some((i) => i.id === id);
  const toggleUpNext = (it) => setUpNext((u) => inUpNext(it.id) ? u.filter((i) => i.id !== it.id) : [...u, it]);
  const isOwned = (id) => owned.some((i) => i.id === id);
  const buy = (it) => { if (!isOwned(it.id)) setOwned((o) => [...o, it]); };

  const hero = shelves?.trending?.[0];
  const movies = useMemo(() => shelves?.movies || [], [shelves]);
  const shows = useMemo(() => shelves?.shows || [], [shelves]);

  const nav = [
    { id: "watch", label: t("tv.watchNow"), Icon: Compass },
    { id: "movies", label: t("tv.movies"), Icon: Film },
    { id: "shows", label: t("tv.tvShows"), Icon: TvIcon },
    { id: "upnext", label: t("tv.upNext"), Icon: Bookmark, badge: upNext.length },
    { id: "search", label: t("common.search"), Icon: Search },
  ];

  const openDetail = (it) => { setSelected(it); setPlaying(false); };

  return (
    <div className="h-full flex bg-neutral-950 text-white text-sm overflow-hidden">
      {/* Floating sidebar, same card style as Photos / Finder */}
      <div className="w-48 shrink-0 m-2.5 mr-0 rounded-[18px] bg-white/[0.07] ring-1 ring-white/10 shadow-lg p-2 overflow-y-auto">
        <div className="px-2 pt-1 pb-2 font-bold text-[15px]">TV</div>
        {nav.map(({ id, label, Icon, badge }) => (
          <button key={id} onClick={() => { setTab(id); setSelected(null); }}
            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left ${tab === id ? "bg-white/15 font-medium" : "opacity-80 hover:bg-white/5"}`}>
            <Icon size={15} /> {label}
            {badge ? <span className="ml-auto text-[11px] bg-white/20 rounded-full px-1.5">{badge}</span> : null}
          </button>
        ))}
        <p className="text-[11px] opacity-50 px-2 mt-4 leading-snug">{t("tv.sidebarNote")}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {selected ? (
          <div>
            <button onClick={() => setSelected(null)} className="flex items-center gap-1 text-xs opacity-70 hover:opacity-100 mb-3">
              <ChevronLeft size={14} /> {t("tv.back")}
            </button>
            {playing && selected.preview ? (
              <video key={selected.id} src={selected.preview} controls autoPlay className="w-full max-h-[320px] rounded-2xl bg-black ring-1 ring-white/10" />
            ) : (
              <div className="flex gap-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selected.art} alt={selected.title} draggable={false} className="w-[180px] h-[270px] object-cover rounded-2xl ring-1 ring-white/10" />
                <div className="min-w-0">
                  <h2 className="text-2xl font-bold leading-tight">{selected.title}</h2>
                  <div className="opacity-70 mt-1">{selected.artist}</div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs opacity-80 mt-2">
                    <span>{selected.genre}</span><span>·</span><span>{selected.year}</span><span>·</span>
                    <span>{selected.rating}</span>
                    {selected.mins ? <><span>·</span><span className="inline-flex items-center gap-1"><Clock size={11} />{Math.floor(selected.mins / 60)}h {selected.mins % 60}m</span></> : null}
                  </div>
                  <p className="text-[13px] leading-relaxed opacity-80 mt-3 line-clamp-6">{selected.desc || t("tv.noSynopsis")}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {selected.preview && (
                      <button onClick={() => setPlaying(true)} className="px-4 py-2 rounded-full bg-white text-black font-medium inline-flex items-center gap-1.5">
                        <Play size={14} /> {t("tv.watchTrailer")}
                      </button>
                    )}
                    <button onClick={() => toggleUpNext(selected)}
                      className={`px-4 py-2 rounded-full font-medium inline-flex items-center gap-1.5 ${inUpNext(selected.id) ? "bg-white/20" : "bg-white/10 hover:bg-white/15"}`}>
                      {inUpNext(selected.id) ? <><Check size={14} /> {t("tv.inUpNext")}</> : <><Plus size={14} /> {t("tv.upNext")}</>}
                    </button>
                    <button onClick={() => buy(selected)}
                      className={`px-4 py-2 rounded-full font-medium ${isOwned(selected.id) ? "bg-green-500/20 text-green-300" : "bg-blue-500 hover:bg-blue-400"}`}>
                      {isOwned(selected.id) ? t("tv.ownedLabel") : t("tv.buy", { price: money(selected.price) })}
                    </button>
                    {selected.rent != null && !isOwned(selected.id) && (
                      <button onClick={() => buy(selected)} className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 font-medium">
                        {t("tv.rent", { price: money(selected.rent) })}
                      </button>
                    )}
                  </div>
                  {selected.url && <a href={selected.url} target="_blank" rel="noreferrer" className="text-xs opacity-60 hover:opacity-100 underline mt-3 inline-block">{t("tv.viewItunes")}</a>}
                </div>
              </div>
            )}
            {playing && <div className="text-xs opacity-60 mt-2">{t("tv.trailerNote", { kind: selected.kind === "movie" ? t("tv.film") : t("tv.episode") })}</div>}
          </div>
        ) : tab === "search" ? (
          <div>
            <h2 className="text-lg font-semibold mb-3">{t("common.search")}</h2>
            <form onSubmit={doSearch} className="flex gap-2">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("tv.searchPlaceholder")}
                className="flex-1 bg-white/10 rounded-full px-4 py-2 outline-none text-[13px] placeholder:text-white/40" />
              <button className="px-4 py-2 rounded-full bg-white text-black font-medium text-[13px]">{t("common.search")}</button>
            </form>
            {searching && <p className="opacity-60 mt-4">{t("tv.searching")}</p>}
            {results && (
              results.length === 0
                ? <p className="opacity-60 mt-4">{t("tv.noResults", { query })}</p>
                : <div className="flex flex-wrap gap-3 mt-4">{results.map((it) => <Poster key={it.id} it={it} onOpen={openDetail} />)}</div>
            )}
            {!results && !searching && <p className="opacity-50 mt-4 text-[13px]">{t("tv.tryHint")}</p>}
          </div>
        ) : tab === "upnext" ? (
          <div>
            <h2 className="text-lg font-semibold mb-3">{t("tv.upNext")} {upNext.length ? `(${upNext.length})` : ""}</h2>
            {upNext.length === 0
              ? <p className="opacity-60">{t("tv.nothingSaved")}</p>
              : <div className="flex flex-wrap gap-3">{upNext.map((it) => <Poster key={it.id} it={it} onOpen={openDetail} />)}</div>}
            {owned.length > 0 && (
              <div className="mt-6">
                <div className="font-semibold text-[15px] mb-2">{t("tv.ownedCount", { count: owned.length })}</div>
                <div className="flex flex-wrap gap-3">{owned.map((it) => <Poster key={it.id} it={it} onOpen={openDetail} />)}</div>
              </div>
            )}
          </div>
        ) : tab === "movies" ? (
          <div>
            <h2 className="text-lg font-semibold mb-3">{t("tv.movies")}</h2>
            {loading ? <p className="opacity-60">{t("tv.loading")}</p> : <div className="flex flex-wrap gap-3">{movies.map((it) => <Poster key={it.id} it={it} onOpen={openDetail} />)}</div>}
          </div>
        ) : tab === "shows" ? (
          <div>
            <h2 className="text-lg font-semibold mb-3">{t("tv.tvShows")}</h2>
            {loading ? <p className="opacity-60">{t("tv.loading")}</p> : <div className="flex flex-wrap gap-3">{shows.map((it) => <Poster key={it.id} it={it} onOpen={openDetail} />)}</div>}
          </div>
        ) : (
          <div>
            {loading && <p className="opacity-60">{t("tv.loadingWatchNow")}</p>}
            {error && <div className="bg-red-500/15 text-red-200 rounded-xl px-4 py-3 text-[13px]">{error} <button onClick={() => load(true)} className="underline font-medium ml-1">{t("tv.retry")}</button></div>}
            {hero && (
              <button onClick={() => openDetail(hero)} className="w-full text-left relative rounded-2xl overflow-hidden ring-1 ring-white/10 group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hero.art} alt={hero.title} draggable={false} className="w-full h-[240px] object-cover object-top opacity-90 group-hover:opacity-100 transition" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute bottom-0 p-4">
                  <div className="text-xs font-semibold tracking-wide text-white/80 flex items-center gap-1"><Star size={11} /> {t("tv.featured")} · {hero.genre}</div>
                  <div className="text-2xl font-bold">{hero.title}</div>
                  <div className="text-xs opacity-80">{hero.year} · {hero.rating}{hero.mins ? ` · ${Math.floor(hero.mins / 60)}h ${hero.mins % 60}m` : ""}</div>
                </div>
              </button>
            )}
            <Row title={t("tv.movies")} items={movies} onOpen={openDetail} />
            <Row title={t("tv.tvShows")} items={shows} onOpen={openDetail} />
          </div>
        )}
      </div>
    </div>
  );
}
