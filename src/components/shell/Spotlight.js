"use client";
/* Spotlight search overlay. */
import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { Search, StickyNote } from "lucide-react";
import { useStore } from "@/store/useStore";
import { APPS, appById, AppIcon, PHOTO_ITEMS, fileIcon } from "../apps";
import { PROJECTS } from "@/constants/data";
import { useT, useLang, tNow } from "@/lib/i18n";

/* ---- Spotlight deep search ------------------------------------------
   Spotlight searches the portfolio's REAL data, not just apps: the live
   virtual FS (both volumes), the Photos library and the persisted Notes,
   indexed from store state at query time — a folder created in Finder a
   second ago is findable immediately. Results are grouped macOS-style
   (Top Hit, then categories, ≤5 per category) and every row DOES the
   right thing via the one-shot request fields (finderRequest /
   photosRequest / notesRequest) the target apps consume. */
/* Score a candidate name against the query: exact 3, prefix 2, substring 1. */
export const spotScore = (name, ql) => {
  if (!ql) return 0;
  const n = (name || "").toLowerCase();
  if (n === ql) return 3;
  if (n.startsWith(ql)) return 2;
  if (n.includes(ql)) return 1;
  return 0;
};

/* Flatten a virtual-FS tree into searchable entries (folders + files).
   Skips the Macintosh HD Library/System subtrees (system internals
   Spotlight wouldn't surface) and the .app bundles (already covered by
   the Applications group). The Trash lives outside the trees (its own
   store slice), so it is never indexed. */
export function spotFiles(rootNode, root) {
  const out = [];
  const rec = (node, path) => {
    (node.kids || []).forEach((k) => {
      if (root === "fs" && path.length === 0 && (k.n === "Library" || k.n === "System")) return;
      const p = [...path, k.n];
      if (k.kind !== "Application") out.push({ node: k, path: p, root });
      if (k.t === "dir") rec(k, p);
    });
  };
  rec(rootNode, []);
  return out;
}

