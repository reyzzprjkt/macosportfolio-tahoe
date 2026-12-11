"use client";
/* Editor: hand-rolled syntax highlighting, editor pane, tabs and breadcrumbs. */
import { useMemo, useRef } from "react";
import { ChevronRight, X } from "lucide-react";
import { SEED_FILES } from "./seeds";
import { FONT } from "./themes";
import { FileIcon, langOf } from "./Explorer";

/* ---------------- Syntax highlighting (hand-rolled) --------------------- */
export const TOKEN_RE = /(\/\/.*$)|(\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|const|let|var|function|new|class|extends|typeof|async|await)\b|\b(return|if|else|for|while|switch|case|break|continue|of|in|do)\b|\b(true|false|null|undefined|this)\b|(\b\d+(?:\.\d+)?\b)|(<\/?[A-Za-z][\w.]*|\/>|>)|([A-Z][\w]*)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)(?==)|([A-Za-z_$][\w$]*)(?=\s*:)/g;

export function tokenizeJS(line, pal) {
  const out = [];
  let last = 0;
  let m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(line))) {
    if (m.index > last) out.push({ t: line.slice(last, m.index), c: pal.plain });
    const [full, com1, com2, str, kw, ctl, lit, num, tag, type, fn, attr, prop] = m;
    const c = com1 || com2 ? pal.com : str ? pal.str : kw ? pal.kw : ctl ? pal.ctl : lit ? pal.kw : num ? pal.num : tag ? pal.tag : type ? pal.type : fn ? pal.fn : attr ? pal.attr : prop ? pal.prop : pal.plain;
    out.push({ t: full, c });
    last = m.index + full.length;
    if (!full) TOKEN_RE.lastIndex++;
  }
  if (last < line.length) out.push({ t: line.slice(last), c: pal.plain });
  return out;
}

export function tokenizeLine(line, lang, pal) {
  if (lang === "Markdown") {
    if (/^\s*#/.test(line)) return [{ t: line, c: pal.head }];
    if (/^\s*[-*\d]/.test(line)) return [{ t: line, c: pal.plain }];
    return [{ t: line, c: pal.plain }];
  }
  if (lang === "JSON") {
    const out = [];
    const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g;
    let last = 0; let m;
    while ((m = re.exec(line))) {
      if (m.index > last) out.push({ t: line.slice(last, m.index), c: pal.plain });
      if (m[1] !== undefined) out.push({ t: m[1], c: m[2] ? pal.prop : pal.str });
      if (m[2]) out.push({ t: m[2], c: pal.plain });
      if (m[3]) out.push({ t: m[3], c: pal.num });
      if (m[4]) out.push({ t: m[4], c: pal.kw });
      last = m.index + m[0].length;
    }
    if (last < line.length) out.push({ t: line.slice(last), c: pal.plain });
    return out;
  }
  if (lang === "CSS") {
    if (/^\s*\/\*/.test(line) || /^\s*\*/.test(line)) return [{ t: line, c: pal.com }];
    const ci = line.indexOf(":");
    if (/^\s*[a-z-]+\s*:/.test(line) && ci > 0 && !line.trim().startsWith("@"))
      return [{ t: line.slice(0, ci), c: pal.prop }, { t: line.slice(ci), c: pal.str }];
    if (/[{}]\s*$/.test(line.trim()) || line.trim().endsWith("{"))
      return [{ t: line, c: pal.tag }];
    return [{ t: line, c: pal.plain }];
  }
  if (lang === "XML") {
    return [{ t: line, c: /</.test(line) ? pal.tag : pal.plain }];
  }
  return tokenizeJS(line, pal);
}

  /* ---------------- Editor ---------------- */
export function EditorPane({ th, active, activeContent, cursor, setCursor, setBuffers }) {
  const taRef = useRef(null);
  const preRef = useRef(null);
  const gutRef = useRef(null);
  const updateCursor = (el) => {
    if (!el) return;
    const upto = el.value.slice(0, el.selectionStart);
    const ln = upto.split("\n").length;
    const col = upto.length - upto.lastIndexOf("\n");
    setCursor({ ln, col });
  };
  const highlighted = useMemo(
    () => activeContent.split("\n").map((ln) => tokenizeLine(ln, langOf(active), th.pal)),
    [activeContent, active, th]
  );
  const syncScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) { preRef.current.scrollTop = ta.scrollTop; preRef.current.scrollLeft = ta.scrollLeft; }
    if (gutRef.current) gutRef.current.scrollTop = ta.scrollTop;
  };
  const onEditorKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.target;
      const { selectionStart: s, selectionEnd: en, value } = ta;
      const next = value.slice(0, s) + "  " + value.slice(en);
      setBuffers((b) => ({ ...b, [active]: next }));
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 2; updateCursor(ta); });
    }
  };
  return (
    <div className="flex flex-1 min-h-0 min-w-0" style={{ background: th.bg }}>
      <div ref={gutRef} className="w-[52px] shrink-0 overflow-hidden select-none pt-3 text-right pr-4"
        style={{ ...FONT, color: th.gutter, background: th.bg }} aria-hidden>
        {highlighted.map((_, i) => (
          <div key={i} style={{ height: 20, color: i + 1 === cursor.ln ? th.text : undefined }}>{i + 1}</div>
        ))}
        <div style={{ height: 12 }} />
      </div>
      <div className="relative flex-1 min-w-0">
        <pre ref={preRef} aria-hidden className="absolute inset-0 overflow-hidden m-0"
          style={{ ...FONT, padding: "12px 16px", color: th.text }}>
          {highlighted.map((toks, i) => (
            <div key={i} style={{ height: 20, whiteSpace: "pre", background: i + 1 === cursor.ln ? th.lineHi : undefined }}>
              {toks.length ? toks.map((tk, j) => <span key={j} style={{ color: tk.c }}>{tk.t}</span>) : " "}
            </div>
          ))}
        </pre>
        <textarea ref={taRef} value={activeContent} wrap="off" spellCheck={false}
          aria-label={active}
          onChange={(e) => { setBuffers((b) => ({ ...b, [active]: e.target.value })); updateCursor(e.target); }}
          onSelect={(e) => updateCursor(e.target)} onClick={(e) => updateCursor(e.target)}
          onKeyUp={(e) => updateCursor(e.target)} onKeyDown={onEditorKeyDown} onScroll={syncScroll}
          className="absolute inset-0 w-full h-full resize-none bg-transparent outline-none whitespace-pre overflow-auto"
          style={{ ...FONT, padding: "12px 16px", color: "transparent", caretColor: th.text }} />
      </div>
    </div>
  );
}

  /* ---------------- Tabs + breadcrumbs ---------------- */
