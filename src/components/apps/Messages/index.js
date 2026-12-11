"use client";
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import {
  ArrowUp, ChevronLeft, ChevronRight, Mic, MoreHorizontal, Phone, Plus, Search, Send, SquarePen, Video, X,
} from "lucide-react";
import { useT } from "@/lib/i18n";
import { usePhone } from "@/lib/usePhone";

/* Seed conversations — exported so Notification Center (Desktop.js) can
   show the latest snippet per thread from the same data. `ts` (last
   activity) and `unread` only surface in the phone layout's list rows;
   the Mac layout renders exactly what it always has. */
export const INITIAL_CONVS = [
  { id: "sinta", name: "Sinta", color: "from-pink-400 to-rose-500", ts: dayjs().subtract(24, "minute").toISOString(), unread: 1, msgs: [{ me: false, t: "Hi Rizqi! Love your macOS portfolio 😄" }, { me: true, t: "Thanks! It runs entirely in the browser." }, { me: false, t: "Can you build one for my brand?" }] },
  { id: "bima", name: "Bima", color: "from-sky-400 to-blue-600", ts: dayjs().subtract(3, "hour").toISOString(), unread: 0, msgs: [{ me: false, t: "The Windows portfolio demo was 🔥" }, { me: true, t: "Glad you liked it! Settings actually works 😄" }] },
  { id: "rina", name: "Bu Rina", color: "from-amber-400 to-orange-500", ts: dayjs().subtract(26, "hour").toISOString(), unread: 1, msgs: [{ me: false, t: "Website-nya bagus sekali, nak Rizqi!" }] },
];

/* List-row time, iOS style: clock time today, "Yesterday", else a date. */
const fmtListTime = (ts, t) => {
  const d = dayjs(ts);
  if (d.isSame(dayjs(), "day")) return d.format("HH:mm");
  if (d.isSame(dayjs().subtract(1, "day"), "day")) return t("messages.yesterday");
  return d.format("DD/MM/YYYY");
};

/* Gradient initial avatar — the phone layout's rows and header. */
const PhoneAvatar = ({ c, size }) => (
  <span className={`rounded-full bg-gradient-to-br ${c.color} grid place-items-center text-white font-semibold shrink-0 select-none`}
    style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}>
    {c.name[0]}
  </span>
);

