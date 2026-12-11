"use client";
/* Command palette: fuzzy matching, palette state/logic (useCommandPalette), overlay. */
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { ALL_FILES } from "./seeds";
import { FileIcon } from "./Explorer";

export const fuzzy = (text, q) => {
  const s = text.toLowerCase(); const needle = q.toLowerCase();
  let i = 0;
  for (const ch of s) if (ch === needle[i]) i++;
  return i >= needle.length;
};

export function useCommandPalette({ openFile, saveFile, active, runBuild, setPanel, setSidebar, theme, patchVS, closeTab }) {
  const [palette, setPalette] = useState(null); // null | "commands" | "files"
  const [palQ, setPalQ] = useState("");
  const [palIdx, setPalIdx] = useState(0);

  /* ---------------- Command palette ---------------- */
  const commands = [
    { title: "Open File…", hint: "⌘P", run: () => { setPalette("files"); setPalQ(""); setPalIdx(0); } },
    { title: "Save File", hint: "⌘S", run: () => saveFile(active) },
    { title: "Run Build in Terminal", hint: "", run: runBuild },
    { title: "Toggle Terminal Panel", hint: "", run: () => setPanel((v) => !v) },
    { title: "Toggle Sidebar", hint: "", run: () => setSidebar((v) => !v) },
    { title: theme === "dark" ? "Switch to Light Modern Theme" : "Switch to One Dark Pro Theme", hint: "", run: () => patchVS({ theme: theme === "dark" ? "light" : "dark" }) },
    { title: "Close Active File", hint: "", run: () => active && closeTab(active) },
  ];
  const palItems = palette === "files"
    ? ALL_FILES.filter((p) => fuzzy(p, palQ)).map((p) => ({ key: p, title: p.split("/").pop(), sub: p, badge: p, run: () => openFile(p) }))
    : palette === "commands"
      ? commands.filter((c) => fuzzy(c.title, palQ)).map((c) => ({ key: c.title, title: c.title, sub: "", hint: c.hint, run: c.run }))
      : [];
  const runPalItem = (item) => {
    if (!item) return;
    if (!(palette === "commands" && item.title === "Open File…")) setPalette(null);
    item.run();
  };
  const openPalette = (mode) => { setPalette(mode); setPalQ(""); setPalIdx(0); };

  return { palette, setPalette, palQ, setPalQ, palIdx, setPalIdx, palItems, runPalItem, openPalette };
}

  /* ---------------- Command palette overlay ---------------- */
export function PaletteView({ th, theme, palette, setPalette, palQ, setPalQ, palIdx, setPalIdx, palItems, runPalItem }) {
  const t = useT();
  return palette && (
    <div className="absolute inset-0 z-50" onClick={() => setPalette(null)}>
      <div className="mx-auto mt-2 w-[min(580px,92%)] rounded-lg shadow-2xl border overflow-hidden"
        style={{ background: theme === "dark" ? "#21252b" : "#ffffff", borderColor: th.border, color: th.text }}
        onClick={(e) => e.stopPropagation()}>
        <input autoFocus value={palQ} placeholder={t("vscode.commandPlaceholder")}
          onChange={(e) => { setPalQ(e.target.value); setPalIdx(0); }}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); runPalItem(palItems[Math.min(palIdx, palItems.length - 1)]); }
            if (e.key === "ArrowDown") { e.preventDefault(); setPalIdx((i) => Math.min(i + 1, palItems.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setPalIdx((i) => Math.max(i - 1, 0)); }
            if (e.key === "Escape") setPalette(null);
          }}
          className="w-full px-3 py-2.5 text-[13px] outline-none border-b bg-transparent"
          style={{ borderColor: th.border, color: th.text }} aria-label="Command palette" />
        <div className="max-h-[320px] overflow-y-auto py-1">
          {palItems.length === 0 && <div className="px-3 py-2 text-[13px]" style={{ color: th.dim }}>{t("vscode.noResults")}</div>}
          {palItems.slice(0, 14).map((it, i) => (
            <button key={it.key + it.title} onClick={() => runPalItem(it)}
              className="flex items-center gap-2 w-full text-left px-3 py-[5px] text-[13px]"
              style={{ background: i === Math.min(palIdx, palItems.length - 1) ? (theme === "dark" ? "#2c313a" : "#e4e6f1") : undefined }}
              onMouseEnter={() => setPalIdx(i)}>
              {it.badge && <FileIcon path={it.badge} size={14} />}
              <span className="truncate">{it.title}</span>
              {it.sub && <span className="truncate text-[12px]" style={{ color: th.dim }}>{it.sub}</span>}
              {it.hint && <span className="ml-auto text-[12px]" style={{ color: th.dim }}>{it.hint}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
