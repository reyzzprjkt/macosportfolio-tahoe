"use client";
/* Desktop items + right-click menu, modelled on the real macOS desktop:
   icons ARE the Desktop folder's contents (shared virtual FS, persisted),
   freely draggable, optionally auto-sorted or grouped into Stacks.
   The context menu is the full Tahoe one — New Folder, Get Info,
   Change Wallpaper…, Use Stacks, Group Stacks By, Sort By, Clean Up,
   Clean Up By, Show View Options — every item functional. Right-clicking
   an icon gives the item menu (Open / Get Info / Rename / Move to Trash).
   Arrangement + view options persist in prefs.desktop. */
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import { Check, ChevronRight, X } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/store/useStore";
import { useT, tNow } from "@/lib/i18n";
import { HOME_PATH, nodeAt, TAG_COLORS } from "@/constants/fs";
import { folderFilter } from "@/constants/data";
import { appById } from "../apps";
import { fileIcon, fmtDate } from "../apps/shared";

export const DESKTOP_PATH = [...HOME_PATH, "Desktop"];
const desktopNode = (fsRoot) => nodeAt(fsRoot, DESKTOP_PATH);
const desktopItems = (fsRoot) => desktopNode(fsRoot)?.kids || [];

/* ---- sizes / kinds ---- */
export function sizeBytes(node) {
  if (!node) return 0;
  if (node.t === "dir") return (node.kids || []).reduce((a, k) => a + sizeBytes(k), 0);
  const m = /^([\d.]+)\s*(B|KB|MB|GB)$/i.exec(node.size || "");
  if (!m) return 0;
  return parseFloat(m[1]) * { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 }[m[2].toUpperCase()];
}
export function fmtSize(bytes) {
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 ** 2) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1).replace(/\.0$/, "")} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}
const kindOf = (node) => (node.t === "dir" ? "Folder" : node.kind || "Document");
const countItems = (node) => (node.t === "dir"
  ? (node.kids || []).reduce((a, k) => a + 1 + countItems(k), 0) : 0);

/* ---- sorting ---- */
const SORTED = ["name", "kind", "dateAdded", "dateModified", "size"];
export function sortItems(items, by) {
  const arr = [...items];
  const byName = (a, b) => a.n.localeCompare(b.n, undefined, { numeric: true });
  switch (by) {
    case "name": return arr.sort(byName);
    case "kind": return arr.sort((a, b) => kindOf(a).localeCompare(kindOf(b)) || byName(a, b));
    /* The FS model carries one date (mod), so Date Added sorts by it too. */
    case "dateAdded":
    case "dateModified": return arr.sort((a, b) => (b.mod || "").localeCompare(a.mod || "") || byName(a, b));
    case "size": return arr.sort((a, b) => sizeBytes(b) - sizeBytes(a) || byName(a, b));
    default: return arr;
  }
}

/* ---- stacks grouping ---- */
const KIND_STACKS = [
  ["images", "ctx.stack.images"], ["documents", "ctx.stack.documents"],
  ["pdfs", "ctx.stack.pdfs"], ["folders", "ctx.stack.folders"], ["other", "ctx.stack.other"],
];
function kindStackKey(node) {
  if (node.t === "dir") return "folders";
  if (/pdf/i.test(node.kind || "")) return "pdfs";
  if (/image|png|jpeg|photo/i.test(node.kind || "")) return "images";
  if (/text|markdown|document/i.test(node.kind || "")) return "documents";
  return "other";
}
function dateStackKey(node) {
  if (!node.mod) return "older";
  const d = dayjs().startOf("day").diff(dayjs(node.mod).startOf("day"), "day");
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  if (d <= 7) return "prev7";
  if (d <= 30) return "prev30";
  return "older";
}
const DATE_STACKS = [
  ["today", "ctx.stack.today"], ["yesterday", "ctx.stack.yesterday"],
  ["prev7", "ctx.stack.prev7"], ["prev30", "ctx.stack.prev30"], ["older", "ctx.stack.older"],
];
export function groupItems(items, groupBy, t) {
  const groups = new Map();
  const push = (key, label, node) => {
    if (!groups.has(key)) groups.set(key, { key, label, items: [] });
    groups.get(key).items.push(node);
  };
  if (groupBy === "tags") {
    for (const n of items) {
      if (n.tag) push(`tag-${n.tag}`, n.tag[0].toUpperCase() + n.tag.slice(1), n);
      else push("notags", t("ctx.stack.noTags"), n);
    }
    return [...groups.values()].sort((a, b) =>
      (a.key === "notags") - (b.key === "notags") || a.label.localeCompare(b.label));
  }
  const isDate = groupBy !== "kind";
  const order = isDate ? DATE_STACKS : KIND_STACKS;
  const labelOf = Object.fromEntries(order.map(([k, lk]) => [k, t(lk)]));
  /* Date Last Opened / Added / Created share the model's single date. */
  for (const n of items) {
    const key = isDate ? dateStackKey(n) : kindStackKey(n);
    push(key, labelOf[key], n);
  }
  return order.map(([k]) => groups.get(k)).filter(Boolean);
}

