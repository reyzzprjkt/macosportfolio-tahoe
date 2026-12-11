"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Star } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import Avatar from "@/components/Avatar";
import { ACCOUNT_EMAIL } from "@/constants/data";
import {
  STORE_APPS, STORE_SECTIONS, STORE_CATEGORIES, STORE_HERO, STORE_STORIES,
  STORE_BEST_NEW, storeAppById, storeAppsBySection, storeAppsByCategory,
} from "./catalog";

/* ================= App Store =================
   A working little storefront modelled on the Mac App Store: floating
   sidebar (Discover / Arcade / Create / Work / Play / Develop /
   Categories / Updates), editorial Discover page, chart-style lists,
   live search, and a full product page per app. The catalog is real
   Mac apps with official artwork + metadata (see appStoreCatalog.js);
   icons and screenshots are local files in public/appstore/. GET
   really installs: install + pending-update state lives in the
   persisted storeState slice, and installed apps show up in Launchpad
   (clicking one lands back here, on its product page — see
   appStoreRequest). */

/* App icon — the app's real artwork, masked like a macOS icon
   (rounded ~22.5% with a hairline ring). */
export function StoreIcon({ app, size = 48, radius }) {
  const r = radius != null ? radius : Math.round(size * 0.225);
  return (
    <img src={app.icon} alt="" draggable={false}
      className="shrink-0 object-cover shadow-sm ring-1 ring-black/[0.06] dark:ring-white/[0.08] select-none"
      style={{ width: size, height: size, borderRadius: r }} />
  );
}

const Stars = ({ n, className = "w-3.5 h-3.5" }) => (
  <span className="flex text-amber-400">
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={className} fill={i <= Math.round(n) ? "currentColor" : "none"} />)}
  </span>
);

/* The GET / UPDATE / OPEN pill with a real install flow: tap → circular
   progress (~1.2s) → the store action lands and the label flips. OPEN
   (re)opens the product page — the store apps aren't actual binaries
   on this simulated Mac, so the product page is where "opening" lands. */
function GetButton({ app, onOpen }) {
  const t = useT();
  const installed = useStore((s) => s.storeState.installed.includes(app.id));
  const hasUpdate = useStore((s) => s.storeState.updates.includes(app.id));
  const storeInstall = useStore((s) => s.storeInstall);
  const storeApplyUpdate = useStore((s) => s.storeApplyUpdate);
  const [prog, setProg] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const start = (e) => {
    e.stopPropagation();
    if (prog !== null) return;
    setProg(0);
    const t0 = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / 1200) * 100);
      setProg(p);
      if (p >= 100) {
        clearInterval(timer.current);
        setProg(null);
        if (hasUpdate) storeApplyUpdate(app.id); else storeInstall(app.id);
      }
    }, 40);
  };

  if (prog !== null) {
    const R = 9, C = 2 * Math.PI * R;
    return (
      <span className="w-10 grid place-items-center shrink-0" aria-label={t("store.installing")}>
        <svg width="22" height="22" viewBox="0 0 24 24" className="-rotate-90">
          <circle cx="12" cy="12" r={R} fill="none" strokeWidth="2.5" className="stroke-black/10 dark:stroke-white/15" />
          <circle cx="12" cy="12" r={R} fill="none" strokeWidth="2.5" strokeLinecap="round"
            className="stroke-[#0A84FF]" strokeDasharray={C} strokeDashoffset={C * (1 - prog / 100)} />
        </svg>
      </span>
    );
  }
  const cls = "px-4 py-1 rounded-full bg-black/[0.06] dark:bg-white/10 text-[#0A84FF] text-xs font-bold tracking-wide shrink-0 min-w-[52px]";
  if (hasUpdate) return <button onClick={start} className={cls}>{t("store.update")}</button>;
  if (installed) return <button onClick={(e) => { e.stopPropagation(); onOpen && onOpen(app.id); }} className={cls}>{t("store.open")}</button>;
  return <button onClick={start} className={cls}>{app.price === "Gratis" ? t("store.get") : app.price}</button>;
}

/* One app row (icon · name · subtitle · GET pill), optionally ranked. */
function AppRow({ app, rank, onOpen, last }) {
  return (
    <div onClick={() => onOpen(app.id)}
      className={`flex items-center gap-3 w-full text-left py-2.5 cursor-pointer ${last ? "" : "border-b border-black/5 dark:border-white/5"}`}>
      {rank != null && <span className="w-5 text-center text-sm font-semibold opacity-50 shrink-0">{rank}</span>}
      <StoreIcon app={app} size={44} radius={10} />
      <span className="flex-1 min-w-0">
        <span className="block font-medium truncate">{app.name}</span>
        <span className="block text-xs opacity-60 truncate">{app.subtitle}</span>
      </span>
      <GetButton app={app} onOpen={onOpen} />
    </div>
  );
}

