"use client";
/* VS Code shell: session state, activity bar, status bar, layout composition. */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell, Blocks, Bug, Check, CircleSlash, Files, GitBranch, GitPullRequest,
  Menu, PanelBottom, PanelLeft, RefreshCw, Search, Settings, SquareTerminal, TriangleAlert,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { usePhone } from "@/lib/usePhone";
import { ALL_FILES, SEED_FILES } from "./seeds";
import { THEMES } from "./themes";
import { FileIcon, SidebarView, langOf } from "./Explorer";
import { Breadcrumbs, EditorPane, TabsRow } from "./Editor";
import { BottomPanel, useTerminal } from "./Terminal";
import { PaletteView, useCommandPalette } from "./Palette";

export { TREE } from "./seeds";

/* ================= VS Code — a simulation of Visual Studio Code for Mac ====
   The workspace is "macos-simple": a tiny, readable version of this very
   portfolio (see the seed files below). The editor really edits, ⌘S saves
   into the persisted `vscode` slice, the bottom Terminal runs a small fake
   shell — and `npm run dev` starts a "server" (store flag `devServer`)
   that makes Safari open http://localhost:3000 with a live preview of the
   simple desktop, constants and all. The command palette (title-bar
   search / ⌘⇧P) jumps to files and toggles the chrome, and on phones the
   Explorer becomes a slide-over drawer — same state, shared fragments,
   like WhatsApp and Telegram before it. One Dark Pro is the default
   theme (Rizqi's pick), icons included; Light Modern is the alternate. */