/* ---- grid geometry ---- */
const metrics = (d) => ({
  cellW: d.iconSize + 44 + d.gridSpacing,
  cellH: d.iconSize + 34 + d.gridSpacing,
});
function slotPos(i, d, vw, vh) {
  const { cellW, cellH } = metrics(d);
  const rows = Math.max(1, Math.floor((vh - 48 - 96) / cellH));
  const col = Math.floor(i / rows), row = i % rows;
  return { x: vw - 14 - cellW * (col + 1), y: 48 + row * cellH };
}
const setDesktop = (patch) => {
  const st = useStore.getState();
  st.setPref({ desktop: { ...st.prefs.desktop, ...patch } });
};

/* Clean Up (by=null keeps the current visual order) / Clean Up By:
   write tidy grid positions; a criterion also clears Sort By so the
   arrangement sticks, like the real one-shot tidy. */
function cleanUp(by) {
  const st = useStore.getState();
  const d = st.prefs.desktop;
  const items = desktopItems(st.fsRoot);
  let ordered;
  if (by) ordered = sortItems(items, by);
  else if (SORTED.includes(d.sortBy)) ordered = sortItems(items, d.sortBy);
  else {
    const vw = window.innerWidth, vh = window.innerHeight;
    ordered = items
      .map((n, i) => ({ n, p: d.positions[n.n] || slotPos(i, d, vw, vh) }))
      .sort((a, b) => b.p.x - a.p.x || a.p.y - b.p.y)
      .map((x) => x.n);
  }
  const positions = {};
  ordered.forEach((n, i) => { positions[n.n] = slotPos(i, d, window.innerWidth, window.innerHeight); });
  setDesktop(by ? { positions, sortBy: "none" } : { positions });
}

/* Open a desktop item the way Finder would: folders in Finder, files in
   Quick Look inside Finder, PDFs in the Resume app, web locations/apps
   in their app. */
function openItem(node) {
  const st = useStore.getState();
  if (node.t === "dir") {
    st.set({ finderRequest: { root: "fs", path: [...DESKTOP_PATH, node.n], nonce: Date.now() } });
    st.openApp("finder", appById("finder"));
  } else if (node.pdf) {
    st.openApp("resume", appById("resume"));
  } else if (node.app) {
    st.openApp(node.app, appById(node.app));
  } else {
    st.set({ finderRequest: { root: "fs", path: DESKTOP_PATH, openFile: node.n, nonce: Date.now() } });
    st.openApp("finder", appById("finder"));
  }
}