/* Editorial card (hero + stories) — the featured app's first real
   screenshot is the art, with a scrim + headline over it, like the
   real store's Today cards. */
function StoryCard({ eyebrow, headline, sub, app, big, onOpen }) {
  return (
    <button onClick={() => onOpen(app.id)}
      className={`relative overflow-hidden rounded-3xl text-left text-white shadow-md w-full bg-neutral-800 ${big ? "h-60" : "h-40"}`}>
      <img src={app.shots[0]} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/35" />
      <span className="absolute inset-x-0 top-0 p-5 block">
        <span className="block text-[11px] font-bold tracking-widest text-white/80">{eyebrow}</span>
        <span className={`block font-bold leading-tight mt-1 drop-shadow ${big ? "text-[26px] max-w-md" : "text-lg max-w-[240px]"}`}>{headline}</span>
        <span className={`block text-white/85 mt-1 ${big ? "text-sm max-w-sm" : "text-xs max-w-[220px]"}`}>{sub}</span>
      </span>
      <span className="absolute left-5 bottom-4 flex items-center gap-2 bg-black/25 backdrop-blur-md rounded-full pl-1 pr-3 py-1">
        <StoreIcon app={app} size={26} radius={7} />
        <span className="text-xs font-semibold">{app.name}</span>
        <span className="text-[11px] text-white/75">{app.category}</span>
      </span>
    </button>
  );
}

/* One real App Store screenshot (official artwork, downloaded into
   public/appstore/shots/ — see appStoreCatalog.js). */
function RealShot({ app, src }) {
  const t = useT();
  return (
    <img src={src} alt={t("store.screenshot", { name: app.name })} draggable={false}
      className="w-[290px] h-[181px] shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-black/[0.05] dark:ring-white/[0.06] select-none bg-neutral-200 dark:bg-neutral-800" />
  );
}

/* Sidebar section labels live in catalog.js as content data; translate
   them here by section id so the catalog stays untouched. */
const SECTION_KEYS = {
  discover: "store.secDiscover", arcade: "store.secArcade", create: "store.secCreate",
  work: "store.secWork", play: "store.secPlay", develop: "store.secDevelop",
  categories: "store.secCategories", updates: "store.secUpdates",
};

