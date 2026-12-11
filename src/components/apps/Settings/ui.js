"use client";
/* Settings building blocks: Toggle, Card, Row, segmented controls, popup. */
import { useState } from "react";
import { ChevronRight, Check, ChevronsUpDown } from "lucide-react";

/* ================= Shared building blocks ================= */

export const Toggle = ({ on, onClick }) => (
  <button onClick={onClick} aria-pressed={on}
    className="w-11 h-[26px] shrink-0 rounded-full p-0.5 transition-colors bg-neutral-300 dark:bg-neutral-600"
    style={on ? { background: "var(--accent, #0A84FF)" } : undefined}>
    <span className={`block w-5 h-5 bg-white rounded-full shadow transition-transform ${on ? "translate-x-5" : ""}`} />
  </button>
);

export const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl bg-white dark:bg-white/[0.05] ring-1 ring-black/[0.06] dark:ring-white/[0.08] divide-y divide-black/[0.06] dark:divide-white/[0.07] overflow-hidden ${className}`}>{children}</div>
);

export const Row = ({ children, className = "" }) => (
  <div className={`flex items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] ${className}`}>{children}</div>
);

export const PaneTitle = ({ children }) => <h2 className="text-xl font-semibold mb-4 mt-0.5">{children}</h2>;

export const SubTitle = ({ children }) => <h2 className="text-lg font-semibold mb-3 mt-1">{children}</h2>;

export const SectionLabel = ({ children }) => <div className="font-medium mt-5 mb-1.5 text-[13px]">{children}</div>;

export const Note = ({ children }) => <p className="text-xs text-neutral-500 dark:text-white/50 mt-3 leading-relaxed">{children}</p>;

export const Muted = ({ children }) => <span className="text-neutral-500 dark:text-white/50">{children}</span>;

/* Self-contained (cosmetic) toggle row — local state only. */
export function CToggle({ label, sub, defaultOn = false }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <Row>
      <div className="flex-1 min-w-0">
        <div>{label}</div>
        {sub && <div className="text-xs text-neutral-500 dark:text-white/50">{sub}</div>}
      </div>
      <Toggle on={on} onClick={() => setOn(!on)} />
    </Row>
  );
}

/* Self-contained checkbox row (Spotlight categories). */
export function CCheck({ label, defaultOn = true }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <Row>
      <button onClick={() => setOn(!on)} aria-pressed={on} style={on ? { background: "var(--accent, #0A84FF)" } : undefined} className={`w-[18px] h-[18px] rounded-[5px] grid place-items-center shrink-0 ${on ? "text-white" : "ring-1 ring-black/25 dark:ring-white/30"}`}>
        {on && <Check size={12} />}
      </button>
      <span className="flex-1">{label}</span>
    </Row>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="flex rounded-lg bg-black/[0.06] dark:bg-white/10 p-0.5 text-xs shrink-0">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} style={value === o.value ? { background: "var(--accent, #0A84FF)" } : undefined} className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${value === o.value ? "text-white shadow-sm font-medium" : "opacity-70 hover:opacity-100"}`}>{o.label}</button>
      ))}
    </div>
  );
}

export function ChevRow({ label, right }) {
  return (
    <button className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
      <span className="flex-1">{label}</span>
      {right && <Muted>{right}</Muted>}
      <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
    </button>
  );
}

/* macOS-style popup button + dropdown (highlight colour, folder colour,
   sidebar icon size). Options carry a `value`; closes on pick or on a
   click anywhere else (transparent fixed catcher). */
export function Popup({ button, options, onPick, width = "w-52" }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-block shrink-0">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-md bg-black/[0.05] dark:bg-white/10 hover:bg-black/[0.09] dark:hover:bg-white/[0.15] pl-2 pr-1.5 py-1 text-[13px] transition-colors">
        {button}
        <ChevronsUpDown size={13} className="opacity-50 shrink-0" />
      </button>
      {open && (
        <>
          <span className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <span className={`absolute right-0 top-full mt-1 z-50 ${width} block rounded-xl bg-white/95 dark:bg-neutral-800/95 backdrop-blur-xl shadow-2xl ring-1 ring-black/10 dark:ring-white/15 p-1`}>
            {options.map((o) => (
              <button key={o.key} onClick={() => { onPick(o.value); setOpen(false); }}
                className="flex w-full items-center gap-2 px-2 py-1.5 rounded-lg text-left text-[13px] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]">
                <span className="w-4 shrink-0">{o.checked && <Check size={13} />}</span>
                {o.dot && <span className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/10" style={{ background: o.dot }} />}
                <span className="flex-1">{o.label}</span>
              </button>
            ))}
          </span>
        </>
      )}
    </span>
  );
}

/* MacBook Pro front-view illustration (CSS/SVG-free): black bezel, the
   Monterey wallpaper on screen, aluminium deck with a notch. Used by the
   Apple Account device view. */
export function MacBookArt({ width = 168 }) {
  const deckW = width + 46;
  return (
    <div className="mx-auto select-none" style={{ width: deckW }} aria-hidden>
      <div className="mx-auto rounded-[8px] bg-neutral-800 dark:bg-black p-[6px] ring-1 ring-black/30 shadow-lg" style={{ width, height: Math.round(width * 0.64) }}>
        <div className="w-full h-full rounded-[3px]" style={{ background: "url('/wallpapers/monterey-light.jpg') center / cover no-repeat" }} />
      </div>
      <div className="mx-auto h-[8px] rounded-b-[10px] bg-gradient-to-b from-neutral-200 to-neutral-400 dark:from-neutral-500 dark:to-neutral-700 ring-1 ring-black/10 relative" style={{ width: deckW }}>
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-16 h-[3px] rounded-b-md bg-black/15" />
      </div>
    </div>
  );
}