/* ================= Desktop icons ================= */
export function DesktopIcons({ hidden }) {
  const t = useT();
  const fsRoot = useStore((s) => s.fsRoot);
  const prefs = useStore((s) => s.prefs);
  const hydrated = useStore((s) => s.hydrated);
  const sel = useStore((s) => s.desktopSel);
  const renaming = useStore((s) => s.desktopRename);
  const expandStack = useStore((s) => s.desktopExpandStack);
  const d = prefs.desktop;
  const [vp, setVp] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1440,
    h: typeof window !== "undefined" ? window.innerHeight : 900,
  }));
  const [drag, setDrag] = useState(null); // {name, x, y, moved, sx, sy, ox, oy}
  useEffect(() => {
    const fn = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  /* One-time migration: states saved before FS-backed icons have no
     "rizqi.dev" web-location file on the Desktop — add it once. */
  useEffect(() => {
    if (!hydrated || d.seedV >= 1) return;
    const st = useStore.getState();
    if (!desktopItems(st.fsRoot).some((n) => n.n === "rizqi.dev")) {
      st.fsCreate("fs", DESKTOP_PATH,
        { n: "rizqi.dev", t: "file", kind: "Web Location", size: "1 KB", mod: "2026-11-27", app: "safari" });
    }
    setDesktop({ seedV: 1 });
  }, [hydrated, d.seedV]);

  const items = desktopItems(fsRoot);
  const folderTint = folderFilter(prefs.folderColor);
  const iconFor = (node, px) => {
    const style = { width: px, height: px };
    if (!d.iconPreview && node.t !== "dir") {
      // eslint-disable-next-line @next/next/no-img-element
      return <img src="/icons/file.svg" alt="" draggable={false} style={style} className="drop-shadow" />;
    }
    return fileIcon(node, "drop-shadow", node.t === "dir" && folderTint !== "none"
      ? { ...style, filter: folderTint } : style);
  };

  const commitRename = (node, value) => {
    const st = useStore.getState();
    const name = (value || "").trim();
    st.set({ desktopRename: null });
    if (!name || name === node.n) return;
    if (st.fsRename("fs", [...DESKTOP_PATH, node.n], name)) {
      const positions = { ...d.positions };
      if (positions[node.n]) { positions[name] = positions[node.n]; delete positions[node.n]; }
      setDesktop({ positions });
      st.set({ desktopSel: name });
    }
  };

  const iconEl = (node, { inStack = false } = {}) => {
    const selected = sel === node.n;
    const info = node.t === "dir"
      ? t("ctx.infoItems", { count: (node.kids || []).length })
      : (node.size || fmtSize(sizeBytes(node)));
    const label = renaming === node.n ? (
      <input defaultValue={node.n} aria-label={t("finder.rename")}
        ref={(el) => { if (el && !el.dataset.sel) { el.dataset.sel = "1"; requestAnimationFrame(() => { el.focus(); el.select(); }); } }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") commitRename(node, e.currentTarget.value);
          if (e.key === "Escape") useStore.getState().set({ desktopRename: null });
        }}
        onBlur={(e) => commitRename(node, e.currentTarget.value)}
        className="w-[104px] text-center text-[12px] leading-tight rounded-[4px] bg-white text-neutral-900 outline-none ring-2 ring-[var(--accent)] px-0.5 py-px" />
    ) : (
      <span className={clsx("px-1 rounded-[4px] leading-tight break-words",
        selected ? "bg-[var(--accent)] text-white" : "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]")}
        style={{ fontSize: d.textSize }}>
        {node.n}
        {d.showItemInfo && <span className="block opacity-80" style={{ fontSize: Math.max(9, d.textSize - 2) }}>{info}</span>}
      </span>
    );
    return (
      <div key={node.n} data-desktop-icon={node.n} role="button" tabIndex={-1}
        aria-label={node.n}
        className={clsx("flex select-none cursor-default touch-none",
          d.labelPos === "right" ? "flex-row items-center gap-1.5 text-left" : "flex-col items-center gap-1 text-center")}
        style={{ width: d.labelPos === "right" ? d.iconSize + 96 : Math.max(84, d.iconSize + 36) }}
        onPointerDown={(e) => {
          if (e.button !== 0 || inStack || renaming === node.n) return;
          const st = useStore.getState();
          st.set({ desktopSel: node.n, contextMenu: null });
          if (d.useStacks || SORTED.includes(d.sortBy)) return; // auto-arranged: no free drag
          const cur = d.positions[node.n] || slotPos(items.findIndex((n) => n.n === node.n), d, vp.w, vp.h);
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag({ name: node.n, x: cur.x, y: cur.y, sx: e.clientX, sy: e.clientY, ox: cur.x, oy: cur.y, moved: false });
        }}
        onPointerMove={(e) => {
          if (!drag || drag.name !== node.n) return;
          const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
          if (Math.abs(dx) + Math.abs(dy) > 4) {
            setDrag({ ...drag, x: drag.ox + dx, y: drag.oy + dy, moved: true });
          }
        }}
        onPointerUp={() => {
          if (!drag || drag.name !== node.n) return;
          if (drag.moved) {
            let { x, y } = drag;
            if (d.sortBy === "snap") {
              const { cellW, cellH } = metrics(d);
              const col = Math.max(0, Math.round((vp.w - 14 - cellW - x) / cellW));
              const row = Math.max(0, Math.round((y - 48) / cellH));
              x = vp.w - 14 - cellW * (col + 1); y = 48 + row * cellH;
            }
            x = Math.max(4, Math.min(vp.w - 60, x));
            y = Math.max(32, Math.min(vp.h - 110, y));
            setDesktop({ positions: { ...d.positions, [node.n]: { x, y } } });
          }
          setDrag(null);
        }}
        onClick={(e) => { e.stopPropagation(); useStore.getState().set({ desktopSel: node.n }); }}
        onDoubleClick={(e) => { e.stopPropagation(); if (renaming !== node.n) openItem(node); }}
        onContextMenu={(e) => {
          e.preventDefault(); e.stopPropagation();
          useStore.getState().set({ desktopSel: node.n, contextMenu: { x: e.clientX, y: e.clientY, item: node.n } });
        }}>
        <div className={clsx("shrink-0 rounded-[10px] p-0.5", selected && "bg-black/15")}>
          {iconFor(node, d.iconSize)}
        </div>
        {label}
      </div>
    );
  };

  let body;
  if (d.useStacks) {
    const groups = groupItems(items, d.groupBy, t);
    body = groups.map((g, i) => {
      const p = slotPos(i, d, vp.w, vp.h);
      const expanded = expandStack === g.key;
      return (
        <div key={g.key} data-desktop-stack={g.key} className="absolute group pointer-events-auto"
          style={{ left: p.x, top: p.y, width: Math.max(84, d.iconSize + 36) }}>
          <div role="button" tabIndex={-1} aria-label={`${g.label} (${g.items.length})`}
            className="flex flex-col items-center gap-1 cursor-default select-none"
            onClick={(e) => {
              e.stopPropagation();
              useStore.getState().set({ desktopExpandStack: expanded ? null : g.key, contextMenu: null });
            }}>
            <div className="relative" style={{ width: d.iconSize, height: d.iconSize }}>
              {g.items.slice(0, 3).map((n, j) => (
                <div key={n.n} className="absolute inset-0 grid place-items-center"
                  style={{ transform: `rotate(${(j - 1) * 9}deg) translateX(${(j - 1) * 5}px)`, zIndex: j }}>
                  {iconFor(n, d.iconSize - 8)}
                </div>
              ))}
              <span className="absolute -top-1.5 -right-2.5 z-10 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-black/55 text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                {g.items.length}
              </span>
            </div>
            <span className={clsx("px-1 rounded-[4px] leading-tight text-center",
              expanded ? "bg-[var(--accent)] text-white" : "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]")}
              style={{ fontSize: d.textSize }}>{g.label}</span>
          </div>
          {expanded && (
            <div data-stack-expanded={g.key}
              className="absolute top-0 right-[calc(100%+14px)] z-20 rounded-2xl bg-black/25 dark:bg-black/40 backdrop-blur-2xl ring-1 ring-white/20 shadow-2xl p-3 grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${Math.min(g.items.length, 4)}, ${Math.max(84, d.iconSize + 36)}px)`,
                width: Math.min(g.items.length, 4) * Math.max(84, d.iconSize + 36)
                  + (Math.min(g.items.length, 4) - 1) * 8 + 24,
              }}
              onClick={(e) => e.stopPropagation()}>
              {g.items.map((n) => iconEl(n, { inStack: true }))}
            </div>
          )}
        </div>
      );
    });
  } else {
    const ordered = SORTED.includes(d.sortBy) ? sortItems(items, d.sortBy) : items;
    body = ordered.map((node, i) => {
      const p = drag?.name === node.n
        ? { x: drag.x, y: drag.y }
        : SORTED.includes(d.sortBy)
          ? slotPos(i, d, vp.w, vp.h)
          : d.positions[node.n] || slotPos(i, d, vp.w, vp.h);
      return (
        <div key={node.n} className="absolute pointer-events-auto" style={{ left: p.x, top: p.y, zIndex: drag?.name === node.n ? 30 : 1 }}>
          {iconEl(node)}
        </div>
      );
    });
  }

  return (
    /* pointer-events-none on the layer so widgets + wallpaper clicks
       underneath stay reachable; each icon/stack opts back in. */
    <div className={clsx("absolute inset-0 z-0 pointer-events-none transition-opacity duration-300",
      hidden && "opacity-0 [&>*]:!pointer-events-none")}>
      {body}
    </div>
  );
}

