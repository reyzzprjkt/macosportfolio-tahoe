"use client";
import { cloneElement, useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  CloudSun, Search, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, LayoutGrid, List as ListIcon, Columns3, Images, X, Info, Trash2, FolderOpen, Eye, RotateCw, Share, Pencil, Home, Plus,
} from "lucide-react";
import { folderFilter } from "@/constants/data";
import { HOME_PATH, nodeAt, walkFiles, TAG_COLORS } from "@/constants/fs";
import { useStore } from "@/store/useStore";
import { open, fmtDate, fileIcon } from "../shared";
import { useT } from "@/lib/i18n";

/* ================= Finder — a real little Finder over a virtual FS ================= */
const F_HOME = { type: "dir", root: "fs", path: HOME_PATH };
export function Finder() {
  const t = useT();
  /* The file system lives in the shared store: Finder, Terminal and every
     other window read/write the same trees, and changes persist (localStorage). */
  const fsTree = useStore((s) => s.fsRoot);
  const icloudTree = useStore((s) => s.icloudRoot);
  /* Appearance prefs: folder tint (hue-rotate approximation of the chosen
     folder colour over the blue MacTahoe folder) + sidebar icon size. */
  const prefs = useStore((s) => s.prefs);
  const folderTint = folderFilter(prefs.folderColor);
  const fIcon = (node, cls, style) => fileIcon(node, cls,
    node.t === "dir" && folderTint !== "none" ? { ...style, filter: folderTint } : style);
  const sb = { small: { py: 4, font: 12.5, icon: 13 }, medium: { py: 6, font: 13, icon: 15 }, large: { py: 8, font: 13.5, icon: 17 } }[prefs.sidebarSize]
    || { py: 6, font: 13, icon: 15 };
  const fsRename = useStore((s) => s.fsRename);
  const fsMove = useStore((s) => s.fsMove);
  const fsTrash = useStore((s) => s.fsTrash);
  const fsCreate = useStore((s) => s.fsCreate);
  const setWallpaper = useStore((s) => s.set);
  /* Tabs: every tab owns its location history ({hist, hi}); everything
     else in this component (sidebar, toolbar, the four views, search)
     reads and drives the ACTIVE tab through the hist/hi values and the
     setHist/setHi shims below — the same calls it made when there was a
     single implicit tab. Tab state is per-window session state, like the
     history was: closing the Finder window resets to one Home tab. */
  const [tabs, setTabs] = useState(() => [{ id: 1, hist: [F_HOME], hi: 0 }]);
  const [tabIdx, setTabIdx] = useState(0);
  const tabSeq = useRef(1);
  const activeTab = tabs[Math.min(tabIdx, tabs.length - 1)] || tabs[0];
  const hist = activeTab.hist;
  const hi = activeTab.hi;
  const setHist = (next) => setTabs((ts) => ts.map((tb, i) => (i === tabIdx ? { ...tb, hist: typeof next === "function" ? next(tb.hist) : next } : tb)));
  const setHi = (next) => setTabs((ts) => ts.map((tb, i) => (i === tabIdx ? { ...tb, hi: typeof next === "function" ? next(tb.hi) : next } : tb)));
  const [view, setView] = useState("icon");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "name", dir: 1 });
  const [sel, setSel] = useState(null); // full-path key of selected item
  const [quick, setQuick] = useState(null); // {node, path}
  const [info, setInfo] = useState(null);
  const [menu, setMenu] = useState(null); // {x,y,item}
  const [renaming, setRenaming] = useState(null); // path key being renamed
  const [renameVal, setRenameVal] = useState("");
  const [dragged, setDragged] = useState(null); // {node, path, root}
  const [dragOver, setDragOver] = useState(null); // path key of folder hovered while dragging
  const [zoneOver, setZoneOver] = useState(null); // drop-zone key: sidebar entry / a column / the current folder
  const [freshKey, setFreshKey] = useState(null); // path key of a just-created folder (its rename starts selected)
  const [iconSize, setIconSize] = useState(84); // icon-view size, driven by the status-bar slider
  const [recents, setRecents] = useState(() => [
    { root: "fs", path: [...HOME_PATH, "Documents", "About Me.txt"] },
    { root: "fs", path: [...HOME_PATH, "Desktop", "Resume.pdf"] },
  ]);
  const boxRef = useRef(null);
  const histRef = useRef(null);
  histRef.current = { hist, hi };
  const loc = hist[hi];
  const rootNode = loc.root === "icloud" ? icloudTree : fsTree;
  const curNode = loc.type === "dir" ? nodeAt(rootNode, loc.path) : null;
  const curName = loc.type === "dir" ? (loc.path.length === 0 ? rootNode.n : loc.path[loc.path.length - 1]) : loc.type === "recents" ? t("common.recents") : loc.type === "airdrop" ? t("finder.airdrop") : t("finder.tag");

  const keyOf = (path) => path.join("/");
  const treeOf = (root) => (root === "icloud" ? icloudTree : fsTree);
  const rawItems = useMemo(() => {
    let items = [];
    if (loc.type === "dir" && curNode) items = (curNode.kids || []).map((node) => ({ node, path: [...loc.path, node.n], root: loc.root || "fs" }));
    else if (loc.type === "recents") items = recents
      .map((r) => { const node = nodeAt(treeOf(r.root), r.path); return node ? { node, path: r.path, root: r.root } : null; })
      .filter(Boolean); // entries whose file was renamed/moved/trashed drop out
    else if (loc.type === "tag") items = [
      ...walkFiles(fsTree).map((x) => ({ ...x, root: "fs" })),
      ...walkFiles(icloudTree).map((x) => ({ ...x, root: "icloud" })),
    ].filter(({ node }) => node.tag === loc.tag);
    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc, recents, curNode, fsTree, icloudTree]);

  const searchResults = useMemo(() => {
    if (!query.trim() || loc.type !== "dir") return null;
    const q = query.toLowerCase();
    const base = loc.root === "icloud" ? icloudTree : fsTree;
    const start = nodeAt(base, loc.path);
    if (!start) return [];
    const found = [];
    const rec = (node, path) => (node.kids || []).forEach((k) => {
      const p = [...path, k.n];
      if (k.n.toLowerCase().includes(q)) found.push({ node: k, path: p, root: loc.root || "fs" });
      if (k.t === "dir") rec(k, p);
    });
    rec(start, loc.path);
    return found;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, loc, fsTree, icloudTree]);

  const items = useMemo(() => {
    const list = [...(searchResults ?? rawItems)];
    const val = (it) => sort.key === "date" ? it.node.mod || "" : sort.key === "size" ? it.node.size || "" : sort.key === "kind" ? (it.node.t === "dir" ? "Folder" : it.node.kind || "") : it.node.n.toLowerCase();
    list.sort((a, b) => {
      if (a.node.t !== b.node.t) return a.node.t === "dir" ? -1 : 1;
      const r = String(val(a)).localeCompare(String(val(b)), undefined, { numeric: true });
      return r * sort.dir;
    });
    return list;
  }, [searchResults, rawItems, sort]);

  const navigate = (next) => { setHist([...hist.slice(0, hi + 1), next]); setHi(hi + 1); setSel(null); setQuery(""); };
  const goDir = (root, path) => navigate({ type: "dir", root, path });
  const openItem = (it) => {
    if (!it) return;
    const { node, path } = it;
    const root = it.root || loc.root || "fs";
    if (node.t === "dir") { navigate({ type: "dir", root, path }); return; }
    setRecents((r) => [{ root, path }, ...r.filter((x) => x.root !== root || keyOf(x.path) !== keyOf(path))].slice(0, 12));
    if (node.pdf) open("resume");
    else if (node.app) open(node.app);
    else setQuick(it);
  };
  /* ---- Tabs ----
     A tab's title is its current location's name, computed the same way
     as the toolbar title (curName) but for any tab's loc. */
  const nameFor = (l) => {
    if (!l) return "";
    if (l.type === "dir") return l.path.length === 0 ? treeOf(l.root).n : l.path[l.path.length - 1];
    if (l.type === "recents") return t("common.recents");
    if (l.type === "airdrop") return t("finder.airdrop");
    return l.tag || t("finder.tag");
  };
  const switchTab = (i) => {
    if (i === tabIdx) return;
    setTabIdx(i);
    setSel(null); setQuery(""); setMenu(null); setQuick(null); setInfo(null);
  };
  /* Real Finder: a new tab duplicates the current folder (with a fresh
     history of its own) and opens right after the active tab. */
  const newTab = () => {
    const cur = activeTab.hist[activeTab.hi];
    const dup = { id: ++tabSeq.current, hist: [{ ...cur }], hi: 0 };
    setTabs((ts) => { const next = [...ts]; next.splice(tabIdx + 1, 0, dup); return next; });
    setTabIdx(tabIdx + 1);
    setSel(null); setQuery(""); setMenu(null);
  };
  const closeTab = (i) => {
    if (tabs.length <= 1) return;
    const next = tabs.filter((_, j) => j !== i);
    setTabs(next);
    if (i < tabIdx) setTabIdx(tabIdx - 1);
    else if (i === tabIdx) setTabIdx(Math.min(tabIdx, next.length - 1));
    setSel(null); setQuery(""); setMenu(null); setQuick(null); setInfo(null);
  };
  /* ⌘T / ⌘W, only while Finder is the frontmost app: ⌘T duplicates the
     current folder in a new tab; ⌘W closes the active tab — or, with a
     single tab left, the Finder window itself (real Finder behaviour).
     (A desktop browser reserves ⌘T/⌘W for its own tabs, so in practice
     these land in installed/desktop-app contexts; the + and × buttons
     are the always-available path.) */
  useEffect(() => {
    const fn = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      if (useStore.getState().activeApp !== "Finder") return;
      const k = e.key.toLowerCase();
      if (k === "t") { e.preventDefault(); newTab(); }
      else if (k === "w") {
        e.preventDefault();
        if (tabs.length > 1) closeTab(tabIdx);
        else {
          const win = useStore.getState().windows.find((x) => x.appId === "finder");
          if (win) useStore.getState().closeApp(win.uid);
        }
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  });

  /* One-shot navigation requests from outside Finder (the desktop
     "About Me" icon, Spotlight file results): jump to the folder in the
     requested volume, then either open a file inside it exactly the way a
     double-click inside Finder would (openFile) or merely select an item
     (select — Spotlight's file results). Consumed once per nonce, cleared. */
  const finderRequest = useStore((s) => s.finderRequest);
  const storeSet = useStore((s) => s.set);
  const consumedNonce = useRef(0);
  useEffect(() => {
    if (!finderRequest || finderRequest.nonce === consumedNonce.current) return;
    consumedNonce.current = finderRequest.nonce;
    const { path, openFile, select } = finderRequest;
    const root = finderRequest.root === "icloud" ? "icloud" : "fs";
    const tree = root === "icloud" ? icloudTree : fsTree;
    const cur = histRef.current || { hist, hi };
    setHist([...cur.hist.slice(0, cur.hi + 1), { type: "dir", root, path }]);
    setHi(cur.hi + 1);
    setQuery("");
    setSel(select ? keyOf([...path, select]) : null);
    if (openFile) {
      const dir = nodeAt(tree, path);
      const node = dir && dir.kids ? dir.kids.find((k) => k.n === openFile) : null;
      if (node) openItem({ node, path: [...path, openFile], root });
    }
    storeSet({ finderRequest: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finderRequest]);

  /* Move to Trash removes the node from the shared FS and files it under the
     store's trashItems — the Trash app and Dock icon see the same entry. */
  const moveToTrash = (it) => {
    fsTrash(it.root || loc.root || "fs", it.path);
    if (sel === keyOf(it.path)) setSel(null);
    setMenu(null);
  };
  // Rename: renames the node in the shared FS tree (like real Finder).
  const commitRename = (it) => {
    const name = renameVal.trim();
    setRenaming(null); setFreshKey(null);
    if (!it || !name || name === it.node.n) return;
    if (fsRename(it.root || loc.root || "fs", it.path, name)) {
      setSel(keyOf([...it.path.slice(0, -1), name]));
    }
  };
  /* New Folder (background context menu): like macOS, the folder is created
     in the shared FS right away as "untitled folder" (2, 3, … when taken),
     selected, and put straight into inline-rename with its name selected.
     Confirming the rename is just the regular commitRename above. */
  const newFolder = () => {
    setMenu(null);
    if (loc.type !== "dir" || !curNode || query.trim()) return;
    const root = loc.root || "fs";
    const taken = new Set((curNode.kids || []).map((k) => k.n));
    let name = t("finder.untitledFolder");
    for (let i = 2; taken.has(name); i++) name = `${t("finder.untitledFolder")} ${i}`;
    if (!fsCreate(root, loc.path, { n: name, t: "dir", mod: dayjs().format("YYYY-MM-DD"), kids: [] })) return;
    const p = [...loc.path, name];
    setSel(keyOf(p)); setRenaming(keyOf(p)); setRenameVal(name); setFreshKey(keyOf(p));
  };
  /* A just-created folder's rename field starts with its name selected
     (Finder behaviour) — the other views' fields only auto-focus. */
  useEffect(() => {
    if (renaming && freshKey && renaming === freshKey) {
      const el = boxRef.current?.querySelector("input[data-rename-input]");
      if (el) { el.focus(); el.select(); }
    }
  }, [renaming, freshKey]);
  // Drag & drop: move a file/folder into another folder (same volume only).
  const moveItem = (drag, destPath, destRoot) => {
    setDragged(null); setDragOver(null); setZoneOver(null);
    if (!drag || drag.root !== destRoot) return;
    if (fsMove(drag.root, drag.path, destPath)) {
      setSel(keyOf([...destPath, drag.node.n]));
    }
  };
  const onCtx = (e, it) => {
    e.preventDefault(); e.stopPropagation();
    const r = boxRef.current?.getBoundingClientRect();
    setMenu({ x: e.clientX - (r?.left || 0), y: e.clientY - (r?.top || 0), item: it || null });
    if (it) setSel(keyOf(it.path));
  };
  const sortBtn = (label, key, cls = "") => (
    <button onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }))} className={`flex items-center gap-0.5 ${cls}`}>
      {label}{sort.key === key && (sort.dir === 1 ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
    </button>
  );

  /* Sidebar rows for real folders double as drag-drop targets: dragging an
     item over one highlights it, dropping moves the item into that folder
     (same moveItem rules as dropping on a folder in the main pane). Recents,
     AirDrop, Trash and Tags are NOT folders, so they never get a target. */
  const sideBtn = (label, icon, active, fn, drop) => {
    const sbKey = drop ? `sb:${drop.root}:${keyOf(drop.path)}` : null;
    const over = !!sbKey && zoneOver === sbKey;
    return (
      <button key={label} onClick={fn}
        onDragOver={drop ? (e) => { if (dragged && keyOf(dragged.path) !== keyOf(drop.path)) { e.preventDefault(); setZoneOver(sbKey); } } : undefined}
        onDragLeave={drop ? () => setZoneOver((z) => (z === sbKey ? null : z)) : undefined}
        onDrop={drop ? (e) => { e.preventDefault(); moveItem(dragged, drop.path, drop.root); } : undefined}
        style={{ paddingTop: sb.py, paddingBottom: sb.py, fontSize: sb.font, ...(active ? { color: "var(--accent)" } : {}) }}
        className={`flex items-center gap-2 w-full text-left px-2 rounded-lg ${active ? "bg-black/[0.06] dark:bg-white/10 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"} ${over ? "ring-2 ring-inset ring-blue-500 bg-blue-500/10" : ""}`}>
        <span style={{ color: "var(--accent)" }}>
          {cloneElement(icon, icon.props && icon.props.src !== undefined ? { style: { width: sb.icon + 1, height: sb.icon + 1 } } : { size: sb.icon })}
        </span>{label}
      </button>
    );
  };
  const isDir = (root, path) => loc.type === "dir" && loc.root === root && keyOf(loc.path) === keyOf(path);

  const crumbs = loc.type === "dir" ? (loc.root === "icloud" ? [t("common.icloudDrive"), ...loc.path] : loc.path.length === 0 ? [t("common.macintoshHD")] : loc.path) : [curName];

  return (
    <div ref={boxRef} className="relative flex h-full text-sm overflow-hidden bg-[#f5f5f7] dark:bg-[#1e1e1e]" onClick={() => menu && setMenu(null)} onContextMenu={(e) => onCtx(e, null)}>
      {/* Sidebar — floating rounded card, same treatment as Photos/Settings:
          Recents on top, then Favorites and Locations in the same order as
          a stock macOS sidebar. Scroll is clipped to the card. */}
      <aside className="w-52 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col select-none">
        <div className="overflow-y-auto p-2.5 flex-1">
        {sideBtn(t("common.recents"), <RotateCw size={15} />, loc.type === "recents", () => navigate({ type: "recents", root: "fs", path: [] }))}
        <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("finder.favorites")}</div>
        {sideBtn(t("common.applications"), <LayoutGrid size={15} />, isDir("fs", [...HOME_PATH, "Applications"]), () => goDir("fs", [...HOME_PATH, "Applications"]), { root: "fs", path: [...HOME_PATH, "Applications"] })}
        {sideBtn(t("common.desktop"), <FolderOpen size={15} />, isDir("fs", [...HOME_PATH, "Desktop"]), () => goDir("fs", [...HOME_PATH, "Desktop"]), { root: "fs", path: [...HOME_PATH, "Desktop"] })}
        {sideBtn(t("common.documents"), <FolderOpen size={15} />, isDir("fs", [...HOME_PATH, "Documents"]), () => goDir("fs", [...HOME_PATH, "Documents"]), { root: "fs", path: [...HOME_PATH, "Documents"] })}
        {sideBtn(t("common.downloads"), <ChevronDown size={15} />, isDir("fs", [...HOME_PATH, "Downloads"]), () => goDir("fs", [...HOME_PATH, "Downloads"]), { root: "fs", path: [...HOME_PATH, "Downloads"] })}
        {sideBtn(t("finder.projects"), <FolderOpen size={15} />, isDir("fs", [...HOME_PATH, "Projects"]), () => goDir("fs", [...HOME_PATH, "Projects"]), { root: "fs", path: [...HOME_PATH, "Projects"] })}
        <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("finder.locations")}</div>
        {sideBtn(t("common.icloudDrive"), <CloudSun size={15} />, loc.root === "icloud", () => goDir("icloud", []), { root: "icloud", path: [] })}
        {sideBtn("rizqi", <Home size={15} />, isDir("fs", HOME_PATH), () => goDir("fs", HOME_PATH), { root: "fs", path: HOME_PATH })}
        {sideBtn(t("common.macintoshHD"), <img src="/icons/harddisk.svg" alt="" className="w-4 h-4" draggable={false} />, isDir("fs", []), () => goDir("fs", []), { root: "fs", path: [] })}
        {sideBtn(t("finder.airdrop"), <Share size={15} />, loc.type === "airdrop", () => navigate({ type: "airdrop", root: "fs", path: [] }))}
        {sideBtn(t("finder.trash"), <Trash2 size={15} />, false, () => open("trash"))}
        <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("finder.tags")}</div>
        {Object.entries(TAG_COLORS).slice(0, 5).map(([name, hex]) => (
          <button key={name} onClick={() => navigate({ type: "tag", root: "fs", path: [], tag: name })}
            style={{ paddingTop: sb.py, paddingBottom: sb.py, fontSize: sb.font }}
            className={`flex items-center gap-2 w-full text-left px-2 rounded-lg capitalize ${loc.type === "tag" && loc.tag === name ? "bg-black/[0.06] dark:bg-white/10 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: hex }} />{name}
          </button>
        ))}
        <p className="px-2 pt-4 text-[10px] leading-relaxed opacity-40">{t("finder.sidebarNote")}</p>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-neutral-900/30">
        {/* Toolbar — Tahoe style: chevron pill group, folder name, segmented
            pill view switcher, sort pill, search pill. */}
        <div className="flex items-center gap-2.5 px-3 py-2 border-b border-black/[0.07] dark:border-white/[0.07] shrink-0">
          <div className="flex items-center rounded-full bg-black/[0.05] dark:bg-white/10 p-0.5 shrink-0">
            <button disabled={hi === 0} onClick={() => { setHi(hi - 1); setSel(null); }} className="p-1.5 rounded-full hover:bg-white dark:hover:bg-white/20 disabled:opacity-25 disabled:hover:bg-transparent" title={t("finder.back")}><ChevronLeft size={16} /></button>
            <button disabled={hi >= hist.length - 1} onClick={() => { setHi(hi + 1); setSel(null); }} className="p-1.5 rounded-full hover:bg-white dark:hover:bg-white/20 disabled:opacity-25 disabled:hover:bg-transparent" title={t("finder.forward")}><ChevronRight size={16} /></button>
          </div>
          <div className="font-semibold text-[15px] truncate mr-1">{searchResults ? t("finder.searching", { name: curName }) : curName}</div>
          <div className="flex-1" />
          <div className="hidden md:flex items-center rounded-full bg-black/[0.05] dark:bg-white/10 p-0.5 text-neutral-500 dark:text-neutral-300">
            {[[LayoutGrid, "icon"], [ListIcon, "list"], [Columns3, "column"], [Images, "gallery"]].map(([Icon, v]) => (
              <button key={v} title={t({ icon: "finder.viewIcon", list: "finder.viewList", column: "finder.viewColumn", gallery: "finder.viewGallery" }[v])} onClick={() => setView(v)} className={`px-2.5 py-1 rounded-full ${view === v ? "bg-white dark:bg-white/25 shadow-sm text-neutral-800 dark:text-white" : "hover:bg-black/5 dark:hover:bg-white/5"}`}><Icon size={15} /></button>
            ))}
          </div>
          <div className="relative hidden lg:block shrink-0">
            <select value={sort.key} onChange={(e) => setSort({ key: e.target.value, dir: 1 })} className="appearance-none bg-black/[0.05] dark:bg-white/10 rounded-full text-xs pl-3 pr-7 py-1.5 outline-none cursor-pointer" title={t("finder.sortBy")}>
              <option value="name">{t("finder.name")}</option><option value="date">{t("finder.date")}</option><option value="size">{t("finder.size")}</option><option value="kind">{t("finder.kind")}</option>
            </select>
            <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
          </div>
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-full px-3 py-1.5 w-44">
            <Search size={13} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("common.search")} className="bg-transparent outline-none w-full text-[13px]" />
            {query && <button onClick={() => setQuery("")}><X size={12} className="opacity-60" /></button>}
          </label>
        </div>

        {/* Tab bar — like real Finder it only appears with 2+ tabs. The
            active tab blends into the content below; + duplicates the
            active tab's folder. On the phone shell the same bar renders
            (tabs shrink + scroll sideways), so behaviour matches. */}
        {tabs.length >= 2 && (
          <div className="flex items-end gap-1 px-2 pt-1.5 bg-black/[0.04] dark:bg-white/[0.05] border-b border-black/[0.07] dark:border-white/[0.07] shrink-0">
            <div className="flex items-end gap-1 overflow-x-auto no-scrollbar flex-1 min-w-0">
              {tabs.map((tb, i) => {
                const isActive = i === tabIdx;
                return (
                  <div key={tb.id} onClick={() => switchTab(i)}
                    onAuxClick={(e) => { if (e.button === 1) closeTab(i); }}
                    title={nameFor(tb.hist[tb.hi])}
                    className={`group flex items-center gap-1.5 pl-3 pr-1.5 py-[7px] rounded-t-[9px] text-[12.5px] cursor-default select-none shrink-0 max-w-[180px] ${isActive ? "bg-white dark:bg-neutral-900/60 shadow-sm font-medium" : "hover:bg-black/[0.05] dark:hover:bg-white/[0.07] opacity-70"}`}>
                    <span className="truncate">{nameFor(tb.hist[tb.hi])}</span>
                    <button aria-label={t("finder.closeTab")} title={t("finder.closeTab")}
                      onClick={(e) => { e.stopPropagation(); closeTab(i); }}
                      className={`p-[3px] rounded-full hover:bg-black/10 dark:hover:bg-white/15 shrink-0 ${isActive ? "" : "opacity-0 group-hover:opacity-100"}`}>
                      <X size={11} />
                    </button>
                  </div>
                );
              })}
            </div>
            <button onClick={newTab} aria-label={t("finder.newTab")} title={t("finder.newTab")}
              className="p-1.5 mb-[3px] rounded-full hover:bg-black/[0.06] dark:hover:bg-white/10 shrink-0">
              <Plus size={14} />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-auto relative" onClick={() => setSel(null)}>
          {loc.type === "airdrop" && (
            <div className="h-full grid place-items-center text-center p-8">
              <div><Share size={44} className="mx-auto opacity-30 mb-3" />
                <div className="font-medium">{t("finder.airdrop")}</div>
                <p className="opacity-60 mt-1">{t("finder.airdropNone")}<br />{t("finder.airdropDesc")}</p></div>
            </div>
          )}
          {loc.type !== "airdrop" && items.length === 0 && (
            <div className="h-full grid place-items-center opacity-50 p-8 text-center">{searchResults ? t("finder.noResults", { query }) : t("finder.folderEmpty")}</div>
          )}

          {/* Icon view */}
          {loc.type !== "airdrop" && view === "icon" && !searchResults && (
            <div className="grid gap-7 p-4 content-start" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${iconSize + 30}px, 1fr))` }}>
              {items.map((it) => (
                <button key={keyOf(it.path)} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                  onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                  onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                  onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                  onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                  onClick={(e) => { e.stopPropagation(); setSel(keyOf(it.path)); }} onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                  className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg ${dragOver === keyOf(it.path) ? "ring-2 ring-blue-500 bg-blue-500/10" : ""}`}>
                  {fIcon(it.node, "", { width: iconSize, height: iconSize })}
                  {renaming === keyOf(it.path) ? (
                    <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => { if (e.key === "Enter") commitRename(it); if (e.key === "Escape") setRenaming(null); }}
                      onBlur={() => commitRename(it)}
                      className="w-24 text-xs text-center px-1 rounded bg-white dark:bg-neutral-800 ring-1 ring-blue-500 outline-none" />
                  ) : (
                    <span style={sel === keyOf(it.path) ? { background: "var(--accent)" } : undefined} className={`text-xs leading-tight text-center px-1 rounded ${sel === keyOf(it.path) ? "text-white" : ""}`}>{it.node.n}</span>
                  )}
                  {it.node.tag && <span className="w-2 h-2 rounded-full -mt-0.5" style={{ background: TAG_COLORS[it.node.tag] }} />}
                </button>
              ))}
            </div>
          )}

          {/* List view (also used for search results / recents / tags) */}
          {loc.type !== "airdrop" && (view === "list" || !!searchResults || loc.type !== "dir") && !(view === "column" && loc.type === "dir") && !(view === "gallery" && loc.type === "dir") && (
            <table className="w-full text-[13px] border-collapse">
              <thead className="sticky top-0 bg-neutral-100/95 dark:bg-neutral-800/95 text-left text-xs opacity-90 z-10">
                <tr className="[&>th]:px-3 [&>th]:py-1.5 [&>th]:font-medium [&>th]:border-r [&>th]:border-black/5 dark:[&>th]:border-white/5">
                  <th>{sortBtn(t("finder.name"), "name")}</th><th className="w-32">{sortBtn(t("finder.dateModified"), "date")}</th>
                  <th className="w-20">{sortBtn(t("finder.size"), "size")}</th><th className="w-32">{sortBtn(t("finder.kind"), "kind")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={keyOf(it.path)} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                    onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                    onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                    onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                    onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                    onClick={(e) => { e.stopPropagation(); setSel(keyOf(it.path)); }} onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                    style={sel === keyOf(it.path) ? { background: "var(--accent)" } : undefined}
                    className={`cursor-default ${dragOver === keyOf(it.path) ? "outline outline-2 outline-blue-500" : ""} ${sel === keyOf(it.path) ? "text-white" : i % 2 ? "bg-black/[0.025] dark:bg-white/[0.03]" : ""}`}>
                    <td className="px-3 py-[5px]"><span className="flex items-center gap-2">{fIcon(it.node, "w-5 h-5 shrink-0")}
                      {renaming === keyOf(it.path) ? (
                        <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => { if (e.key === "Enter") commitRename(it); if (e.key === "Escape") setRenaming(null); }}
                          onBlur={() => commitRename(it)}
                          className="bg-white dark:bg-neutral-800 ring-1 ring-blue-500 rounded px-1 outline-none text-[13px] w-44" />
                      ) : <span className="truncate">{it.node.n}</span>}
                      {it.node.tag && <span className="w-2 h-2 rounded-full shrink-0" style={{ background: TAG_COLORS[it.node.tag] }} />}</span></td>
                    <td className="px-3 py-[5px] opacity-80">{fmtDate(it.node.mod)}</td>
                    <td className="px-3 py-[5px] opacity-80">{it.node.t === "dir" ? "—" : it.node.size}</td>
                    <td className="px-3 py-[5px] opacity-80">{it.node.t === "dir" ? t("finder.folder") : it.node.kind}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Column view */}
          {loc.type === "dir" && view === "column" && !searchResults && (
            <div className="flex h-full divide-x divide-black/[0.07] dark:divide-white/[0.07] overflow-x-auto">
              {(() => {
                const base = loc.path.length >= 2 ? loc.path.slice(0, 2) : [];
                const cols = [];
                for (let depth = base.length; depth <= loc.path.length; depth++) {
                  const p = loc.path.slice(0, depth);
                  const n = nodeAt(rootNode, p);
                  if (!n || n.t !== "dir") break;
                  cols.push({ p, kids: n.kids || [] });
                }
                return cols.map((col) => (
                  <div key={keyOf(col.p) || "root"}
                    onDragOver={(e) => { if (dragged && e.target === e.currentTarget) { e.preventDefault(); setZoneOver(`col:${keyOf(col.p)}`); } }}
                    onDragLeave={() => setZoneOver((z) => (z === `col:${keyOf(col.p)}` ? null : z))}
                    onDrop={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); moveItem(dragged, col.p, loc.root); } }}
                    className={`w-52 shrink-0 overflow-auto py-1 ${zoneOver === `col:${keyOf(col.p)}` ? "bg-blue-500/10" : ""}`}>
                    {col.kids.map((k) => {
                      const kp = [...col.p, k.n];
                      const active = keyOf(loc.path) === keyOf(kp) || sel === keyOf(kp);
                      return (
                        <button key={k.n} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: k, path: kp, root: loc.root }); }}
                          onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                          onDragOver={(e) => { if (dragged && k.t === "dir" && keyOf(dragged.path) !== keyOf(kp)) { e.preventDefault(); setDragOver(keyOf(kp)); } }}
                          onDragLeave={() => setDragOver((d) => (d === keyOf(kp) ? null : d))}
                          onDrop={(e) => { e.preventDefault(); if (k.t === "dir") moveItem(dragged, kp, loc.root); }}
                          onClick={(e) => { e.stopPropagation(); setSel(keyOf(kp)); if (k.t === "dir") navigate({ type: "dir", root: loc.root, path: kp }); }}
                          onDoubleClick={() => openItem({ node: k, path: kp, root: loc.root })} onContextMenu={(e) => onCtx(e, { node: k, path: kp, root: loc.root })}
                          style={active && sel === keyOf(kp) ? { background: "var(--accent)" } : undefined}
                          className={`flex items-center gap-2 w-full text-left px-2.5 py-[5px] text-[13px] ${active && sel === keyOf(kp) ? "text-white" : keyOf(loc.path) === keyOf(kp) ? "bg-black/10 dark:bg-white/10" : ""} ${dragOver === keyOf(kp) ? "ring-2 ring-inset ring-blue-500 bg-blue-500/10" : ""}`}>
                          {fIcon(k, "w-4 h-4 shrink-0")}
                          {renaming === keyOf(kp) ? (
                            <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => { if (e.key === "Enter") commitRename({ node: k, path: kp, root: loc.root }); if (e.key === "Escape") setRenaming(null); }}
                              onBlur={() => commitRename({ node: k, path: kp, root: loc.root })}
                              className="flex-1 min-w-0 text-[13px] px-1 rounded bg-white dark:bg-neutral-800 ring-1 ring-blue-500 outline-none text-neutral-900 dark:text-white" />
                          ) : <span className="truncate flex-1">{k.n}</span>}
                          {k.t === "dir" && <ChevronRight size={12} className="opacity-50" />}
                        </button>
                      );
                    })}
                  </div>
                ));
              })()}
              {(() => {
                const it = items.find((x) => keyOf(x.path) === sel);
                if (!it || it.node.t === "dir") return null;
                return (
                  <div className="w-64 shrink-0 p-4 overflow-auto">
                    <div className="rounded-lg overflow-hidden mb-3">{it.node.css ? <div className="h-36" style={{ background: it.node.css }} /> : <div className="grid place-items-center py-4">{fIcon(it.node, "w-20 h-20")}</div>}</div>
                    <div className="font-semibold text-[13px] break-words">{it.node.n}</div>
                    <div className="text-xs opacity-60 mt-0.5">{it.node.t === "dir" ? t("finder.folder") : it.node.kind} — {it.node.size || "—"}</div>
                    <div className="text-xs opacity-60">{t("finder.modified", { date: fmtDate(it.node.mod) })}</div>
                    {it.node.content && <p className="text-xs opacity-75 mt-3 whitespace-pre-wrap line-clamp-[10]">{it.node.content}</p>}
                    <button onClick={() => openItem(it)} className="mt-3 px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs">{t("finder.open")}</button>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Gallery view */}
          {loc.type === "dir" && view === "gallery" && !searchResults && (
            <div className="flex flex-col h-full">
              <div onDragOver={(e) => { if (dragged && e.target === e.currentTarget) { e.preventDefault(); setZoneOver("cur"); } }}
                onDragLeave={() => setZoneOver((z) => (z === "cur" ? null : z))}
                onDrop={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); moveItem(dragged, loc.path, loc.root); } }}
                className={`flex-1 grid place-items-center p-6 overflow-auto ${zoneOver === "cur" ? "bg-blue-500/5" : ""}`}>
                {(() => {
                  const it = items.find((x) => keyOf(x.path) === sel) || items[0];
                  if (!it) return <span className="opacity-50">{t("finder.noItems")}</span>;
                  return (
                    <button draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                      onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                      onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                      onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                      onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                      onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                      className={`max-w-md w-full rounded-xl ${dragOver === keyOf(it.path) ? "ring-2 ring-blue-500 bg-blue-500/10" : ""}`}>
                      {it.node.css
                        ? <div className="h-56 rounded-xl shadow-lg" style={{ background: it.node.css }} />
                        : <div className="py-6">{fIcon(it.node, "w-36 h-36 mx-auto")}</div>}
                      {renaming === keyOf(it.path) ? (
                        <input autoFocus data-rename-input value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => { if (e.key === "Enter") commitRename(it); if (e.key === "Escape") setRenaming(null); }}
                          onBlur={() => commitRename(it)}
                          className="mt-3 mx-auto block w-56 text-center font-medium px-2 py-0.5 rounded bg-white dark:bg-neutral-800 ring-1 ring-blue-500 outline-none text-neutral-900 dark:text-white" />
                      ) : <div className="mt-3 font-medium">{it.node.n}</div>}
                      <div className="text-xs opacity-60">{it.node.t === "dir" ? t("finder.folder") : it.node.kind} · {fmtDate(it.node.mod)}</div>
                    </button>
                  );
                })()}
              </div>
              <div onDragOver={(e) => { if (dragged && e.target === e.currentTarget) { e.preventDefault(); setZoneOver("cur"); } }}
                onDragLeave={() => setZoneOver((z) => (z === "cur" ? null : z))}
                onDrop={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); moveItem(dragged, loc.path, loc.root); } }}
                className={`flex gap-2 p-3 overflow-x-auto border-t border-black/[0.07] dark:border-white/[0.07] shrink-0 ${zoneOver === "cur" ? "bg-blue-500/5" : ""}`}>
                {items.map((it) => (
                  <button key={keyOf(it.path)} draggable onDragStart={(e) => { e.stopPropagation(); setDragged({ node: it.node, path: it.path, root: it.root || loc.root || "fs" }); }}
                    onDragEnd={() => { setDragged(null); setDragOver(null); setZoneOver(null); }}
                    onDragOver={(e) => { if (dragged && it.node.t === "dir" && keyOf(dragged.path) !== keyOf(it.path)) { e.preventDefault(); setDragOver(keyOf(it.path)); } }}
                    onDragLeave={() => setDragOver((d) => (d === keyOf(it.path) ? null : d))}
                    onDrop={(e) => { e.preventDefault(); if (it.node.t === "dir") moveItem(dragged, it.path, it.root || loc.root || "fs"); }}
                    onClick={(e) => { e.stopPropagation(); setSel(keyOf(it.path)); }} onDoubleClick={() => openItem(it)} onContextMenu={(e) => onCtx(e, it)}
                    style={dragOver === keyOf(it.path) ? { boxShadow: "0 0 0 2px rgb(59 130 246)" } : sel === keyOf(it.path) ? { boxShadow: "0 0 0 2px var(--accent)" } : undefined}
                    className="shrink-0 rounded-lg p-1.5 ring-2 ring-transparent">
                    {it.node.css ? <div className="w-20 h-14 rounded-md" style={{ background: it.node.css }} /> : fIcon(it.node, "w-12 h-12 mx-auto")}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Path bar + status bar */}
        <div className="shrink-0 border-t border-black/[0.07] dark:border-white/[0.07]">
          <div className="flex items-center gap-1 px-3 py-1 text-[11px] opacity-70 overflow-x-auto whitespace-nowrap">
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight size={10} className="opacity-50" />}
                <button className="hover:opacity-100" onClick={() => { if (loc.type === "dir") goDir(loc.root, loc.root === "icloud" ? loc.path.slice(0, i) : loc.path.slice(0, loc.path.length - (crumbs.length - 1 - i))); }}>{c}</button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 px-3 pb-1.5">
            <div className="flex-1" />
            <div className="text-center text-[11px] opacity-60">{t("finder.statusBar", { count: items.length, items: items.length === 1 ? t("finder.item") : t("finder.items") })}</div>
            <div className="flex-1 flex justify-end">
              {view === "icon" && loc.type !== "airdrop" && (
                <input type="range" min={48} max={128} step={4} value={iconSize} onChange={(e) => setIconSize(Number(e.target.value))}
                  className="w-28 accent-neutral-400 cursor-pointer" title={t("finder.iconSize")} aria-label={t("finder.iconSize")} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Context menu */}
      {menu && (
        <div className="absolute z-50 w-52 rounded-xl bg-white/90 dark:bg-neutral-800/95 backdrop-blur-xl shadow-2xl ring-1 ring-black/10 p-1.5 text-[13px]"
          style={{ left: Math.min(menu.x, (boxRef.current?.clientWidth || 300) - 220), top: menu.y }} onClick={(e) => e.stopPropagation()}>
          {menu.item ? (<>
            <button onClick={() => { openItem(menu.item); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white"><FolderOpen size={13} />{t("finder.open")}</button>
            <button onClick={() => { setQuick(menu.item); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white"><Eye size={13} />{t("finder.quickLook")}</button>
            <button onClick={() => { setInfo(menu.item); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white"><Info size={13} />{t("finder.getInfo")}</button>
            <button onClick={() => { setRenaming(keyOf(menu.item.path)); setRenameVal(menu.item.node.n); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white"><Pencil size={13} />{t("finder.rename")}</button>
            {menu.item.node.css && <button onClick={() => { if (menu.item.node.wallpaperId) setWallpaper({ wallpaper: menu.item.node.wallpaperId }); setMenu(null); }} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white"><Images size={13} />{t("finder.setWallpaper")}</button>}
            <div className="my-1 h-px bg-black/10 dark:bg-white/10" />
            <button onClick={() => moveToTrash(menu.item)} className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white"><Trash2 size={13} />{t("finder.moveToTrash")}</button>
          </>) : (<>
            <button onClick={() => { newTab(); setMenu(null); }} className="block w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">{t("finder.newTab")}</button>
            <div className="my-1 h-px bg-black/10 dark:bg-white/10" />
            {loc.type === "dir" && !query.trim() && (<>
              <button onClick={newFolder} className="block w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">{t("finder.newFolder")}</button>
              <div className="my-1 h-px bg-black/10 dark:bg-white/10" />
            </>)}
            {[["finder.iconsView", "icon"], ["finder.listView", "list"], ["finder.columnsView", "column"], ["finder.galleryView", "gallery"]].map(([l, v]) => (
              <button key={v} onClick={() => { setView(v); setMenu(null); }} className="block w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[var(--accent)] hover:text-white">{view === v ? "✓ " : "　"}{t(l)}</button>
            ))}
          </>)}
        </div>
      )}

      {/* Quick Look */}
      {quick && (
        <div className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] grid place-items-center p-6" onClick={() => setQuick(null)}>
          <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-full overflow-auto text-neutral-800 dark:text-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-black/[0.07] dark:border-white/[0.07]">
              {fIcon(quick.node, "w-5 h-5")}<span className="font-medium text-[13px] flex-1 truncate">{quick.node.n}</span>
              <button onClick={() => setQuick(null)} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={14} /></button>
            </div>
            {quick.node.css
              ? <div className="h-72" style={{ background: quick.node.css }} />
              : quick.node.content
                ? <pre className="p-5 text-[13px] leading-relaxed whitespace-pre-wrap font-sans">{quick.node.content}</pre>
                : <div className="p-10 grid place-items-center">{fIcon(quick.node, "w-24 h-24")}</div>}
            <div className="px-4 py-2 text-[11px] opacity-50 border-t border-black/[0.07] dark:border-white/[0.07]">{t("finder.quickLookFooter", { kind: quick.node.kind, size: quick.node.size, date: fmtDate(quick.node.mod) })}</div>
          </div>
        </div>
      )}

      {/* Get Info */}
      {info && (
        <div className="absolute inset-0 z-40 grid place-items-center p-6" onClick={() => setInfo(null)}>
          <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl w-72 text-neutral-800 dark:text-white overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-black/[0.04] dark:bg-white/[0.05] px-4 py-2 flex items-center"><span className="text-[13px] font-medium flex-1 truncate">{t("finder.infoTitle", { name: info.node.n })}</span>
              <button onClick={() => setInfo(null)} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={13} /></button></div>
            <div className="p-4">
              <div className="flex gap-3 items-start">{fIcon(info.node, "w-14 h-14 shrink-0")}
                <div className="min-w-0"><div className="font-semibold text-[13px] break-words">{info.node.n}</div>
                  <div className="text-[11px] opacity-60">{info.node.t === "dir" ? t("finder.folder") : info.node.kind} — {info.node.size || "—"}</div>
                  {info.node.tag && <span className="inline-flex items-center gap-1 text-[11px] mt-1 capitalize"><span className="w-2.5 h-2.5 rounded-full" style={{ background: TAG_COLORS[info.node.tag] }} />{info.node.tag}</span>}</div></div>
              <div className="mt-4 space-y-1.5 text-xs">
                {[[t("finder.where"), "/" + info.path.slice(0, -1).join("/") || "/"], [t("finder.created"), fmtDate(info.node.mod)], [t("finder.modifiedLabel"), fmtDate(info.node.mod)], [t("finder.kind"), info.node.t === "dir" ? t("finder.folder") : info.node.kind]].map(([k, v]) => (
                  <div key={k} className="flex gap-2"><span className="w-16 text-right opacity-50 shrink-0">{k}:</span><span className="break-words">{v}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