export function Spotlight() {
  const t = useT();
  const lang = useLang();
  const { set, openApp } = useStore();
  const fsRoot = useStore((s) => s.fsRoot);
  const icloudRoot = useStore((s) => s.icloudRoot);
  const notes = useStore((s) => s.notes);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const panelRef = useRef(null);
  const ql = q.trim().toLowerCase();

  const { groups, rows } = useMemo(() => {
    const mkApp = (a) => ({
      key: `app-${a.id}`, title: a.title, sub: tNow("spot.applicationSub"),
      icon: <AppIcon app={a} className="w-7 h-7 shrink-0" />,
      open: () => openApp(a.id, a),
    });
    const mkProj = (p) => ({
      key: `proj-${p.id}`, title: p.name, sub: tNow("spot.projectSub"),
      icon: <span className={clsx("w-7 h-7 rounded-md bg-gradient-to-br grid place-items-center text-white text-xs font-bold shrink-0", p.color)}>{p.name[0]}</span>,
      open: () => openApp("safari", appById("safari")),
    });
    const mkFile = ({ node, path, root }) => {
      const parent = path.slice(0, -1);
      const loc = parent.length ? parent[parent.length - 1] : root === "icloud" ? tNow("common.icloudDrive") : tNow("common.macintoshHD");
      return {
        key: `file-${root}-${path.join("/")}`, title: node.n, sub: loc,
        icon: fileIcon(node, "w-7 h-7 shrink-0"),
        open: () => {
          if (node.t === "dir") set({ finderRequest: { root, path, nonce: Date.now() } });
          else set({ finderRequest: { root, path: parent, select: node.n, nonce: Date.now() } });
          openApp("finder", appById("finder"));
        },
      };
    };
    const mkPhoto = (p) => ({
      key: `photo-${p.id}`, title: p.name, sub: p.album,
      icon: p.src
        ? <img src={p.src} alt="" draggable={false} className="w-7 h-7 rounded-md object-cover shrink-0" />
        : <span className="w-7 h-7 rounded-md shrink-0 shadow-inner" style={{ background: p.css }} />,
      open: () => { set({ photosRequest: { id: p.id, nonce: Date.now() } }); openApp("photos", appById("photos")); },
    });
    const mkNote = (n, title) => ({
      key: `note-${n.id}`, title, sub: n.folder,
      icon: <span className="w-7 h-7 rounded-md bg-gradient-to-b from-yellow-300 to-amber-400 grid place-items-center shrink-0"><StickyNote size={15} className="text-white" /></span>,
      open: () => { set({ notesRequest: { id: n.id, nonce: Date.now() } }); openApp("notes", appById("notes")); },
    });

    if (!ql) {
      /* Empty query: exactly the old behaviour — every app + project,
         ungrouped, no Top Hit. */
      const all = [
        ...APPS.filter((a) => !["aboutmac", "aboutapp"].includes(a.id)).map(mkApp),
        ...PROJECTS.map(mkProj),
      ];
      return { groups: [{ label: null, rows: all }], rows: all };
    }

    const byScore = (x, y) => y.sc - x.sc || x.name.localeCompare(y.name);
    const apps = APPS.filter((a) => !["aboutmac", "aboutapp"].includes(a.id))
      .map((a) => ({ name: a.title, sc: spotScore(a.title, ql), row: mkApp(a) })).filter((x) => x.sc > 0).sort(byScore);
    const projs = PROJECTS
      .map((p) => ({ name: p.name, sc: spotScore(p.name, ql), row: mkProj(p) })).filter((x) => x.sc > 0).sort(byScore);
    const files = [...spotFiles(fsRoot, "fs"), ...spotFiles(icloudRoot, "icloud")]
      .map((e) => ({ name: e.node.n, sc: spotScore(e.node.n, ql), row: mkFile(e) })).filter((x) => x.sc > 0).sort(byScore);
    const photos = PHOTO_ITEMS
      .map((p) => ({
        name: p.name, row: mkPhoto(p),
        sc: Math.max(spotScore(p.file, ql), spotScore(p.name, ql), p.album.toLowerCase().includes(ql) ? 1 : 0),
      })).filter((x) => x.sc > 0).sort(byScore);
    const noteTitle = (n) => (n.body || "").split("\n")[0] || tNow("spot.newNote");
    /* Title matches rank above body-only matches (0.5). */
    const noteRows = notes
      .map((n) => {
        const t = noteTitle(n);
        const ts = spotScore(t, ql);
        return { name: t, row: mkNote(n, t), sc: ts > 0 ? ts : (n.body || "").toLowerCase().includes(ql) ? 0.5 : 0 };
      }).filter((x) => x.sc > 0).sort(byScore);

    const cats = [
      { label: tNow("common.applications"), items: apps },
      { label: tNow("spot.projects"), items: projs },
      { label: tNow("spot.files"), items: files },
      { label: tNow("spot.photos"), items: photos },
      { label: tNow("spot.notes"), items: noteRows },
    ];
    /* Top Hit: the highest score anywhere; ties go to the earliest
       category, so apps keep priority on exact name matches. The Top
       Hit is not repeated in its own category below. */
    let top = null;
    for (const c of cats) if (c.items.length && (!top || c.items[0].sc > top.sc)) top = { sc: c.items[0].sc, row: c.items[0].row, cat: c };
    const out = [];
    if (top) {
      top.cat.items = top.cat.items.filter((x) => x.row !== top.row);
      out.push({ label: tNow("spot.topHit"), rows: [top.row] });
    }
    for (const c of cats) {
      const rs = c.items.slice(0, 5).map((x) => x.row);
      if (rs.length) out.push({ label: c.label, rows: rs });
    }
    return { groups: out, rows: out.flatMap((g) => g.rows) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ql, fsRoot, icloudRoot, notes, lang]);

  const act = Math.min(active, Math.max(0, rows.length - 1));
  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => {
    panelRef.current?.querySelector(`[data-srow="${act}"]`)?.scrollIntoView({ block: "nearest" });
  }, [act]);

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, rows.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { rows[act]?.open(); }
  };

  return (
    <div className="absolute inset-0 z-[9996]" onClick={() => set({ spotlight: false })}>
      <div ref={panelRef} className="mx-auto mt-32 w-[min(560px,90vw)] rounded-2xl overflow-hidden bg-white/85 dark:bg-neutral-900/90 backdrop-blur-2xl shadow-2xl text-neutral-800 dark:text-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 px-4 py-3 border-b border-black/10 dark:border-white/10">
          <Search className="opacity-50" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("spot.placeholder")}
            className="flex-1 bg-transparent outline-none text-lg" onKeyDown={onKey} /></div>
        <div className="max-h-72 overflow-auto p-2">
          {rows.length === 0 && <div className="p-4 text-sm opacity-60">{t("spot.noResults", { q })}</div>}
          {groups.map((g) => (
            <div key={g.label || "all"}>
              {g.label && <div className="px-3 pt-2 pb-1 text-[11px] font-semibold opacity-50">{g.label}</div>}
              {g.rows.map((r) => {
                const i = rows.indexOf(r);
                return (
                  <button key={r.key} data-srow={i} onMouseEnter={() => setActive(i)} onClick={() => r.open()}
                    className={clsx("flex items-center gap-3 w-full px-3 py-2 rounded-lg text-left", i === act && "bg-[var(--accent)] text-white")}>
                    {r.icon}<span className="truncate">{r.title}</span>
                    <span className={clsx("ml-auto pl-3 text-xs shrink-0", i === act ? "opacity-80" : "opacity-60")}>{r.sub}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
