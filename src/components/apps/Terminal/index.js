"use client";
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  Users,
} from "lucide-react";
import { ME, SOCIALS, PROJECTS, SKILLS } from "@/constants/data";
import { HOME_PATH, nodeAt } from "@/constants/fs";
import { useStore } from "@/store/useStore";
import { appById, open } from "../shared";

/* ================= Terminal — a shell over the same virtual FS ================= */
export function Terminal() {
  /* Reads and writes the SAME shared FS as Finder (store state), so a rename
     or `mkdir` here shows up in Finder immediately — and vice versa. */
  const fsRoot = useStore((s) => s.fsRoot);
  const fsCreate = useStore((s) => s.fsCreate);
  const fsMove = useStore((s) => s.fsMove);
  const fsRename = useStore((s) => s.fsRename);
  const fsTouch = useStore((s) => s.fsTouch);
  const fsTrash = useStore((s) => s.fsTrash);
  const resetDemoData = useStore((s) => s.resetDemoData);
  const [cwd, setCwd] = useState(HOME_PATH);
  const [lines, setLines] = useState(["Last login: " + dayjs().format("ddd MMM D HH:mm:ss") + " on ttys000", "Welcome to Terminal on macOS. Type `help` to begin — try `ls`, `cd Projects`, `cat README.md`."]);
  const [cmd, setCmd] = useState("");
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollTo(0, ref.current.scrollHeight); }, [lines]);
  // If the folder we were standing in got moved/trashed elsewhere, fall back home.
  const baseCwd = nodeAt(fsRoot, cwd) ? cwd : HOME_PATH;
  const dispPath = baseCwd.length >= 2 && baseCwd[0] === "Users" && baseCwd[1] === "rizqi" ? "~" + (baseCwd.length > 2 ? "/" + baseCwd.slice(2).join("/") : "") : "/" + baseCwd.join("/");
  const resolve = (input) => {
    if (!input) return baseCwd;
    let parts = input.startsWith("/") ? [] : input === "~" || input.startsWith("~/") ? [] : [...baseCwd];
    let segs = input.replace(/^~\//, "").split("/").filter((sg) => sg && sg !== ".");
    if (input === "~") return [...HOME_PATH];
    if (input.startsWith("~/")) parts = [...HOME_PATH];
    for (const sg of segs) { if (sg === "..") parts.pop(); else parts.push(sg); }
    return parts;
  };
  const run = (raw) => {
    const c = raw.trim(); const [base, ...args] = c.split(/\s+/); const low = base.toLowerCase(); const arg = args.join(" ").replace(/["']/g, "");
    const out = [`rizqi@MacBook-Pro ${dispPath} % ${c}`];
    const node = nodeAt(fsRoot, baseCwd);
    const todayStr = dayjs().format("YYYY-MM-DD");
    if (low === "help") out.push("Shell: pwd, ls [path], cd <dir>, cat <file>, mkdir <dir>, touch <file>, mv <src> <dst>, rm [-r] <file>, echo, date, whoami, hostname, clear, open <app>", "Portfolio: about, projects, skills, socials, neofetch · Demo: reset-demo (restore files, notes & calendar)");
    else if (low === "pwd") out.push("/" + baseCwd.join("/"));
    else if (low === "whoami") out.push("rizqi");
    else if (low === "hostname") out.push("MacBook-Pro");
    else if (low === "date") out.push(dayjs().format("ddd MMM D HH:mm:ss [WIB] YYYY"));
    else if (low === "echo") out.push(arg);
    else if (low === "ls") {
      const p = arg ? resolve(arg) : baseCwd; const n = nodeAt(fsRoot, p);
      if (!n) out.push(`ls: ${arg}: No such file or directory`);
      else if (n.t !== "dir") out.push(n.n);
      else out.push((n.kids || []).map((k) => (k.t === "dir" ? k.n + "/" : k.n)).join("   ") || "(empty)");
    }
    else if (low === "cd") {
      if (!arg || arg === "~") setCwd(HOME_PATH);
      else { const p = resolve(arg); const n = nodeAt(fsRoot, p); if (!n) out.push(`cd: no such file or directory: ${arg}`); else if (n.t !== "dir") out.push(`cd: not a directory: ${arg}`); else setCwd(p); }
    }
    else if (low === "cat") {
      if (!arg) out.push("usage: cat <file>");
      else { const n = nodeAt(fsRoot, resolve(arg)); if (!n) out.push(`cat: ${arg}: No such file or directory`); else if (n.t === "dir") out.push(`cat: ${arg}: Is a directory`); else if (n.content) out.push(...n.content.split("\n")); else out.push(`cat: ${arg}: binary file (preview it in Finder with Quick Look)`); }
    }
    else if (low === "mkdir") {
      if (!arg) out.push("usage: mkdir <directory>");
      else {
        const p = resolve(arg); const parentPath = p.slice(0, -1); const parent = nodeAt(fsRoot, parentPath);
        if (nodeAt(fsRoot, p)) out.push(`mkdir: ${arg}: File exists`);
        else if (!parent || parent.t !== "dir") out.push(`mkdir: ${arg}: No such file or directory`);
        else if (!fsCreate("fs", parentPath, { n: p[p.length - 1], t: "dir", mod: todayStr, kids: [] })) out.push(`mkdir: ${arg}: File exists`);
      }
    }
    else if (low === "touch") {
      if (!arg) out.push("usage: touch <file>");
      else {
        const p = resolve(arg); const n = nodeAt(fsRoot, p);
        if (n) fsTouch("fs", p);
        else {
          const parentPath = p.slice(0, -1); const parent = nodeAt(fsRoot, parentPath);
          if (!parent || parent.t !== "dir") out.push(`touch: ${arg}: No such file or directory`);
          else if (!fsCreate("fs", parentPath, { n: p[p.length - 1], t: "file", kind: "Text Document", size: "1 KB", mod: todayStr, content: "" })) out.push(`touch: ${arg}: File exists`);
        }
      }
    }
    else if (low === "mv") {
      const ops = args.map((a) => a.replace(/["']/g, ""));
      if (ops.length < 2) out.push("usage: mv <source> <destination>");
      else {
        let handled = false;
        // Try every split point so names containing spaces still resolve.
        for (let i = 1; i < ops.length && !handled; i++) {
          const srcStr = ops.slice(0, i).join(" "); const dstStr = ops.slice(i).join(" ");
          const srcPath = resolve(srcStr); const srcNode = nodeAt(fsRoot, srcPath);
          if (!srcNode) continue;
          const dstPath = resolve(dstStr); const dstNode = nodeAt(fsRoot, dstPath);
          if (dstNode && dstNode.t === "dir") {
            if (fsMove("fs", srcPath, dstPath)) handled = true;
            else { out.push(`mv: rename ${srcStr} to ${dstStr}: File exists`); handled = true; }
          } else if (dstNode) { out.push(`mv: ${dstStr}: File exists`); handled = true; }
          else {
            const parentPath = dstPath.slice(0, -1); const parent = nodeAt(fsRoot, parentPath);
            if (!parent || parent.t !== "dir") { out.push(`mv: rename ${srcStr} to ${dstStr}: No such file or directory`); handled = true; }
            else if (fsMove("fs", srcPath, parentPath) && fsRename("fs", [...parentPath, srcNode.n], dstPath[dstPath.length - 1])) handled = true;
            else { out.push(`mv: rename ${srcStr} to ${dstStr}: File exists`); handled = true; }
          }
        }
        if (!handled) out.push(`mv: ${ops[0]}: No such file or directory`);
      }
    }
    else if (low === "rm") {
      const ops = args.map((a) => a.replace(/["']/g, ""));
      const recursive = ops[0] === "-r" || ops[0] === "-rf" || ops[0] === "-fr";
      const target = (recursive ? ops.slice(1) : ops).join(" ");
      if (!target) out.push("usage: rm [-r] <file>");
      else {
        const p = resolve(target); const n = nodeAt(fsRoot, p);
        if (p.length === 0) out.push(`rm: ${target}: Permission denied`);
        else if (!n) out.push(`rm: ${target}: No such file or directory`);
        else if (n.t === "dir" && !recursive) out.push(`rm: ${target}: is a directory`);
        else if (fsTrash("fs", p)) out.push(`Moved "${n.n}" to the Trash — empty it from the Trash app to delete it for good.`);
        else out.push(`rm: ${target}: No such file or directory`);
      }
    }
    else if (low === "reset-demo") { resetDemoData(); setCwd(HOME_PATH); out.push("Demo data reset: files, notes, calendar events and trash restored to their defaults."); }
    else if (low === "about") out.push(`${ME.name} — ${ME.title}. "${ME.tagline}" Based in ${ME.location}. Files live in Finder — try \`cd ~/Documents && cat "About Me.txt"\` (spaces need no quotes here, just type the name).`);
    else if (low === "projects") PROJECTS.forEach((p) => out.push(`• ${p.name} (${p.year}) — ${p.type}`));
    else if (low === "skills") SKILLS.forEach((g) => out.push(`${g.group}: ${g.items.join(", ")}`));
    else if (low === "socials") SOCIALS.forEach((s) => out.push(`${s.name}: ${s.url}`));
    else if (low === "neofetch") out.push("  ██████╗   rizqi@MacBook-Pro", " ██╔═══██╗  OS: macOS 26.1 (web)", " ██║   ██║  Host: Portfolio Desktop", " ╚██████╔╝  Shell: vibe-term 2.0", "  ╚═════╝   Stack: Next.js · React · Tailwind", `             Uptime: since you opened this tab`);
    else if (low === "clear") { setLines([]); setCmd(""); return; }
    else if (low === "open") { const id = arg.toLowerCase(); if (appById(id)) { out.push(`Opening ${appById(id).title}…`); open(id); } else out.push(`open: app not found: ${arg}`); }
    else if (low) out.push(`zsh: command not found: ${base} — try \`help\``);
    setLines((l) => [...l, ...out]); setCmd("");
  };
  return (
    <div className="h-full bg-[#1e1e1e]/95 text-neutral-200 font-mono text-[12.5px] p-3 flex flex-col" onClick={() => document.getElementById("term-in")?.focus()}>
      <div ref={ref} className="flex-1 overflow-auto whitespace-pre-wrap leading-relaxed">{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); run(cmd); }} className="flex gap-2 pt-1 shrink-0">
        <span className="text-emerald-400 whitespace-nowrap">rizqi@MacBook-Pro</span><span className="text-sky-300 whitespace-nowrap">{dispPath}</span><span>%</span>
        <input id="term-in" autoFocus value={cmd} onChange={(e) => setCmd(e.target.value)} className="flex-1 bg-transparent outline-none text-neutral-100 min-w-0" />
      </form>
    </div>
  );
}