export function AppStore() {
  const t = useT();
  const [section, setSection] = useState("discover"); // discover|arcade|create|work|play|develop|categories|updates|all|cat:<name>
  const [detailId, setDetailId] = useState(null);
  const [query, setQuery] = useState("");
  const [bulkBusy, setBulkBusy] = useState(false);
  const installed = useStore((s) => s.storeState.installed);
  const pending = useStore((s) => s.storeState.updates);
  const storeApplyAllUpdates = useStore((s) => s.storeApplyAllUpdates);
  const storeSet = useStore((s) => s.set);

  const openDetail = (id) => setDetailId(id);
  const goSection = (id) => { setSection(id); setDetailId(null); setQuery(""); };

  /* One-shot requests from Launchpad tiles: land on the app's product
     page. Consumed once per nonce, then cleared (photosRequest pattern). */
  const appStoreRequest = useStore((s) => s.appStoreRequest);
  const consumedNonce = useRef(0);
  useEffect(() => {
    if (!appStoreRequest || appStoreRequest.nonce === consumedNonce.current) return;
    consumedNonce.current = appStoreRequest.nonce;
    if (storeAppById(appStoreRequest.id)) { setQuery(""); setDetailId(appStoreRequest.id); }
    storeSet({ appStoreRequest: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appStoreRequest]);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => (!q ? [] : STORE_APPS.filter((a) =>
    [a.name, a.subtitle, a.category, a.developer].join(" ").toLowerCase().includes(q))), [q]);

  const detail = detailId ? storeAppById(detailId) : null;
  const updateAll = () => {
    if (bulkBusy || pending.length === 0) return;
    setBulkBusy(true);
    setTimeout(() => { storeApplyAllUpdates(); setBulkBusy(false); }, 1200);
  };

  /* ---------- main views ---------- */
  const renderRows = (apps, ranked) => apps.map((a, i) => (
    <AppRow key={a.id} app={a} rank={ranked ? i + 1 : undefined} onOpen={openDetail} last={i === apps.length - 1} />
  ));

  const discoverView = (
    <div>
      <StoryCard {...STORE_HERO} app={storeAppById(STORE_HERO.appId)} big onOpen={openDetail} />
      <div className="grid grid-cols-2 gap-4 mt-4 max-[760px]:grid-cols-1">
        {STORE_STORIES.map((s) => <StoryCard key={s.appId} {...s} app={storeAppById(s.appId)} onOpen={openDetail} />)}
      </div>
      <div className="flex items-baseline justify-between mt-7 mb-1">
        <h3 className="text-[17px] font-bold">{t("store.bestNew")}</h3>
        <button onClick={() => setSection("all")} className="text-sm text-[#0A84FF]">{t("store.seeAll")}</button>
      </div>
      <div className="grid grid-cols-2 gap-x-7 max-[760px]:grid-cols-1">
        {STORE_BEST_NEW.map((id) => storeAppById(id)).map((a, i, arr) => (
          <AppRow key={a.id} app={a} onOpen={openDetail} last={i >= arr.length - 2} />
        ))}
      </div>
      <h3 className="text-[17px] font-bold mt-7 mb-1">{t("store.topCharts")}</h3>
      <div className="grid grid-cols-2 gap-x-7 max-[760px]:grid-cols-1">
        <div>
          <div className="text-xs font-semibold opacity-50 pt-1">{t("store.topFree")}</div>
          {[...STORE_APPS].filter((a) => a.price === "Gratis")
            .sort((a, b) => parseFloat(b.ratingsCount) - parseFloat(a.ratingsCount)).slice(0, 3)
            .map((a, i, arr) => <AppRow key={a.id} app={a} rank={i + 1} onOpen={openDetail} last={i === arr.length - 1} />)}
        </div>
        <div>
          <div className="text-xs font-semibold opacity-50 pt-1">{t("store.topPaid")}</div>
          {[...STORE_APPS].filter((a) => a.price !== "Gratis")
            .sort((a, b) => b.rating - a.rating).slice(0, 3)
            .map((a, i, arr) => <AppRow key={a.id} app={a} rank={i + 1} onOpen={openDetail} last={i === arr.length - 1} />)}
        </div>
      </div>
    </div>
  );

  const sectionLabel = SECTION_KEYS[section] ? t(SECTION_KEYS[section]) : STORE_SECTIONS.find((s) => s.id === section)?.label;
  const sectionView = (
    <div>
      <h3 className="text-[22px] font-bold mb-1">{sectionLabel}</h3>
      <div className="text-xs font-semibold opacity-50 mb-1">{t("store.topChartsCaps")}</div>
      {renderRows([...storeAppsBySection(section)].sort((a, b) => b.rating - a.rating), true)}
    </div>
  );

  const categoriesView = (
    <div>
      <h3 className="text-[22px] font-bold mb-2">{t("store.secCategories")}</h3>
      {STORE_CATEGORIES.map((c, i) => (
        <button key={c.name} onClick={() => { setSection(`cat:${c.name}`); setDetailId(null); }}
          className={`flex items-center gap-3 w-full text-left py-3 ${i < STORE_CATEGORIES.length - 1 ? "border-b border-black/5 dark:border-white/5" : ""}`}>
          <span className="w-10 h-10 rounded-[10px] bg-[#0A84FF]/10 text-[#0A84FF] grid place-items-center"><c.G className="w-5 h-5" /></span>
          <span className="flex-1">
            <span className="block font-medium">{c.name}</span>
            <span className="block text-xs opacity-60">{t("store.appsCount", { count: c.count })}</span>
          </span>
          <ChevronRight className="w-4 h-4 opacity-40" />
        </button>
      ))}
    </div>
  );

  const categoryView = (name) => (
    <div>
      <h3 className="text-[22px] font-bold mb-1">{name}</h3>
      <div className="text-xs font-semibold opacity-50 mb-1">{t("store.appsCountCaps", { count: storeAppsByCategory(name).length })}</div>
      {renderRows(storeAppsByCategory(name), false)}
    </div>
  );

  const pendingApps = pending.map((id) => storeAppById(id)).filter(Boolean);
  const updatedApps = installed.filter((id) => !pending.includes(id)).map((id) => storeAppById(id)).filter(Boolean);
  const updatesView = (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <h3 className="text-[22px] font-bold">{t("store.secUpdates")}</h3>
        {pendingApps.length > 1 && (
          <button onClick={updateAll} disabled={bulkBusy} className="text-sm text-[#0A84FF] disabled:opacity-40">
            {bulkBusy ? t("store.updating") : t("store.updateAll")}
          </button>
        )}
      </div>
      {pendingApps.length > 0 ? (
        <>
          <p className="text-xs opacity-60 mb-2">{t(pendingApps.length > 1 ? "store.updatesReadyMany" : "store.updatesReadyOne", { count: pendingApps.length })}</p>
          {pendingApps.map((a, i, arr) => (
            <div key={a.id} className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? "border-b border-black/5 dark:border-white/5" : ""}`}>
              <StoreIcon app={a} size={44} radius={10} />
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{a.name}</span>
                <span className="block text-xs opacity-60 truncate">{t("store.version", { version: a.version })} · {a.whatsNew}</span>
              </span>
              <GetButton app={a} onOpen={openDetail} />
            </div>
          ))}
        </>
      ) : <p className="text-sm opacity-60">{t("store.allUpToDate")}</p>}
      {updatedApps.length > 0 && (
        <>
          <div className="text-xs font-semibold opacity-50 mt-6 mb-1">{t("store.recentlyUpdated")}</div>
          {updatedApps.map((a) => (
            <div key={a.id} className="flex items-center gap-3 py-2.5">
              <StoreIcon app={a} size={44} radius={10} />
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{a.name}</span>
                <span className="block text-xs opacity-60">{t("store.version", { version: a.version })} · {t("store.upToDate")}</span>
              </span>
            </div>
          ))}
        </>
      )}
    </div>
  );

  const searchView = (
    <div>
      <h3 className="text-[22px] font-bold mb-1">{t("store.resultsFor", { query: query.trim() })}</h3>
      {results.length === 0
        ? <p className="text-sm opacity-60 mt-3">{t("store.noResults")}</p>
        : renderRows(results, false)}
    </div>
  );

  const allView = (
    <div>
      <h3 className="text-[22px] font-bold mb-1">{t("store.allApps")}</h3>
      {renderRows([...STORE_APPS].sort((a, b) => a.name.localeCompare(b.name)), false)}
    </div>
  );

  /* ---------- product page ---------- */
  const detailView = detail && (() => {
    const rankInCategory = [...storeAppsByCategory(detail.category)].sort((a, b) => b.rating - a.rating).findIndex((a) => a.id === detail.id) + 1;
    const similar = [...storeAppsByCategory(detail.category), ...storeAppsBySection(detail.section)]
      .filter((a, i, arr) => a.id !== detail.id && arr.findIndex((x) => x.id === a.id) === i).slice(0, 3);
    const stats = [
      { v: <span className="flex items-center gap-1.5 justify-center">{detail.rating.toFixed(1)} <Stars n={detail.rating} className="w-3 h-3" /></span>, l: t("store.ratingsCount", { count: detail.ratingsCount }) },
      { v: detail.age, l: t("store.age") },
      { v: `#${rankInCategory}`, l: detail.category },
      { v: <span className="block max-w-[130px] truncate">{detail.developer}</span>, l: t("store.developer") },
      { v: detail.language, l: t("store.language") },
      { v: detail.size, l: t("store.size") },
    ];
    return (
      <div>
        <button onClick={() => setDetailId(null)} className="flex items-center gap-0.5 text-[#0A84FF] text-sm mb-4 -ml-1.5 px-1.5 py-0.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10">
          <ChevronLeft className="w-4 h-4" /> {t("store.back")}
        </button>
        <div className="flex items-start gap-4">
          <StoreIcon app={detail} size={104} radius={24} />
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="text-[22px] font-bold leading-tight">{detail.name}</h3>
            <p className="text-sm opacity-60">{detail.subtitle}</p>
            <p className="text-xs text-[#0A84FF] mt-0.5">{detail.developer}</p>
            <div className="mt-3 [&>button]:px-5 [&>button]:py-1.5"><GetButton app={detail} onOpen={openDetail} /></div>
          </div>
        </div>
        <div className="flex border-y border-black/[0.07] dark:border-white/[0.08] mt-5 py-3 overflow-x-auto">
          {stats.map((s, i) => (
            <div key={i} className={`flex-1 min-w-[86px] text-center px-2 ${i > 0 ? "border-l border-black/[0.07] dark:border-white/[0.08]" : ""}`}>
              <div className="text-[15px] font-semibold leading-tight">{s.v}</div>
              <div className="text-[10px] uppercase tracking-wide opacity-50 mt-0.5">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 overflow-x-auto py-4 -mx-1 px-1">
          {detail.shots.map((src) => <RealShot key={src} app={detail} src={src} />)}
        </div>
        <p className="text-sm leading-relaxed opacity-90">{detail.description}</p>
        <div className="flex items-baseline justify-between mt-7 mb-1">
          <h4 className="text-[15px] font-bold">{t("store.whatsNew")}</h4>
          <span className="text-xs opacity-50">{t("store.version", { version: detail.version })}</span>
        </div>
        <p className="text-sm leading-relaxed opacity-90">{detail.whatsNew}</p>
        <h4 className="text-[15px] font-bold mt-7 mb-2">{t("store.ratingsReviews")}</h4>
        <div className="flex gap-5 max-[760px]:flex-col">
          <div className="text-center shrink-0 px-2">
            <div className="text-[44px] leading-none font-bold">{detail.rating.toFixed(1)}</div>
            <div className="flex justify-center mt-1.5"><Stars n={detail.rating} /></div>
            <div className="text-xs opacity-55 mt-1">{t("store.ratingsCount", { count: detail.ratingsCount })}</div>
          </div>
          <div className="flex-1 grid gap-3">
            {detail.reviews.map((r, i) => (
              <div key={i} className="rounded-2xl bg-white dark:bg-white/[0.06] ring-1 ring-black/[0.04] dark:ring-white/[0.06] p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[13px]">{r.title}</span>
                  <Stars n={r.stars} className="w-3 h-3" />
                </div>
                <p className="text-[13px] leading-relaxed opacity-85 mt-1">{r.text}</p>
                <p className="text-[11px] opacity-50 mt-1.5">{r.author}</p>
              </div>
            ))}
          </div>
        </div>
        {similar.length > 0 && (
          <>
            <h4 className="text-[15px] font-bold mt-7 mb-1">{t("store.youMightAlsoLike")}</h4>
            {similar.map((a, i) => <AppRow key={a.id} app={a} onOpen={openDetail} last={i === similar.length - 1} />)}
          </>
        )}
      </div>
    );
  })();

  const mainView = detail ? detailView
    : q ? searchView
    : section === "discover" ? discoverView
    : section === "categories" ? categoriesView
    : section === "updates" ? updatesView
    : section === "all" ? allView
    : section.startsWith("cat:") ? categoryView(section.slice(4))
    : sectionView;

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Sidebar — floating rounded card, same treatment as Finder/Photos. */}
      <aside className="w-52 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col select-none">
        <div className="p-2.5 pb-1">
          <label className="flex items-center gap-1.5 rounded-lg bg-black/[0.06] dark:bg-white/10 px-2 py-1.5">
            <Search className="w-3.5 h-3.5 opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("common.search")}
              className="bg-transparent outline-none text-[13px] w-full placeholder:text-black/40 dark:placeholder:text-white/40" />
          </label>
        </div>
        <nav className="overflow-y-auto px-2.5 py-1.5 flex-1">
          {STORE_SECTIONS.map((s) => {
            const active = !detail && !q && (section === s.id || (s.id === "categories" && section.startsWith("cat:")));
            return (
              <button key={s.id} onClick={() => goSection(s.id)}
                className={`flex items-center gap-2.5 w-full text-left px-2 py-[5px] rounded-lg text-[13px] ${active ? "bg-black/[0.07] dark:bg-white/10 font-medium" : "hover:bg-black/[0.04] dark:hover:bg-white/5"}`}>
                <s.G className="w-[18px] h-[18px] text-[#0A84FF] shrink-0" strokeWidth={1.9} />
                <span className="flex-1">{SECTION_KEYS[s.id] ? t(SECTION_KEYS[s.id]) : s.label}</span>
                {s.id === "updates" && pending.length > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF3B30] text-white text-[11px] font-semibold grid place-items-center">{pending.length}</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="flex items-center gap-2.5 px-4 py-3 border-t border-black/5 dark:border-white/5">
          <Avatar size={30} />
          <span className="min-w-0">
            <span className="block text-[13px] font-medium leading-tight truncate">Rizqi</span>
            <span className="block text-[11px] opacity-55 leading-tight truncate">{ACCOUNT_EMAIL}</span>
          </span>
        </div>
      </aside>
      {/* Content */}
      <main className="flex-1 overflow-y-auto px-6 py-5 max-[640px]:px-3.5">
        {mainView}
      </main>
    </div>
  );
}
