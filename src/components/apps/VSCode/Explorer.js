"use client";
/* Explorer: language labels, One Dark Pro file/folder icons, tree, sidebar views. */
import { Check, ChevronDown, ChevronRight, Play, Plus } from "lucide-react";
import { useT } from "@/lib/i18n";
import { TREE } from "./seeds";
import { EXTENSIONS } from "./themes";

export const langOf = (path) => {
  if (path.endsWith(".json")) return "JSON";
  if (path.endsWith(".css")) return "CSS";
  if (path.endsWith(".md")) return "Markdown";
  if (path.endsWith(".svg")) return "XML";
  return "JavaScript";
};

/* ---------------- One Dark Pro-style file & folder icons -----------------
   Original inline SVG glyphs drawn for this app, in the One Dark palette
   (the icon-theme look VS Code users pair with One Dark Pro): blue #61afef,
   green #98c379, yellow #e5c07b, orange #d19a66, purple #c678dd, red
   #e06c75, cyan #56b6c2, foreground #abb2bf. One shared component set —
   Explorer, Search, Source Control, tabs, breadcrumbs, palette and the
   phone drawer all render these, so the icons can never fork. */
export const ODP = { blue: "#61afef", green: "#98c379", yellow: "#e5c07b", orange: "#d19a66", purple: "#c678dd", red: "#e06c75", cyan: "#56b6c2", fg: "#abb2bf" };

export const iconKind = (path) => {
  const name = (path || "").split("/").pop().toLowerCase();
  if (name === "package.json") return "npm";
  if (name === ".gitignore" || name === ".gitattributes") return "git";
  if (name === "jsconfig.json" || name === "tsconfig.json" || name.endsWith(".config.js") || name.endsWith(".config.mjs")) return "config";
  if (name.endsWith(".jsx") || name.endsWith(".tsx")) return "react";
  if (name.endsWith(".js") || name.endsWith(".mjs") || name.endsWith(".ts")) return "js";
  if (name.endsWith(".json")) return "json";
  if (name.endsWith(".css") || name.endsWith(".scss")) return "css";
  if (name.endsWith(".md") || name.endsWith(".markdown")) return "md";
  if (name.endsWith(".svg") || name.endsWith(".png") || name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".gif") || name.endsWith(".webp") || name.endsWith(".ico")) return "image";
  return "file";
};

export const BadgeGlyph = ({ bg, label, fg, fs = 6.4 }) => (
  <>
    <rect x="1.6" y="4.6" width="12.8" height="9.8" rx="1.6" fill={bg} />
    <text x="8" y="12.1" textAnchor="middle" fontSize={fs} fontWeight="700" fill={fg}
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>{label}</text>
  </>
);