/* ================= Context menu ================= */
const GROUP_OPTS = ["kind", "dateOpened", "dateAdded", "dateModified", "dateCreated", "tags"];
const SORT_OPTS = ["none", "snap", "name", "kind", "dateAdded", "dateModified", "size"];
const CLEAN_OPTS = ["name", "kind", "dateAdded", "dateModified", "size"];

function MenuList({ items, flip }) {
  const [openSub, setOpenSub] = useState(null);
  const timer = useRef(null);
  const hover = (i, hasSub) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpenSub(hasSub ? i : null), hasSub ? 180 : 260);
  };
  return (
    <div className="p-1">
      {items.map((it, i) => it.sep ? (
        <div key={i} className="my-1 mx-2 h-px bg-black/10 dark:bg-white/10" />
      ) : (
        <div key={i} className="relative" onMouseEnter={() => hover(i, !!it.submenu && !it.disabled)}>
          <button disabled={it.disabled} data-menu-item={it.id || it.label}
            onClick={(e) => { e.stopPropagation(); if (!it.disabled && !it.submenu) it.action?.(); }}
            className={clsx("flex items-center w-full text-left pl-1 pr-2 py-[3px] rounded-[5px] text-[13px] leading-[18px]",
              it.disabled
                ? "text-neutral-400 dark:text-neutral-500 cursor-default"
                : "hover:bg-[var(--accent)] hover:text-white")}>
            <span className="w-4 shrink-0 grid place-items-center">{it.check && <Check size={13} strokeWidth={2.6} />}</span>
            <span className="flex-1 whitespace-nowrap">{it.label}</span>
            {it.submenu && <ChevronRight size={13} className="opacity-60 shrink-0" />}
          </button>
          {it.submenu && openSub === i && !it.disabled && (
            <div className={clsx("absolute top-[-5px] z-10", flip ? "right-full pr-1" : "left-full pl-1")}>
              <div className="w-52 rounded-[10px] bg-white/80 dark:bg-neutral-800/85 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/15 text-neutral-800 dark:text-white">
                <MenuList items={it.submenu} flip={flip} />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const menuShell = "fixed z-[9999] w-[248px] rounded-[10px] bg-white/80 dark:bg-neutral-800/85 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/15 text-neutral-800 dark:text-white select-none";

export function DesktopContextMenu() {
  const t = useT();
  const s = useStore();
  const d = s.prefs.desktop;
  const close = () => s.set({ contextMenu: null });

  const newFolder = () => {
    const st = useStore.getState();
    const taken = new Set(desktopItems(st.fsRoot).map((n) => n.n));
    let name = t("finder.untitledFolder");
    for (let i = 2; taken.has(name); i++) name = `${t("finder.untitledFolder")} ${i}`;
    const ok = st.fsCreate("fs", DESKTOP_PATH,
      { n: name, t: "dir", mod: dayjs().format("YYYY-MM-DD"), kids: [] });
    close();
    if (!ok) return;
    const node = { n: name, t: "dir", kids: [] };
    const expand = d.useStacks ? groupItems([node], d.groupBy, t)[0]?.key : null;
    st.set({ desktopSel: name, desktopRename: name, desktopExpandStack: expand });
  };

  let menu = null;
  if (s.contextMenu) {
    const { x, y, item } = s.contextMenu;
    const flip = x + 248 + 220 > window.innerWidth;
    const left = Math.max(4, Math.min(x, window.innerWidth - 256));
    let items, estH;
    if (item) {
      const node = desktopItems(s.fsRoot).find((n) => n.n === item);
      items = node ? [
        { id: "open", label: t("finder.open"), action: () => { close(); openItem(node); } },
        { id: "getInfo", label: t("finder.getInfo"), action: () => { close(); s.set({ desktopInfo: item }); } },
        { sep: true },
        { id: "rename", label: t("finder.rename"), action: () => { close(); s.set({ desktopSel: item, desktopRename: item }); } },
        { id: "trash", label: t("finder.moveToTrash"), action: () => {
          close();
          s.fsTrash("fs", [...DESKTOP_PATH, item]);
          if (s.desktopSel === item) s.set({ desktopSel: null });
        } },
      ] : [];
      estH = 130;
    } else {
      const sortSub = SORT_OPTS.map((k) => ({
        id: `sort-${k}`, label: t(`ctx.sort.${k}`), check: d.sortBy === k,
        action: () => { setDesktop({ sortBy: k }); close(); },
      }));
      items = [
        { id: "newFolder", label: t("finder.newFolder"), action: newFolder },
        { id: "getInfo", label: t("finder.getInfo"),
          action: () => { close(); s.set({ desktopInfo: s.desktopSel || "__desktop__" }); } },
        { id: "changeWallpaper", label: t("ctx.changeWallpaper"), action: () => {
          close();
          s.set({ settingsPane: "Wallpaper" });
          s.openApp("settings", appById("settings"));
        } },
        { sep: true },
        { id: "useStacks", label: t("ctx.useStacks"), check: d.useStacks,
          action: () => { setDesktop({ useStacks: !d.useStacks }); s.set({ desktopExpandStack: null }); close(); } },
        { id: "groupStacksBy", label: t("ctx.groupStacksBy"), disabled: !d.useStacks,
          submenu: GROUP_OPTS.map((k) => ({
            id: `group-${k}`, label: t(`ctx.group.${k}`), check: d.groupBy === k,
            action: () => { setDesktop({ groupBy: k }); s.set({ desktopExpandStack: null }); close(); },
          })) },
        { id: "sortBy", label: t("ctx.sortBy"), disabled: d.useStacks, submenu: sortSub },
        { id: "cleanUp", label: t("ctx.cleanUp"), disabled: d.useStacks,
          action: () => { cleanUp(null); close(); } },
        { id: "cleanUpBy", label: t("ctx.cleanUpBy"), disabled: d.useStacks,
          submenu: CLEAN_OPTS.map((k) => ({
            id: `clean-${k}`, label: t(`ctx.sort.${k}`),
            action: () => { cleanUp(k); close(); },
          })) },
        { sep: true },
        { id: "viewOptions", label: t("ctx.showViewOptions"),
          action: () => { close(); s.set({ desktopViewOptions: true }); } },
      ];
      estH = 300;
    }
    const top = Math.max(32, Math.min(y, window.innerHeight - estH - 8));
    menu = (
      <div className={menuShell} style={{ left, top }} data-desktop-menu={item ? "item" : "desktop"}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}>
        <MenuList items={items} flip={flip} />
      </div>
    );
  }

  return (
    <>
      {menu}
      {s.desktopViewOptions && <ViewOptionsPanel />}
      {s.desktopInfo && <GetInfoDialog target={s.desktopInfo} />}
    </>
  );
}

/* ================= Show View Options ================= */
function ViewOptionsPanel() {
  const t = useT();
  const s = useStore();
  const d = s.prefs.desktop;
  const row = "flex items-center gap-2 py-[5px]";
  const lbl = "w-[104px] text-right text-[12px] opacity-70 shrink-0";
  const selCls = "flex-1 min-w-0 text-[12px] rounded-md bg-black/[0.06] dark:bg-white/10 px-1.5 py-1 outline-none";
  return (
    <div data-view-options
      className="fixed z-[9998] right-5 bottom-24 w-[272px] rounded-2xl bg-white/85 dark:bg-neutral-800/90 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/15 text-neutral-800 dark:text-white select-none"
      onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center px-3.5 pt-2.5 pb-1">
        <span className="flex-1 text-center text-[13px] font-semibold">{t("common.desktop")}</span>
        <button aria-label={t("common.done")} onClick={() => s.set({ desktopViewOptions: false })}
          className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={13} /></button>
      </div>
      <div className="px-3.5 pb-3">
        <div className={row}>
          <span className={lbl}>{t("vo.iconSize")}</span>
          <input type="range" min={32} max={96} step={4} value={d.iconSize} aria-label={t("vo.iconSize")}
            onChange={(e) => setDesktop({ iconSize: Number(e.target.value) })}
            className="flex-1 min-w-0 accent-[var(--accent)]" />
        </div>
        <div className={row}>
          <span className={lbl}>{t("vo.gridSpacing")}</span>
          <input type="range" min={0} max={64} step={4} value={d.gridSpacing} aria-label={t("vo.gridSpacing")}
            onChange={(e) => setDesktop({ gridSpacing: Number(e.target.value) })}
            className="flex-1 min-w-0 accent-[var(--accent)]" />
        </div>
        <div className={row}>
          <span className={lbl}>{t("vo.textSize")}</span>
          <select value={d.textSize} aria-label={t("vo.textSize")} className={selCls}
            onChange={(e) => setDesktop({ textSize: Number(e.target.value) })}>
            {[10, 11, 12, 13, 14, 15, 16].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className={row}>
          <span className={lbl}>{t("vo.labelPosition")}</span>
          {[["bottom", t("vo.bottom")], ["right", t("vo.right")]].map(([v, label]) => (
            <label key={v} className="flex items-center gap-1 text-[12px] cursor-pointer">
              <input type="radio" name="vo-labelpos" checked={d.labelPos === v}
                onChange={() => setDesktop({ labelPos: v })} className="accent-[var(--accent)]" />
              {label}
            </label>
          ))}
        </div>
        <div className={row}>
          <span className={lbl}>{t("ctx.sortBy")}</span>
          <select value={d.sortBy} aria-label={t("ctx.sortBy")} className={selCls}
            onChange={(e) => setDesktop({ sortBy: e.target.value })}>
            {SORT_OPTS.map((k) => <option key={k} value={k}>{t(`ctx.sort.${k}`)}</option>)}
          </select>
        </div>
        <div className="mt-1.5 space-y-1.5 pl-[112px]">
          <label className="flex items-center gap-1.5 text-[12px] cursor-pointer">
            <input type="checkbox" checked={d.showItemInfo} className="accent-[var(--accent)]"
              onChange={(e) => setDesktop({ showItemInfo: e.target.checked })} />
            {t("vo.showItemInfo")}
          </label>
          <label className="flex items-center gap-1.5 text-[12px] cursor-pointer">
            <input type="checkbox" checked={d.iconPreview} className="accent-[var(--accent)]"
              onChange={(e) => setDesktop({ iconPreview: e.target.checked })} />
            {t("vo.iconPreview")}
          </label>
        </div>
      </div>
    </div>
  );
}

/* ================= Get Info ================= */
function GetInfoDialog({ target }) {
  const t = useT();
  const s = useStore();
  const isDesktop = target === "__desktop__";
  const node = isDesktop ? desktopNode(s.fsRoot)
    : desktopItems(s.fsRoot).find((n) => n.n === target);
  if (!node) return null;
  const name = isDesktop ? t("common.desktop") : node.n;
  const kind = node.t === "dir" ? t("finder.folder") : node.kind;
  const size = node.t === "dir"
    ? `${fmtSize(sizeBytes(node))} (${t("ctx.infoItems", { count: countItems(node) })})`
    : (node.size || fmtSize(sizeBytes(node)));
  const where = "/" + (isDesktop ? HOME_PATH : DESKTOP_PATH).join("/");
  const rows = [
    [t("finder.kind"), kind],
    [t("ctx.infoSize"), size],
    [t("finder.where"), where],
    [t("finder.created"), fmtDate(node.mod)],
    [t("finder.modifiedLabel"), fmtDate(node.mod)],
  ];
  return (
    <div className="fixed inset-0 z-[9998] grid place-items-center" data-get-info={name}
      onClick={() => s.set({ desktopInfo: null })}>
      <div className="w-[300px] rounded-2xl bg-white/90 dark:bg-neutral-900/95 backdrop-blur-2xl shadow-2xl ring-1 ring-black/10 dark:ring-white/10 text-neutral-800 dark:text-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}>
        <div className="bg-black/[0.04] dark:bg-white/[0.05] px-4 py-2 flex items-center">
          <span className="text-[13px] font-medium flex-1 truncate">{t("finder.infoTitle", { name })}</span>
          <button aria-label={t("common.done")} onClick={() => s.set({ desktopInfo: null })}
            className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={13} /></button>
        </div>
        <div className="p-4">
          <div className="flex gap-3 items-start">
            {fileIcon(node, "w-14 h-14 shrink-0 drop-shadow")}
            <div className="min-w-0">
              <div className="font-semibold text-[13px] break-words">{name}</div>
              <div className="text-[11px] opacity-60">{kind} — {size}</div>
              {node.tag && (
                <span className="inline-flex items-center gap-1 text-[11px] mt-1 capitalize">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: TAG_COLORS[node.tag] }} />{node.tag}
                </span>
              )}
            </div>
          </div>
          <div className="mt-4 space-y-1.5 text-xs">
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <span className="w-[74px] text-right opacity-50 shrink-0">{k}:</span>
                <span className="break-words">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