export function TabsRow({ th, openTabs, active, isDirty, patchVS, setCursor, closeTab }) {
  return (
    <div className="flex items-stretch overflow-x-auto shrink-0" style={{ background: th.tabbar }} role="tablist" aria-label="Open editors">
      {openTabs.filter((p) => SEED_FILES[p]).map((p) => {
        const isA = p === active;
        const dirty = isDirty(p);
        return (
          <button key={p} role="tab" aria-selected={isA} onClick={() => { patchVS({ active: p }); setCursor({ ln: 1, col: 1 }); }}
            className="group flex items-center gap-1.5 pl-3 pr-2 h-[35px] text-[13px] shrink-0 border-r"
            style={{ background: isA ? th.tabActive : th.tabInactive, color: isA ? th.text : th.dim, borderColor: th.border }}>
            <FileIcon path={p} size={14} />
            <span className="whitespace-nowrap">{p.split("/").pop()}</span>
            <span className="relative w-4 h-4 grid place-items-center" onClick={(e) => { e.stopPropagation(); closeTab(p); }}>
              {dirty
                ? <span className="w-2 h-2 rounded-full" style={{ background: th.text }} />
                : <X size={13} className="opacity-0 group-hover:opacity-70" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Breadcrumbs({ th, active }) {
  return active ? (
    <div className="flex items-center gap-1 px-3 h-[24px] text-[12px] shrink-0 overflow-x-auto whitespace-nowrap" style={{ color: th.dim, background: th.bg }}>
      {active.split("/").map((seg, i, arr) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight size={12} />}
          <span style={i === arr.length - 1 ? { color: th.text } : undefined} className="flex items-center gap-1">
            {i === arr.length - 1 && <FileIcon path={active} size={13} />}{seg}
          </span>
        </span>
      ))}
    </div>
  ) : null;
}