export const FileIcon = ({ path, size = 16 }) => {
  const kind = iconKind(path);
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className="shrink-0" aria-hidden focusable="false">
      {kind === "js" && <BadgeGlyph bg={ODP.yellow} label="JS" fg="#282c34" />}
      {kind === "json" && (
        <text x="8" y="12.6" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={ODP.yellow}
          style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>{"{}"}</text>
      )}
      {kind === "css" && <BadgeGlyph bg={ODP.blue} label="#" fg="#ffffff" fs="8.5" />}
      {kind === "npm" && <BadgeGlyph bg="#cb3837" label="npm" fg="#ffffff" fs="5.2" />}
      {kind === "react" && (
        <g fill="none" stroke={ODP.cyan} strokeWidth="1.05">
          <ellipse cx="8" cy="8" rx="6.6" ry="2.7" />
          <ellipse cx="8" cy="8" rx="6.6" ry="2.7" transform="rotate(60 8 8)" />
          <ellipse cx="8" cy="8" rx="6.6" ry="2.7" transform="rotate(120 8 8)" />
          <circle cx="8" cy="8" r="1.35" fill={ODP.cyan} stroke="none" />
        </g>
      )}
      {kind === "md" && (
        <g fill="none" stroke={ODP.blue} strokeWidth="1.25">
          <rect x="1.1" y="3.1" width="13.8" height="9.8" rx="1.8" />
          <path d="M3.6 10.4V5.8l2.3 2.3 2.3-2.3v4.6" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M11.6 5.4v3.6M10.2 7.7l1.4 1.5 1.4-1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "image" && (
        <g fill="none" stroke={ODP.purple} strokeWidth="1.25">
          <rect x="1.6" y="2.4" width="12.8" height="11.2" rx="1.6" />
          <circle cx="5.6" cy="6.2" r="1.25" fill={ODP.purple} stroke="none" />
          <path d="M2.2 12.2l3.6-3.4 2.4 2.2 2.8-2.8 2.8 3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "git" && (
        <g>
          <rect x="3.1" y="3.1" width="9.8" height="9.8" rx="1.6" transform="rotate(45 8 8)" fill={ODP.red} />
          <g fill="none" stroke="#ffffff" strokeWidth="1.05">
            <path d="M5.6 5.8v3.1a1.9 1.9 0 0 0 1.9 1.9h.6" />
          </g>
          <circle cx="5.6" cy="5.3" r="1.15" fill="#ffffff" />
          <circle cx="8.1" cy="10.8" r="1.15" fill="#ffffff" />
          <circle cx="10.4" cy="6.9" r="1.15" fill="#ffffff" />
        </g>
      )}
      {kind === "config" && (
        <g fill="none" stroke={ODP.orange} strokeWidth="1.3" strokeLinecap="round">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line key={a} x1="8" y1="2.2" x2="8" y2="4.4" transform={`rotate(${a} 8 8)`} />
          ))}
          <circle cx="8" cy="8" r="2.5" />
          <circle cx="8" cy="8" r="0.6" fill={ODP.orange} stroke="none" />
        </g>
      )}
      {kind === "file" && (
        <g fill="none" stroke={ODP.fg} strokeWidth="1.15">
          <path d="M4.4 1.8h5l2.4 2.4v10H4.4z" strokeLinejoin="round" />
          <path d="M9.3 1.9v2.5h2.4" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

/* Folder tints in the muted gold / blue-grey family of the icon themes
   paired with One Dark Pro, with a special colour per well-known folder. */
export const FOLDER_TINTS = {
  "macos-simple": "#8fa3bf", src: "#61afef", app: "#e06c75",
  components: "#56b6c2",
};
export const FolderIcon = ({ name, open = false, size = 16 }) => {
  const tint = FOLDER_TINTS[(name || "").toLowerCase()] || "#dcb67a";
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className="shrink-0" aria-hidden focusable="false">
      {open ? (
        <>
          <path d="M1.3 3.4a1 1 0 0 1 1-1h3.9l1.6 2h5.9a1 1 0 0 1 1 1v1.2H3.1L1.3 12z" fill={tint} opacity="0.55" />
          <path d="M2.9 6.9h11.9a.7.7 0 0 1 .66.95l-1.5 4.3a1.2 1.2 0 0 1-1.13.81H3.6a1.2 1.2 0 0 1-1.14-1.62L1.3 8.15A1.4 1.4 0 0 1 2.9 6.9z" fill={tint} />
        </>
      ) : (
        <path d="M1.3 3.6a1.1 1.1 0 0 1 1.1-1.1h3.8l1.7 2.1h5.7a1.1 1.1 0 0 1 1.1 1.1v6.7a1.1 1.1 0 0 1-1.1 1.1H2.4a1.1 1.1 0 0 1-1.1-1.1z" fill={tint} />
      )}
    </svg>
  );
};

  /* ---------------- Sidebar views ---------------- */
export function TreeNode({ node, depth, pathKey, th, active, expanded, toggleFolder, openFile }) {
  if (!node.kids) {
    const isActive = active === node.path;
    return (
      <button onClick={() => openFile(node.path)}
        className="flex items-center gap-1.5 w-full text-left pr-2 py-[2px] rounded-[4px]"
        style={{ paddingLeft: depth * 12 + 8, background: isActive ? th.selected : undefined, color: isActive ? th.text : th.dim }}
        onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = th.hover; }}
        onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = ""; }}>
        <FileIcon path={node.path} size={15} />
        <span className="truncate" style={{ color: isActive ? th.text : undefined }}>{node.name}</span>
      </button>
    );
  }
  const key = pathKey;
  const open = expanded.has(key);
  return (
    <div>
      <button onClick={() => toggleFolder(key)}
        className="flex items-center gap-1 w-full text-left pr-2 py-[2px] rounded-[4px]"
        style={{ paddingLeft: depth * 12 + 2, color: th.text }}
        onMouseEnter={(e) => { e.currentTarget.style.background = th.hover; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = ""; }}>
        {open ? <ChevronDown size={14} style={{ color: th.dim }} /> : <ChevronRight size={14} style={{ color: th.dim }} />}
        <FolderIcon name={node.name} open={open} size={15} />
        <span className="truncate font-medium">{node.name}</span>
      </button>
      {open && node.kids.map((k) => (
        <TreeNode key={k.path || k.name} node={k} depth={depth + 1} pathKey={k.kids ? (pathKey === "MACOS-SIMPLE" ? k.name : pathKey + "/" + k.name) : k.path} th={th} active={active} expanded={expanded} toggleFolder={toggleFolder} openFile={openFile} />
      ))}
    </div>
  );
}