export function Messages() {
  const t = useT();
  const phone = usePhone();
  const REPLIES = ["Sounds good! 👍", "Haha yes, exactly.", "Let's jump on a call tomorrow?", "Nice — send me the link when it's live!", "Perfect, thanks Rizqi!"];
  const [convs, setConvs] = useState(INITIAL_CONVS);
  const [active, setActive] = useState("sinta");
  const [v, setV] = useState("");
  const [query, setQuery] = useState(""); // phone list search
  const [mobileOpen, setMobileOpen] = useState(false); // phone: conversation pushed over the list
  const scrollRef = useRef(null);
  /* What the reader is actually looking at right now — read by the
     auto-reply timer so a reply that lands while the phone shows the
     list counts as unread, exactly like the real thing. */
  const viewRef = useRef({ phone: false, mobileOpen: false, active: "sinta" });
  viewRef.current = { phone: !!phone, mobileOpen, active };
  const conv = convs.find((c) => c.id === active);

  /* Phone: keep the thread pinned to the newest bubble. */
  useEffect(() => {
    if (!phone || !mobileOpen) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [phone, mobileOpen, conv?.msgs.length]);

  const pick = (id) => {
    setActive(id);
    setMobileOpen(true); // only consumed by the phone layout; a no-op on desktop
    setConvs((cs) => cs.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  const sendMsg = () => {
    if (!v.trim()) return;
    const text = v; setV("");
    const target = active;
    setConvs((cs) => cs.map((c) => (c.id === target ? { ...c, ts: new Date().toISOString(), unread: 0, msgs: [...c.msgs, { me: true, t: text }] } : c)));
    setTimeout(() => setConvs((cs) => cs.map((c) => {
      if (c.id !== target) return c;
      const seen = !viewRef.current.phone || (viewRef.current.mobileOpen && viewRef.current.active === target);
      return { ...c, ts: new Date().toISOString(), unread: seen ? c.unread : (c.unread || 0) + 1, msgs: [...c.msgs, { me: false, t: REPLIES[Math.floor(Math.random() * REPLIES.length)] }] };
    })), 1100);
  };

  const threadStamp = (ts) => {
    const d = dayjs(ts);
    if (d.isSame(dayjs(), "day")) return `${t("messages.today")} ${d.format("HH:mm")}`;
    if (d.isSame(dayjs().subtract(1, "day"), "day")) return `${t("messages.yesterday")} ${d.format("HH:mm")}`;
    return d.format("DD/MM/YYYY HH:mm");
  };

  /* ================= Shared pieces =================
     One state, one behaviour — the Mac window and the iPhone layout
     render these same fragments with different chrome, so sending and
     the auto-reply can never fork. The desktop calls reproduce the
     original markup class-for-class. */

  const bubblesArea = (mobile) => (
    <div ref={mobile ? scrollRef : undefined}
      className={mobile ? "flex-1 overflow-y-auto px-4 py-3 space-y-1.5 bg-white dark:bg-black" : "flex-1 overflow-auto p-4 space-y-2"}>
      {mobile && (
        <div className="text-center text-[11.5px] leading-relaxed opacity-45 pb-1.5">
          <span className="block font-semibold">{t("messages.imessageDemo")}</span>
          {threadStamp(conv.ts)}
        </div>
      )}
      {conv.msgs.map((m, i) => (
        <div key={i}
          className={`${mobile ? "max-w-[76%] px-3.5 py-2 text-[16px] leading-[1.35] rounded-[20px]" : "max-w-[75%] px-3 py-2 rounded-2xl"} ${m.me
            ? "ml-auto bg-blue-500 text-white rounded-br-md"
            : mobile ? "bg-[#e9e9eb] dark:bg-[#262628] rounded-bl-md" : "bg-black/[0.07] dark:bg-white/10 rounded-bl-md"}`}>
          {m.t}
        </div>
      ))}
    </div>
  );

  const composer = (mobile) => (
    <form onSubmit={(e) => { e.preventDefault(); sendMsg(); }}
      className={mobile ? "shrink-0 flex items-end gap-2 px-3 pt-2 pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-white dark:bg-black" : "p-3 flex gap-2"}>
      {mobile ? (
        <>
          <span className="w-8 h-8 mb-[3px] grid place-items-center rounded-full bg-black/[0.06] dark:bg-white/[0.12] text-black/50 dark:text-white/60 shrink-0"><Plus size={19} /></span>
          <input value={v} onChange={(e) => setV(e.target.value)} placeholder={t("messages.placeholder")}
            className="flex-1 min-w-0 rounded-full border border-black/[0.16] dark:border-white/[0.22] bg-transparent px-3.5 py-[7px] text-[16px] outline-none placeholder:text-black/35 dark:placeholder:text-white/35" />
          {v.trim() ? (
            <button type="submit" aria-label="Send" className="w-8 h-8 mb-[3px] grid place-items-center rounded-full bg-blue-500 text-white shrink-0"><ArrowUp size={18} strokeWidth={2.6} /></button>
          ) : (
            <span className="w-8 h-8 mb-[3px] grid place-items-center text-black/45 dark:text-white/55 shrink-0"><Mic size={21} /></span>
          )}
        </>
      ) : (
        <>
          <input value={v} onChange={(e) => setV(e.target.value)} placeholder={t("messages.placeholder")} className="flex-1 bg-black/5 dark:bg-white/10 rounded-full px-4 py-2 outline-none" />
          <button className="w-9 h-9 grid place-items-center rounded-full bg-blue-500 text-white shrink-0"><Send size={15} /></button>
        </>
      )}
    </form>
  );

  /* ================= Phone layout (Messages for iPhone) =================
     Rendered when the viewport is a phone (the iOS shell opens the app
     fullscreen): a full-width conversation list with a large title and
     search field, and the conversation pushed on top of it with its own
     back chevron. The shell owns the status bar above and the home bar
     below, so nothing here needs to dodge them. */
  if (phone) {
    const totalUnread = convs.reduce((a, c) => a + (c.unread || 0), 0);
    const shown = convs.filter((c) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || (c.msgs[c.msgs.length - 1]?.t || "").toLowerCase().includes(q);
    });

    return (
      <div className="flex flex-col h-full w-full min-w-0 overflow-hidden bg-white dark:bg-black text-black dark:text-white text-sm">
        {mobileOpen && conv ? (
          <>
            <div className="shrink-0 grid grid-cols-[1fr_auto_1fr] items-start px-1.5 py-1.5 bg-[#f6f6f6]/85 dark:bg-[#1c1c1e]/85 backdrop-blur-xl border-b border-black/[0.08] dark:border-white/[0.08] z-10">
              <button onClick={() => setMobileOpen(false)} aria-label="Back"
                className="flex items-center min-w-[64px] pt-0.5 text-[#007aff] active:opacity-50">
                <ChevronLeft size={30} strokeWidth={2.2} />
                {totalUnread > 0 && <span className="text-[16px] -ml-1.5">{totalUnread}</span>}
              </button>
              <div className="flex flex-col items-center pointer-events-none px-1">
                <PhoneAvatar c={conv} size={38} />
                <span className="flex items-center gap-px text-[12px] font-medium leading-tight mt-[3px] max-w-[44vw]">
                  <span className="truncate">{conv.name}</span>
                  <ChevronRight size={11} className="opacity-40 shrink-0" />
                </span>
              </div>
              <span className="ml-auto flex items-center gap-5 pr-2.5 pt-2 text-[#007aff]">
                <Video size={24} />
                <Phone size={20} />
              </span>
            </div>
            {bubblesArea(true)}
            {composer(true)}
          </>
        ) : (
          <>
            <div className="shrink-0 px-4 pt-2 flex items-center justify-between">
              <span className="w-8 h-8 grid place-items-center rounded-full bg-black/[0.05] dark:bg-white/10 text-black/70 dark:text-white/80"><MoreHorizontal size={18} /></span>
              <span className="w-8 h-8 grid place-items-center rounded-full bg-black/[0.05] dark:bg-white/10 text-black/70 dark:text-white/80"><SquarePen size={16} /></span>
            </div>
            <h1 className="shrink-0 px-5 pt-1.5 text-[34px] font-bold tracking-tight leading-none">Messages</h1>
            <div className="shrink-0 px-4 pt-3 pb-1.5">
              <label className="flex items-center gap-1.5 bg-black/[0.06] dark:bg-white/[0.12] rounded-[10px] px-2.5 py-[7px] text-black/45 dark:text-white/45">
                <Search size={16} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("messages.searchPlaceholder")}
                  className="bg-transparent outline-none flex-1 min-w-0 text-[15px] text-black dark:text-white placeholder:text-black/40 dark:placeholder:text-white/40" />
                {query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button>}
              </label>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0 pb-2">
              {shown.length === 0 && <p className="text-center text-[13.5px] opacity-50 py-10">{t("messages.noResults")}</p>}
              {shown.map((c) => {
                const last = c.msgs[c.msgs.length - 1];
                return (
                  <button key={c.id} onClick={() => pick(c.id)}
                    className="w-full flex items-center gap-2.5 px-3.5 text-left active:bg-black/[0.05] dark:active:bg-white/[0.08]">
                    <span className="w-2.5 shrink-0">{c.unread > 0 && <span className="block w-2.5 h-2.5 rounded-full bg-[#007aff]" />}</span>
                    <PhoneAvatar c={c} size={52} />
                    <span className="flex-1 min-w-0 border-b border-black/[0.06] dark:border-white/[0.08] py-2.5">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={`text-[16px] truncate ${c.unread ? "font-bold" : "font-medium"}`}>{c.name}</span>
                        <span className="text-[13px] opacity-45 shrink-0">{fmtListTime(c.ts, t)}</span>
                      </span>
                      <span className={`block text-[14px] leading-snug truncate mt-px ${c.unread ? "font-medium opacity-85" : "opacity-55"}`}>{last?.t}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  /* ================= Desktop layout (Messages for Mac) — unchanged ================= */
  return (
    <div className="flex h-full text-sm">
      <aside className="w-56 shrink-0 border-r border-black/[0.07] dark:border-white/[0.07] overflow-auto p-2 space-y-1">
        {convs.map((c) => (
          <button key={c.id} onClick={() => pick(c.id)} className={`flex gap-2.5 w-full text-left p-2.5 rounded-xl ${active === c.id ? "bg-blue-500 text-white" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"}`}>
            <span className={`w-10 h-10 rounded-full bg-gradient-to-br ${c.color} grid place-items-center text-white font-bold shrink-0`}>{c.name[0]}</span>
            <span className="min-w-0"><span className="block font-medium text-[13px] truncate">{c.name}</span>
              <span className={`block text-xs truncate ${active === c.id ? "text-white/75" : "opacity-60"}`}>{c.msgs[c.msgs.length - 1]?.t}</span></span>
          </button>
        ))}
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 py-2.5 border-b border-black/[0.07] dark:border-white/[0.07] text-center">
          <span className={`inline-grid place-items-center w-8 h-8 rounded-full bg-gradient-to-br ${conv.color} text-white font-bold text-xs mb-0.5`}>{conv.name[0]}</span>
          <div className="font-medium text-[13px]">{conv.name}</div><div className="text-[11px] opacity-50">{t("messages.imessageDemo")}</div>
        </div>
        {bubblesArea(false)}
        {composer(false)}
      </div>
    </div>
  );
}