export function VSCode() {
  const t = useT();
  const phone = usePhone();
  const vs = useStore((s) => s.vscode);
  const setVSCode = useStore((s) => s.setVSCode);
  const th = THEMES[vs.theme] || THEMES.dark;

  const [view, setView] = useState("explorer");
  const [sidebar, setSidebar] = useState(true);
  const [panel, setPanel] = useState(false);
  const [panelTab, setPanelTab] = useState("terminal");
  const [buffers, setBuffers] = useState({});
  const [cursor, setCursor] = useState({ ln: 1, col: 1 });
  const [expanded, setExpanded] = useState(() => new Set(["MACOS-SIMPLE", "src", "src/components", "src/app"]));
  const [searchQ, setSearchQ] = useState("");
  const [changes, setChanges] = useState([
    { path: "src/components/Desktop.js", st: "M" },
    { path: "src/app/globals.css", st: "M" },
  ]);
  const [staged, setStaged] = useState([{ path: "src/components/Dock.js", st: "A" }]);
  const [commitMsg, setCommitMsg] = useState("");
  const [committed, setCommitted] = useState("");
  const phoneInitRef = useRef(false);

  const isPhone = phone === true;
  useEffect(() => {
    if (isPhone && !phoneInitRef.current) { phoneInitRef.current = true; setSidebar(false); }
  }, [isPhone]);

  const savedContent = (p) => (vs.edits[p] !== undefined ? vs.edits[p] : SEED_FILES[p] || "");
  const content = (p) => (buffers[p] !== undefined ? buffers[p] : savedContent(p));
  const isDirty = (p) => buffers[p] !== undefined && buffers[p] !== savedContent(p);
  const active = vs.active && SEED_FILES[vs.active] ? vs.active : vs.openTabs.find((p) => SEED_FILES[p]) || "src/app/page.js";
  const activeContent = content(active);

  const patchVS = (patch) => setVSCode({ ...vs, ...patch });
  const openFile = (p) => {
    if (!SEED_FILES[p]) return;
    const tabs = vs.openTabs.includes(p) ? vs.openTabs : [...vs.openTabs, p];
    patchVS({ openTabs: tabs, active: p });
    setCursor({ ln: 1, col: 1 });
    if (isPhone) setSidebar(false);
  };
  const closeTab = (p) => {
    const tabs = vs.openTabs.filter((x) => x !== p);
    setBuffers((b) => { if (!isDirty(p)) { const n = { ...b }; delete n[p]; return n; } return b; });
    let next = vs.active;
    if (vs.active === p) {
      const i = vs.openTabs.indexOf(p);
      next = tabs[Math.max(0, Math.min(i, tabs.length - 1))] || "";
    }
    patchVS({ openTabs: tabs, active: next });
  };
  const saveFile = (p) => {
    if (buffers[p] === undefined) return;
    patchVS({ edits: { ...vs.edits, [p]: buffers[p] } });
    setBuffers((b) => { const n = { ...b }; delete n[p]; return n; });
  };

  const { termLines, termIn, setTermIn, prompt, devRunning, pushLines, runBuild, runDev, stopDev, runCommand, termEndRef } =
    useTerminal({ isPhone, edits: vs.edits, panel, panelTab, setPanel, setPanelTab });

  /* ---------------- Search ---------------- */
  const searchResults = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return [];
    const out = [];
    for (const p of ALL_FILES) {
      const nameHit = p.toLowerCase().includes(q);
      const lines = [];
      savedContent(p).split("\n").forEach((ln, i) => {
        if (ln.toLowerCase().includes(q) && lines.length < 3) lines.push({ n: i + 1, text: ln.trim().slice(0, 90) });
      });
      if (nameHit || lines.length) out.push({ path: p, nameHit, lines });
    }
    return out.slice(0, 12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQ, vs.edits]);

  const { palette, setPalette, palQ, setPalQ, palIdx, setPalIdx, palItems, runPalItem, openPalette } =
    useCommandPalette({ openFile, saveFile, active, runBuild, setPanel, setSidebar, theme: vs.theme, patchVS, closeTab });

  const onRootKeyDown = (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); saveFile(active); }
    if (mod && e.shiftKey && e.key.toLowerCase() === "p") { e.preventDefault(); openPalette("commands"); }
    if (mod && !e.shiftKey && e.key.toLowerCase() === "p") { e.preventDefault(); openPalette("files"); }
  };

  /* ---------------- Sidebar views ---------------- */
  const toggleFolder = (key) => setExpanded((s) => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const sidebarView = (
    <SidebarView th={th} view={view} active={active} expanded={expanded} toggleFolder={toggleFolder}
      openFile={openFile} searchQ={searchQ} setSearchQ={setSearchQ} searchResults={searchResults}
      commitMsg={commitMsg} setCommitMsg={setCommitMsg} staged={staged} setStaged={setStaged}
      changes={changes} setChanges={setChanges} committed={committed} setCommitted={setCommitted}
      runDev={runDev} runBuild={runBuild} />
  );
  const editorPane = (
    <EditorPane th={th} active={active} activeContent={activeContent} cursor={cursor}
      setCursor={setCursor} setBuffers={setBuffers} />
  );

  /* ---------------- Activity bar ---------------- */
  const ACT = [
    { id: "explorer", icon: Files, label: t("vscode.explorer") },
    { id: "search", icon: Search, label: t("vscode.search") },
    { id: "scm", icon: GitPullRequest, label: t("vscode.sourceControl"), badge: changes.length + staged.length },
    { id: "debug", icon: Bug, label: t("vscode.runDebug") },
    { id: "extensions", icon: Blocks, label: t("vscode.extensions") },
  ];
  const actButton = (a) => (
    <button key={a.id} title={a.label} aria-label={a.label}
      onClick={() => { if (view === a.id && sidebar) { setSidebar(false); } else { setView(a.id); setSidebar(true); } }}
      className="relative w-12 h-12 grid place-items-center"
      style={{ color: view === a.id && sidebar ? th.text : th.dim }}>
      {view === a.id && sidebar && <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px]" style={{ background: th.text }} />}
      <a.icon size={23} strokeWidth={1.6} />
      {a.badge > 0 && <span className="absolute bottom-1.5 right-1.5 min-w-[16px] h-4 px-[3px] rounded-full text-[10px] grid place-items-center text-white" style={{ background: "#007acc" }}>{a.badge}</span>}
    </button>
  );
  const activityBar = (
    <div className="w-12 shrink-0 flex flex-col items-center pt-1 pb-2" style={{ background: th.activity }}>
      {ACT.map(actButton)}
      <div className="mt-auto flex flex-col items-center gap-1">
        <span className="w-12 h-12 grid place-items-center" style={{ color: th.dim }} title="Accounts">
          <span className="w-6 h-6 rounded-full grid place-items-center text-[11px] font-bold text-white" style={{ background: "linear-gradient(180deg,#f59e0b,#ef4444)" }}>R</span>
        </span>
        <span className="w-12 h-10 grid place-items-center" style={{ color: th.dim }} title="Manage"><Settings size={22} strokeWidth={1.6} /></span>
      </div>
    </div>
  );

  const tabsRow = (
    <TabsRow th={th} openTabs={vs.openTabs} active={active} isDirty={isDirty}
      patchVS={patchVS} setCursor={setCursor} closeTab={closeTab} />
  );
  const panelPane = (
    <BottomPanel th={th} isPhone={isPhone} panel={panel} panelTab={panelTab}
      setPanel={setPanel} setPanelTab={setPanelTab} devRunning={devRunning} stopDev={stopDev}
      pushLines={pushLines} termLines={termLines} termIn={termIn} setTermIn={setTermIn}
      runCommand={runCommand} prompt={prompt} termEndRef={termEndRef} />
  );

  /* ---------------- Status bar ---------------- */
  const statusBar = (condensed) => (
    <div className="h-[25px] shrink-0 flex items-center px-2 gap-3 text-[12px] text-white select-none" style={{ background: "#007acc" }}>
      <span className="flex items-center gap-1"><GitBranch size={13} /> main</span>
      <span className="hidden sm:flex items-center gap-1"><RefreshCw size={12} /></span>
      {!condensed && (
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-0.5"><CircleSlash size={12} /> 0</span>
          <span className="flex items-center gap-0.5"><TriangleAlert size={12} /> 0</span>
        </span>
      )}
      <span className="ml-auto flex items-center gap-3">
        <span>Ln {cursor.ln}, Col {cursor.col}</span>
        {!condensed && <span>Spaces: 2</span>}
        {!condensed && <span>UTF-8</span>}
        <span>{langOf(active)}</span>
        {!condensed && <span className="flex items-center gap-1"><Check size={12} /> Prettier</span>}
        <Bell size={13} />
      </span>
    </div>
  );
  const paletteOverlay = (
    <PaletteView th={th} theme={vs.theme} palette={palette} setPalette={setPalette}
      palQ={palQ} setPalQ={setPalQ} palIdx={palIdx} setPalIdx={setPalIdx}
      palItems={palItems} runPalItem={runPalItem} />
  );

  /* ---------------- Layouts ---------------- */
  if (isPhone) {
    return (
      <div className="relative flex flex-col h-full w-full overflow-hidden select-none" style={{ background: th.bg, color: th.text }}
        onKeyDown={onRootKeyDown}>
        {/* Slim top bar */}
        <div className="flex items-center gap-2 px-2 h-[44px] shrink-0 border-b" style={{ background: th.titlebar, borderColor: th.border }}>
          <button aria-label="Toggle file drawer" onClick={() => setSidebar((v) => !v)} className="w-9 h-9 grid place-items-center rounded-md" style={{ color: th.text }}>
            <Menu size={20} />
          </button>
          <span className="flex-1 min-w-0 text-center truncate text-[13px] font-medium flex items-center justify-center gap-1.5">
            {active ? <><FileIcon path={active} size={14} />{active.split("/").pop()}{isDirty(active) && <span className="w-2 h-2 rounded-full" style={{ background: th.text }} />}</> : "VS Code"}
          </span>
          <button aria-label="Search files" onClick={() => openPalette("files")} className="w-9 h-9 grid place-items-center rounded-md" style={{ color: th.text }}>
            <Search size={18} />
          </button>
          <button aria-label="Toggle terminal panel" onClick={() => { setPanel((v) => !v); setPanelTab("terminal"); }} className="w-9 h-9 grid place-items-center rounded-md" style={{ color: th.text }}>
            <SquareTerminal size={19} />
          </button>
        </div>
        {tabsRow}
        <div className="flex flex-col flex-1 min-h-0">
          {active ? editorPane : <div className="flex-1 grid place-items-center px-6 text-center text-[13px]" style={{ color: th.dim }}>{t("vscode.welcome")}</div>}
          {panelPane}
        </div>
        <div style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>{statusBar(true)}</div>
        {/* Slide-over drawer */}
        {sidebar && (
          <div className="absolute inset-0 z-40 flex">
            <div className="absolute inset-0 bg-black/45" onClick={() => setSidebar(false)} />
            <div className="relative flex h-full shadow-2xl" style={{ width: "82%", maxWidth: 320 }}>
              <div className="flex flex-col items-center pt-1 shrink-0" style={{ background: th.activity, width: 48 }}>
                {ACT.map(actButton)}
              </div>
              <div className="flex-1 min-w-0 border-l" style={{ borderColor: th.border }}>{sidebarView}</div>
            </div>
          </div>
        )}
        {paletteOverlay}
      </div>
    );
  }

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden select-none" style={{ background: th.bg, color: th.text }}
      onKeyDown={onRootKeyDown}>
      {/* Title bar with command center */}
      <div className="flex items-center gap-2 px-3 h-[38px] shrink-0" style={{ background: th.titlebar }}>
        <span className="flex items-center gap-1" style={{ color: th.dim }}>
          <button title="Toggle sidebar" aria-label="Toggle sidebar" onClick={() => setSidebar((v) => !v)} className="p-1 rounded hover:opacity-80"><PanelLeft size={16} /></button>
          <button title="Toggle panel" aria-label="Toggle panel" onClick={() => setPanel((v) => !v)} className="p-1 rounded hover:opacity-80"><PanelBottom size={16} /></button>
        </span>
        <button onClick={() => openPalette("commands")} aria-label="Open command palette"
          className="mx-auto flex items-center justify-center gap-2 w-[46%] max-w-[540px] h-[26px] rounded-md border text-[12.5px]"
          style={{ background: th.input, borderColor: th.border, color: th.dim }}>
          <Search size={13} />
          <span className="truncate">{active ? active : "macos-simple"}</span>
        </button>
        <span className="flex items-center gap-1" style={{ color: th.dim }}>
          <GitBranch size={15} />
          <span className="text-[12px]">macos-simple</span>
        </span>
      </div>
      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {activityBar}
        {sidebar && <div className="w-[264px] shrink-0 border-r min-h-0" style={{ borderColor: th.border }}>{sidebarView}</div>}
        <div className="flex flex-col flex-1 min-w-0 min-h-0">
          {tabsRow}
          <Breadcrumbs th={th} active={active} />
          {active
            ? editorPane
            : <div className="flex-1 grid place-items-center px-6 text-center" style={{ background: th.bg }}>
                <div>
                  <div className="text-[15px] font-medium mb-1">Visual Studio Code</div>
                  <div className="text-[13px]" style={{ color: th.dim }}>{t("vscode.welcome")}</div>
                </div>
              </div>}
          {panelPane}
        </div>
      </div>
      {statusBar(false)}
      {paletteOverlay}
    </div>
  );
}