export function SidebarView({
  th, view, active, expanded, toggleFolder, openFile,
  searchQ, setSearchQ, searchResults,
  commitMsg, setCommitMsg, staged, setStaged, changes, setChanges, committed, setCommitted,
  runDev, runBuild,
}) {
  const t = useT();
  const sideTitle = (txt) => (
    <div className="flex items-center justify-between px-4 pt-3 pb-2">
      <span className="text-[11px] uppercase tracking-[0.08em]" style={{ color: th.dim }}>{txt}</span>
    </div>
  );
  return (
    <div className="flex flex-col h-full min-h-0" style={{ background: th.side, color: th.text }}>
      {view === "explorer" && (
        <>
          {sideTitle(t("vscode.explorer"))}
          <div className="flex-1 overflow-y-auto px-1.5 pb-2 text-[13px]">
            <TreeNode node={TREE} depth={0} pathKey="MACOS-SIMPLE" th={th} active={active} expanded={expanded} toggleFolder={toggleFolder} openFile={openFile} />
          </div>
          <div className="border-t px-4 py-2 space-y-1.5 text-[11px] uppercase tracking-[0.08em]" style={{ borderColor: th.border, color: th.dim }}>
            <div className="flex items-center gap-1"><ChevronRight size={13} />{t("vscode.outline")}</div>
            <div className="flex items-center gap-1"><ChevronRight size={13} />{t("vscode.timeline")}</div>
          </div>
        </>
      )}
      {view === "search" && (
        <>
          {sideTitle(t("vscode.search"))}
          <div className="px-3 pb-2">
            <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder={t("vscode.searchPlaceholder")}
              className="w-full rounded-[4px] px-2 py-1.5 text-[13px] outline-none border"
              style={{ background: th.input, color: th.text, borderColor: th.border }} />
          </div>
          <div className="flex-1 overflow-y-auto px-1.5 pb-2 text-[13px]">
            {searchQ.trim() && searchResults.length === 0 && (
              <div className="px-2 py-1" style={{ color: th.dim }}>{t("vscode.noResults")}</div>
            )}
            {searchResults.map((r) => (
              <div key={r.path} className="mb-1">
                <button onClick={() => openFile(r.path)} className="flex items-center gap-1.5 w-full text-left px-2 py-[2px] rounded-[4px]"
                  onMouseEnter={(e) => { e.currentTarget.style.background = th.hover; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = ""; }}>
                  <FileIcon path={r.path} size={15} />
                  <span className="truncate">{r.path.split("/").pop()}</span>
                  <span className="ml-auto text-[11px]" style={{ color: th.dim }}>{r.lines.length || ""}</span>
                </button>
                {r.lines.map((l) => (
                  <button key={l.n} onClick={() => openFile(r.path)} className="block w-full text-left pl-9 pr-2 py-[1px] truncate rounded-[4px]"
                    style={{ color: th.dim }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = th.hover; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = ""; }}>
                    {l.text}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
      {view === "scm" && (
        <>
          {sideTitle(t("vscode.sourceControl"))}
          <div className="px-3 pb-2 flex gap-1.5">
            <input value={commitMsg} onChange={(e) => setCommitMsg(e.target.value)} placeholder={t("vscode.commitPlaceholder")}
              className="flex-1 min-w-0 rounded-[4px] px-2 py-1.5 text-[13px] outline-none border"
              style={{ background: th.input, color: th.text, borderColor: th.border }} />
            <button title={t("vscode.commit")} onClick={() => {
              if (!commitMsg.trim() || staged.length === 0) return;
              setCommitted(commitMsg.trim()); setStaged([]); setCommitMsg("");
            }} className="px-2 rounded-[4px] text-white shrink-0" style={{ background: "#007acc" }}>
              <Check size={15} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-1.5 pb-2 text-[13px]">
            {committed && <div className="px-2 py-1 text-[12px]" style={{ color: "#4ec9b0" }}>✓ Committed: “{committed}” (simulation)</div>}
            {[
              { label: t("vscode.stagedChanges"), items: staged, action: () => { setChanges((c) => [...c, ...staged]); setStaged([]); }, icon: <ChevronDown size={14} /> },
              { label: t("vscode.changes"), items: changes, action: () => { setStaged((s) => [...s, ...changes]); setChanges([]); }, icon: <Plus size={14} /> },
            ].map((g) => (
              <div key={g.label} className="mb-2">
                <div className="flex items-center gap-1 px-2 py-[2px] text-[11px] uppercase tracking-[0.08em]" style={{ color: th.dim }}>
                  <ChevronDown size={13} />{g.label}<span className="ml-1">{g.items.length}</span>
                  {g.items.length > 0 && <button className="ml-auto" title={g.label} onClick={g.action}>{g.icon}</button>}
                </div>
                {g.items.map((f) => (
                  <button key={f.path} onClick={() => openFile(f.path)} className="flex items-center gap-1.5 w-full text-left px-2 py-[2px] rounded-[4px]"
                    onMouseEnter={(e) => { e.currentTarget.style.background = th.hover; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = ""; }}>
                    <FileIcon path={f.path} size={15} />
                    <span className="truncate">{f.path}</span>
                    <span className="ml-auto font-bold" style={{ color: f.st === "A" ? "#4ec9b0" : "#e8d44d" }}>{f.st}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
      {view === "debug" && (
        <>
          {sideTitle(t("vscode.runDebug"))}
          <div className="px-3 text-[13px] space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex-1 truncate rounded-[4px] border px-2 py-1.5" style={{ borderColor: th.border, background: th.input }}>Launch macos-simple</span>
              <button title="Start the dev server" aria-label="Start the dev server" onClick={runDev} className="shrink-0 grid place-items-center">
                <Play size={16} className="text-[#89d185]" fill="#89d185" />
              </button>
            </div>
            <p style={{ color: th.dim }}>Pressing play runs <button className="underline" onClick={runDev}>npm run dev</button> in the Terminal: when the server is ready, Safari opens on http://localhost:3000 with the result. Edit Desktop.js, press ⌘S, and the preview updates. There is also a pretend <button className="underline" onClick={runBuild}>npm run build</button>.</p>
          </div>
        </>
      )}
      {view === "extensions" && (
        <>
          {sideTitle(t("vscode.extensions"))}
          <div className="px-3 pb-2">
            <input placeholder={t("vscode.extensionsSearch")}
              className="w-full rounded-[4px] px-2 py-1.5 text-[13px] outline-none border"
              style={{ background: th.input, color: th.text, borderColor: th.border }} />
          </div>
          <div className="flex-1 overflow-y-auto px-1.5 pb-2">
            <div className="px-2 py-1 text-[11px] uppercase tracking-[0.08em]" style={{ color: th.dim }}>{t("vscode.installed")}</div>
            {EXTENSIONS.map((x) => (
              <div key={x.name} className="flex gap-2.5 px-2 py-2 rounded-[4px]"
                onMouseEnter={(e) => { e.currentTarget.style.background = th.hover; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = ""; }}>
                <span className="w-9 h-9 rounded-[4px] grid place-items-center text-white font-bold text-[16px] shrink-0" style={{ background: x.color }}>{x.letter}</span>
                <div className="min-w-0">
                  <div className="text-[13px] font-medium truncate">{x.name}</div>
                  <div className="text-[12px] truncate" style={{ color: th.dim }}>{x.desc}</div>
                  <div className="text-[11px] flex items-center gap-2" style={{ color: th.dim }}>
                    <span>{x.pub}</span><span>{x.ver}</span>
                    <span className="px-1.5 py-[1px] rounded-full border" style={{ borderColor: th.border }}>{t("vscode.installed")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
