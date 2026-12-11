"use client";
/* Terminal: fake shell + dev-server/build logic (useTerminal) and the bottom panel. */
import { useEffect, useRef, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { open } from "../shared";
import { TREE, nodeAtPath } from "./seeds";
import { FONT } from "./themes";

export const OUTPUT_LINES = [
  "[Info] Extension host started (simulation).",
  "[Info] Git: git version 2.47.0 — scanning workspace “macos-simple”.",
  "[Info] Prettier: all formatters registered.",
  "[Warning] This Output panel is decorative — the editor and terminal are the real parts.",
  "[Info] Window ready. Just Do It.",
];

export const BUILD_LINES = [
  "   ▲ Next.js 16.0.0",
  "   Creating an optimized production build ...",
  " ✓ Compiled successfully in 2.3s",
  "   Linting and checking validity of types ...",
  "   Collecting page data ...",
  "   Generating static pages (5/5)",
  "   Finalizing page optimization ...",
  "",
  "Route (app)                 Size     First Load JS",
  "┌ ○ /                       142 kB        287 kB",
  "└ ○ /_not-found               0 B        145 kB",
  "",
  "✓ Build finished — a simulation, no files were harmed.",
];

export function useTerminal({ isPhone, edits, panel, panelTab, setPanel, setPanelTab }) {
  const [termLines, setTermLines] = useState([
    { t: "Last login: today on ttys000 (simulation)", d: true },
    { t: "Type “help” to see what this little shell can do.", d: true },
  ]);
  const [termIn, setTermIn] = useState("");
  const [cwd, setCwd] = useState([]);
  const [building, setBuilding] = useState(false);
  /* The dev server's running state lives in the store (`devServer`), not
     in local state: Safari reads the same flag to decide whether
     localhost:3000 shows the live preview or the "Can't Connect" page,
     and the flag survives this component remounting (the phone shell
     swaps apps by unmounting them) — like a server left running in the
     background. Ctrl+C / the Stop button clear it via stopDev. */
  const devRunning = useStore((s) => s.devServer.running);
  const setDevServer = useStore((s) => s.setDevServer);
  const termEndRef = useRef(null);
  const timersRef = useRef([]);
  const devTimersRef = useRef([]);
  useEffect(() => () => { timersRef.current.forEach(clearTimeout); }, []);
  useEffect(() => { termEndRef.current?.scrollIntoView({ block: "nearest" }); }, [termLines, panel, panelTab]);

  /* ---------------- Terminal ---------------- */
  const prompt = `rizqi@MacBook-Pro ${cwd.length ? cwd[cwd.length - 1] : "macos-simple"} % `;
  const pushLines = (arr) => setTermLines((ls) => [...ls, ...arr.map((x) => (typeof x === "string" ? { t: x } : x))]);
  const runBuild = () => {
    if (building) { setPanel(true); setPanelTab("terminal"); return; }
    setPanel(true); setPanelTab("terminal"); setBuilding(true);
    pushLines([prompt + "npm run build", ""]);
    BUILD_LINES.forEach((line, i) => {
      timersRef.current.push(setTimeout(() => {
        pushLines([line]);
        if (i === BUILD_LINES.length - 1) setBuilding(false);
      }, 260 * (i + 1)));
    });
  };
  const devLater = (fn, ms) => {
    const id = setTimeout(fn, ms);
    devTimersRef.current.push(id);
    timersRef.current.push(id);
  };
  const stopDev = () => {
    if (!devRunning) return;
    devTimersRef.current.forEach(clearTimeout);
    devTimersRef.current = [];
    setDevServer({ running: false });
    pushLines(["^C", " ✓ Dev server stopped. The prompt is yours again."]);
  };
  const runDev = () => {
    setPanel(true); setPanelTab("terminal");
    if (devRunning) return;
    setDevServer({ running: true, url: "http://localhost:3000" });
    const readyMs = 1050 + Math.floor(Math.random() * 500);
    const boot = [
      "",
      "> macos-simple@1.0.0 dev",
      "> next dev",
      "",
      "   ▲ Next.js 16.0.0",
      "   - Local:        http://localhost:3000",
      "   - Network:      http://192.168.1.8:3000",
      "",
      " ✓ Starting...",
    ];
    boot.forEach((line, i) => devLater(() => pushLines([line]), 190 * (i + 1)));
    const readyAt = 190 * boot.length + 350;
    devLater(() => {
      pushLines([` ✓ Ready in ${readyMs}ms`, " Opening Safari → http://localhost:3000"]);
      /* The payoff: Safari opens by itself on the result. The request
         field navigates Safari's active tab (it consumes it on mount /
         on change); on desktop we also raise the Safari window, while
         on a phone the iOS shell watches the same request and swaps the
         fullscreen app to Safari. */
      const st = useStore.getState();
      st.set({ safariRequest: { url: "localhost:3000", nonce: Date.now() } });
      if (!isPhone) open("safari");
    }, readyAt);
    const traffic = [
      " ○ Compiling / ...",
      " ✓ Compiled / in 640ms (86 modules)",
      " GET / 200 in 148ms",
      " GET /favicon.ico 200 in 21ms",
      " GET / 200 in 34ms",
    ];
    traffic.forEach((line, i) => devLater(() => pushLines([line]), readyAt + 650 * (i + 1)));
  };
  const runInstall = () => {
    const lines = ["", "added 128 packages, and audited 129 packages in 3s", "", "found 0 vulnerabilities"];
    lines.forEach((line, i) => {
      timersRef.current.push(setTimeout(() => pushLines([line]), 320 * (i + 1)));
    });
  };
  const runCommand = (raw) => {
    const cmd = raw.trim();
    pushLines([prompt + raw]);
    if (!cmd) return;
    const [head, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ");
    if (head === "clear") { setTermLines([]); return; }
    if (head === "help") return pushLines(["Available commands:", "  help            show this list", "  ls              list files here", "  cd <folder>     move around (visual only)", "  pwd             print working directory", "  echo <text>     say something back", "  date            current date and time", "  whoami          who are you?", "  clear           wipe the terminal", "  npm install     install dependencies (the fast, fake kind)", "  npm run dev     start the dev server — Ctrl+C stops it", "  npm run build   try it — you know you want to"]);
    if (head === "ls") {
      const node = nodeAtPath(cwd) || TREE;
      return pushLines([(node.kids || []).map((k) => (k.kids ? k.name + "/" : k.name)).join("   ")]);
    }
    if (head === "pwd") return pushLines(["/Users/rizqi/macos-simple" + (cwd.length ? "/" + cwd.join("/") : "")]);
    if (head === "cd") {
      if (!arg || arg === "~" || arg === "/") { setCwd([]); return; }
      if (arg === "..") { setCwd((c) => c.slice(0, -1)); return; }
      const node = nodeAtPath(cwd) || TREE;
      const kid = (node.kids || []).find((k) => k.kids && k.name === arg);
      if (kid) { setCwd((c) => [...c, arg]); return; }
      return pushLines([`cd: no such file or directory: ${arg}`]);
    }
    if (head === "echo") return pushLines([arg]);
    if (head === "date") return pushLines([new Date().toString()]);
    if (head === "whoami") return pushLines(["rizqi"]);
    if (head === "npm" && rest.join(" ") === "run build") return runBuild();
    if (head === "npm" && rest.join(" ") === "run dev") return runDev();
    if (head === "npm" && (rest[0] === "install" || rest[0] === "i")) return runInstall();
    return pushLines([`zsh: command not found: ${head}`]);
  };

  /* Hot reload: while the dev server runs, every ⌘S save (which is the
     only thing that replaces the `vscode.edits` object) makes the
     terminal report a recompile + a fresh GET — and Safari's preview
     re-renders from the same saved contents, so the two stay in sync. */
  const prevEditsRef = useRef(null);
  useEffect(() => {
    if (prevEditsRef.current === null) { prevEditsRef.current = edits; return; }
    if (prevEditsRef.current === edits) return;
    prevEditsRef.current = edits;
    if (!devRunning) return;
    const ms = 140 + Math.floor(Math.random() * 420);
    const get = 18 + Math.floor(Math.random() * 90);
    pushLines([" ○ Compiling / ...", ` ✓ Compiled / in ${ms}ms`, ` GET / 200 in ${get}ms`]);
  }, [edits, devRunning]);

  return {
    termLines, termIn, setTermIn, prompt, building, devRunning,
    pushLines, runBuild, runDev, stopDev, runCommand, termEndRef,
  };
}

  /* ---------------- Bottom panel ---------------- */
export function BottomPanel({
  th, isPhone, panel, panelTab, setPanel, setPanelTab,
  devRunning, stopDev, pushLines, termLines, termIn, setTermIn, runCommand, prompt, termEndRef,
}) {
  const t = useT();
  return panel && (
    <div className="shrink-0 flex flex-col border-t" style={{ height: isPhone ? "46%" : 212, background: th.panel, borderColor: th.border }}>
      <div className="flex items-center gap-4 px-3 h-[32px] text-[11px] uppercase tracking-[0.08em]" style={{ color: th.dim }}>
        {[["problems", t("vscode.problems")], ["output", t("vscode.output")], ["terminal", t("vscode.terminal")]].map(([id, label]) => (
          <button key={id} onClick={() => setPanelTab(id)} className="h-full flex items-center gap-1"
            style={{ color: panelTab === id ? th.text : undefined, borderBottom: panelTab === id ? `1px solid ${th.text}` : "1px solid transparent" }}>
            {label}
            {id === "problems" && <span>0</span>}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-2 normal-case tracking-normal">
          {panelTab === "terminal" && devRunning && (
            <button title="Stop dev server (Ctrl+C)" aria-label="Stop dev server" onClick={stopDev}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] normal-case tracking-normal"
              style={{ color: "#e06c75", background: "rgba(224,108,117,0.12)" }}>
              ⌃C Stop
            </button>
          )}
          {panelTab === "terminal" && (
            <button title="New terminal" onClick={() => pushLines([""])}><Plus size={15} /></button>
          )}
          <button title="Close panel" aria-label="Close panel" onClick={() => { stopDev(); setPanel(false); }}><X size={15} /></button>
        </span>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-2" style={{ ...FONT, fontSize: 12.5, color: th.text }}>
        {panelTab === "problems" && (
          <div className="flex items-center gap-2 py-2" style={{ fontFamily: "inherit", fontSize: 13 }}>
            <Check size={15} className="text-[#89d185]" /> No problems have been detected in the workspace.
          </div>
        )}
        {panelTab === "output" && OUTPUT_LINES.map((l, i) => <div key={i} className="whitespace-pre-wrap">{l}</div>)}
        {panelTab === "terminal" && (
          <div onClick={() => document.getElementById("vscode-term-input")?.focus()}>
            {termLines.map((l, i) => <div key={i} className="whitespace-pre-wrap break-words" style={l.d ? { color: th.dim } : undefined}>{l.t || " "}</div>)}
            {devRunning ? (
              <form className="flex items-center" onSubmit={(e) => e.preventDefault()}>
                <input id="vscode-term-input" value="" onChange={() => {}} autoFocus
                  onKeyDown={(e) => { if (e.ctrlKey && e.key.toLowerCase() === "c") { e.preventDefault(); stopDev(); } }}
                  className="w-[2ch] bg-transparent outline-none" style={{ ...FONT, fontSize: 12.5, color: th.text, caretColor: th.text }}
                  autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Dev server running — Ctrl+C to stop" />
                <span style={{ color: th.dim }}>— dev server running, Ctrl+C to stop</span>
              </form>
            ) : (
              <form className="flex items-center" onSubmit={(e) => { e.preventDefault(); runCommand(termIn); setTermIn(""); }}>
                <span className="whitespace-pre shrink-0">{prompt}</span>
                <input id="vscode-term-input" value={termIn} onChange={(e) => setTermIn(e.target.value)}
                  className="flex-1 min-w-0 bg-transparent outline-none" style={{ ...FONT, fontSize: 12.5, color: th.text }}
                  autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Terminal input" />
              </form>
            )}
            <div ref={termEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}
