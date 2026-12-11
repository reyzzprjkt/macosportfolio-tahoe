"use client";
/* WhatsApp app shell: chat list + conversation (desktop and phone layouts). */
import { useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { ArrowDownLeft, ArrowUpRight, Camera, ChevronLeft, CircleDashed, Lock, MessageCircle, MessageSquarePlus, Mic, MoreVertical, Phone, PhoneMissed, Plus, Reply, Search, Send, Settings, Smile, Video, X } from "lucide-react";
import { useStore } from "@/store/useStore";
import Avatar from "@/components/Avatar";
import { useT } from "@/lib/i18n";
import { usePhone } from "@/lib/usePhone";
import { REPLIES, CALLS } from "./data";
import { senderColor, uid, ChatAvatar, Ticks, fmtListTime, dayLabel } from "./ui";

export function WhatsApp() {
  const t = useT();
  const phone = usePhone();
  const data = useStore((s) => s.whatsapp);
  const [view, setView] = useState("chats"); // chats | status | calls
  const [filter, setFilter] = useState("all"); // all | unread | fav
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [draft, setDraft] = useState("");
  const [quote, setQuote] = useState(null); // { name, text }
  const [typingId, setTypingId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false); // phone: conversation pushed over the list
  const swipeX = useRef(null); // phone: swipe-right-on-a-bubble to reply
  const timers = useRef([]);
  const scrollRef = useRef(null);
  const activeIdRef = useRef(null);

  const chats = data?.chats || [];
  const sorted = useMemo(() => [...chats].sort((a, b) => {
    if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
    const la = a.messages[a.messages.length - 1]?.ts || "";
    const lb = b.messages[b.messages.length - 1]?.ts || "";
    return lb.localeCompare(la);
  }), [chats]);
  const active = chats.find((c) => c.id === activeId) || sorted[0] || null;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active?.id, active?.messages.length, typingId, mobileOpen]);

  const patchChat = (id, fn) => {
    const st = useStore.getState();
    st.setWhatsApp({ chats: st.whatsapp.chats.map((c) => (c.id === id ? fn(c) : c)) });
  };

  const pick = (id) => {
    setActiveId(id);
    setQuote(null);
    setMobileOpen(true); // only consumed by the phone layout; a no-op on desktop
    patchChat(id, (c) => ({ ...c, unread: 0 }));
  };

  const send = () => {
    const text = draft.trim();
    if (!text || !active) return;
    const chatId = active.id;
    const msgId = uid("wa");
    const msg = { id: msgId, me: true, text, ts: new Date().toISOString(), status: "sent", ...(quote ? { quote } : {}) };
    setDraft("");
    setQuote(null);
    patchChat(chatId, (c) => ({ ...c, messages: [...c.messages, msg] }));
    timers.current.push(setTimeout(() => patchChat(chatId, (c) => ({
      ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, status: "delivered" } : m)),
    })), 700));
    timers.current.push(setTimeout(() => patchChat(chatId, (c) => ({
      ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, status: "read" } : m)),
    })), 1600));
    /* The other side types, then answers. */
    timers.current.push(setTimeout(() => setTypingId(chatId), 2100));
    timers.current.push(setTimeout(() => {
      setTypingId(null);
      const st = useStore.getState();
      const chat = st.whatsapp.chats.find((c) => c.id === chatId);
      if (!chat) return;
      const reply = {
        id: uid("wa"), me: false, text: REPLIES[chat.messages.length % REPLIES.length],
        ts: new Date().toISOString(),
        ...(chat.group && chat.members?.length ? { sender: chat.members[chat.messages.length % chat.members.length] } : {}),
      };
      patchChat(chatId, (c) => ({
        ...c,
        messages: [...c.messages, reply],
        unread: activeIdRef.current === chatId ? 0 : c.unread + 1,
      }));
    }, 4200));
  };
  activeIdRef.current = active?.id || null;

  const shownChats = sorted.filter((c) => {
    if (filter === "unread" && !c.unread) return false;
    if (filter === "fav" && !c.fav) return false;
    if (query.trim() && !c.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
    return true;
  });

  const railBtn = (id, Icon, label) => (
    <button key={id} onClick={() => setView(id)} title={label}
      className={`relative w-10 h-10 grid place-items-center rounded-full transition-colors ${view === id ? "bg-[#00a884] text-white" : "text-black/60 dark:text-white/70 hover:bg-black/[0.06] dark:hover:bg-white/10"}`}>
      <Icon size={21} />
      {id === "chats" && chats.some((c) => c.unread > 0) && (
        <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-0.5 rounded-full bg-[#25d366] text-white text-[10px] font-semibold grid place-items-center ring-2 ring-[#f0f2f5] dark:ring-[#202c33]">
          {chats.reduce((a, c) => a + (c.muted ? 0 : c.unread), 0)}
        </span>
      )}
    </button>
  );

  const totalUnread = chats.reduce((a, c) => a + (c.muted ? 0 : c.unread), 0);

  /* ================= Shared pieces =================
     One state, one behaviour — the desktop (Mac window) and phone (iOS)
     layouts below render these same fragments with different chrome, so
     sending / ticks / typing / auto-replies can never fork. */

  const searchChips = (
    <>
      <div className="px-4 pb-2">
        <label className="flex items-center gap-2.5 bg-[#f0f2f5] dark:bg-[#202c33] rounded-full px-3.5 py-[7px] text-black/50 dark:text-white/50">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("whatsapp.searchPlaceholder")}
            className="bg-transparent outline-none flex-1 min-w-0 text-[13px] text-[#111b21] dark:text-[#e9edef] placeholder:text-black/40 dark:placeholder:text-white/40" />
          {query && <button onClick={() => setQuery("")}><X size={15} /></button>}
        </label>
      </div>
      <div className="px-4 pb-2 flex gap-1.5">
        {[["all", t("whatsapp.all")], ["unread", t("whatsapp.unread")], ["fav", t("whatsapp.favourites")]].map(([id, label]) => (
          <button key={id} onClick={() => setFilter(id)}
            className={`px-3 py-[5px] rounded-full text-[12.5px] transition-colors ${filter === id ? "bg-[#d9fdd3] dark:bg-[#00a884]/25 text-[#005c4b] dark:text-[#00a884] font-medium" : "bg-[#f0f2f5] dark:bg-[#202c33] text-black/60 dark:text-white/60 hover:bg-black/[0.07] dark:hover:bg-white/10"}`}>
            {label}
          </button>
        ))}
      </div>
    </>
  );

  const renderChatRows = (mobile) => (
    <>
      {shownChats.length === 0 && <p className="text-center text-[13px] opacity-50 py-8">{t("whatsapp.noResults")}</p>}
      {shownChats.map((c) => {
        const last = c.messages[c.messages.length - 1];
        const isActive = !mobile && active?.id === c.id;
        return (
          <button key={c.id} onClick={() => pick(c.id)}
            className={`w-full flex gap-3 px-2.5 py-2.5 rounded-xl text-left transition-colors ${isActive ? "bg-[#f0f2f5] dark:bg-[#2a3942]" : "hover:bg-[#f5f6f6] dark:hover:bg-[#202c33]"}`}>
            <ChatAvatar chat={c} size={mobile ? 50 : 46} />
            <span className="flex-1 min-w-0 border-b border-black/[0.05] dark:border-white/[0.05] pb-2.5">
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-medium text-[15px] truncate">{c.name}</span>
                {last && <span className={`text-[11.5px] shrink-0 ${c.unread ? "text-[#00a884] font-semibold" : "opacity-50"}`}>{fmtListTime(last.ts, t)}</span>}
              </span>
              <span className="flex items-center gap-1 mt-0.5">
                {last?.me && <Ticks status={last.status} size={16} />}
                <span className={`flex-1 text-[13px] truncate ${c.unread ? "font-medium" : "opacity-60"}`}>
                  {last ? (c.group && !last.me && last.sender ? `${last.sender}: ${last.text}` : last.text) : ""}
                </span>
                {c.muted && <span className="text-[10px] uppercase tracking-wide opacity-40 shrink-0">{t("whatsapp.muted")}</span>}
                {c.unread > 0 && (
                  <span className={`min-w-[19px] h-[19px] px-1 rounded-full text-white text-[11px] font-semibold grid place-items-center shrink-0 ${c.muted ? "bg-black/30 dark:bg-white/30" : "bg-[#25d366]"}`}>{c.unread}</span>
                )}
              </span>
            </span>
          </button>
        );
      })}
    </>
  );

  const statusBody = (mobile) => {
    const px = mobile ? "px-4" : "px-5";
    return (
      <>
        <h2 className={`text-[22px] font-bold ${px} pt-4 pb-3`}>{t("whatsapp.status")}</h2>
        <div className={`flex items-center gap-3 ${px} py-2`}>
          <span className="relative"><Avatar size={46} />
            <span className="absolute -bottom-0.5 -right-0.5 w-[19px] h-[19px] rounded-full bg-[#00a884] text-white grid place-items-center ring-2 ring-white dark:ring-[#111b21]"><Plus size={12} strokeWidth={3} /></span>
          </span>
          <span><span className="block font-medium text-[15px]">{t("whatsapp.myStatus")}</span>
            <span className="block text-[12.5px] opacity-55">{t("whatsapp.myStatusHint")}</span></span>
        </div>
        <p className={`${px} pt-4 pb-1 text-[12.5px] font-medium text-[#00a884]`}>{t("whatsapp.recentUpdates")}</p>
        {sorted.filter((c) => !c.muted).slice(0, 4).map((c) => (
          <div key={c.id} className={`flex items-center gap-3 ${px} py-2`}>
            <span className="rounded-full p-[2.5px] ring-[2.5px] ring-[#25d366] shrink-0"><ChatAvatar chat={c} size={42} /></span>
            <span className="min-w-0"><span className="block font-medium text-[15px] truncate">{c.name}</span>
              <span className="block text-[12.5px] opacity-55">{dayLabel(c.messages[c.messages.length - 1]?.ts, t)} {dayjs(c.messages[c.messages.length - 1]?.ts).format("HH:mm")}</span></span>
          </div>
        ))}
        <p className={`${px} pt-4 pb-1 text-[12.5px] font-medium opacity-50`}>{t("whatsapp.viewedUpdates")}</p>
        {sorted.filter((c) => c.muted).map((c) => (
          <div key={c.id} className={`flex items-center gap-3 ${px} py-2 opacity-70`}>
            <span className="rounded-full p-[2.5px] ring-[2.5px] ring-black/25 dark:ring-white/25 shrink-0"><ChatAvatar chat={c} size={42} /></span>
            <span className="min-w-0"><span className="block font-medium text-[15px] truncate">{c.name}</span>
              <span className="block text-[12.5px] opacity-55">{t("whatsapp.yesterday")}</span></span>
          </div>
        ))}
      </>
    );
  };

  const callsBody = (mobile) => {
    const px = mobile ? "px-4" : "px-5";
    return (
      <>
        <h2 className={`text-[22px] font-bold ${px} pt-4 pb-3`}>{t("whatsapp.calls")}</h2>
        {CALLS.map((call, i) => {
          const c = chats.find((x) => x.id === call.chatId);
          if (!c) return null;
          return (
            <div key={i} className={`flex items-center gap-3 ${px} py-2.5`}>
              <ChatAvatar chat={c} size={46} />
              <span className="flex-1 min-w-0">
                <span className={`block font-medium text-[15px] truncate ${call.dir === "missed" ? "text-[#ea0038]" : ""}`}>{c.name}</span>
                <span className="flex items-center gap-1.5 text-[12.5px] opacity-55">
                  {call.dir === "missed" ? <PhoneMissed size={13} className="text-[#ea0038]" />
                    : call.dir === "in" ? <ArrowDownLeft size={13} className="text-[#00a884]" /> : <ArrowUpRight size={13} className="text-[#00a884]" />}
                  {call.dir === "missed" ? t("whatsapp.missed") : call.dir === "in" ? t("whatsapp.incoming") : t("whatsapp.outgoing")} · {fmtListTime(dayjs().subtract(call.mins, "minute").toISOString(), t)}
                </span>
              </span>
              {call.kind === "video" ? <Video size={20} className="text-[#00a884]" /> : <Phone size={19} className="text-[#00a884]" />}
            </div>
          );
        })}
      </>
    );
  };

  const messagesArea = (mobile) => (
    <div ref={scrollRef} className={`flex-1 overflow-y-auto bg-[#ece5dd] dark:bg-[#0b141a] ${mobile ? "px-3 py-3" : "px-[6%] max-[900px]:px-4 py-4"}`}
      style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.055) 1px, transparent 1.1px)", backgroundSize: "18px 18px" }}>
      <div className={`${mobile ? "" : "max-w-[760px] mx-auto "}flex flex-col`}>
        <div className="self-center flex items-center gap-1.5 bg-[#fdf3c6] dark:bg-[#182229] text-[#54656f] dark:text-[#ffd279] text-[12px] text-center rounded-lg px-3 py-1.5 shadow-sm mb-3 max-w-[85%]">
          <Lock size={11} className="shrink-0" />{t("whatsapp.encrypted")}
        </div>
        {active.messages.map((m, i) => {
          const prev = active.messages[i - 1];
          const newDay = !prev || !dayjs(prev.ts).isSame(dayjs(m.ts), "day");
          return (
            <div key={m.id} className="flex flex-col">
              {newDay && (
                <span className="self-center bg-white dark:bg-[#182229] text-[#54656f] dark:text-white/60 text-[12px] rounded-lg px-3 py-1 shadow-sm my-2">
                  {dayLabel(m.ts, t)}
                </span>
              )}
              <div
                {...(mobile ? {
                  onPointerDown: (e) => { swipeX.current = e.clientX; },
                  onPointerUp: (e) => {
                    if (swipeX.current !== null && e.clientX - swipeX.current > 48) {
                      setQuote({ name: m.me ? "You" : (m.sender || active.name), text: m.text });
                    }
                    swipeX.current = null;
                  },
                } : {})}
                className={`group relative ${mobile ? "max-w-[82%]" : "max-w-[65%] max-[900px]:max-w-[80%]"} px-2.5 pt-1.5 pb-1 rounded-lg shadow-[0_1px_1px_rgba(0,0,0,0.13)] mb-[3px] ${m.me ? "self-end bg-[#d9fdd3] dark:bg-[#005c4b] rounded-tr-none" : "self-start bg-white dark:bg-[#202c33] rounded-tl-none"}`}>
                {active.group && !m.me && m.sender && (
                  <div className="text-[12.5px] font-semibold leading-tight" style={{ color: senderColor(m.sender) }}>{m.sender}</div>
                )}
                {m.quote && (
                  <div className="rounded-md bg-black/[0.05] dark:bg-black/25 border-l-4 px-2 py-1 mb-1 overflow-hidden" style={{ borderColor: m.quote.name === "You" ? "#00a884" : "#a855f7" }}>
                    <div className="text-[12px] font-semibold" style={{ color: m.quote.name === "You" ? "#00a884" : "#a855f7" }}>{m.quote.name}</div>
                    <div className="text-[12.5px] opacity-70 truncate">{m.quote.text}</div>
                  </div>
                )}
                <span className="text-[14.5px] leading-[1.35] whitespace-pre-wrap break-words">{m.text}</span>
                <span className="float-right flex items-center gap-1 ml-3 mt-[7px] select-none">
                  <span className="text-[11px] text-black/45 dark:text-white/50">{dayjs(m.ts).format("HH:mm")}</span>
                  {m.me && <Ticks status={m.status} />}
                </span>
                <button onClick={() => setQuote({ name: m.me ? "You" : (m.sender || active.name), text: m.text })}
                  title="Reply"
                  className="absolute -left-9 top-1 w-7 h-7 hidden group-hover:grid place-items-center rounded-full bg-white dark:bg-[#202c33] shadow text-black/50 dark:text-white/60">
                  <Reply size={14} />
                </button>
              </div>
            </div>
          );
        })}
        {typingId === active.id && (
          <div className="self-start bg-white dark:bg-[#202c33] rounded-lg rounded-tl-none px-3.5 py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.13)] flex gap-1">
            {[0, 1, 2].map((d) => (
              <span key={d} className="w-[7px] h-[7px] rounded-full bg-black/35 dark:bg-white/50 animate-bounce" style={{ animationDelay: `${d * 0.18}s` }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const quoteBar = quote && (
    <div className="shrink-0 bg-[#f0f2f5] dark:bg-[#202c33] px-4 pt-2">
      <div className="flex items-center gap-2 rounded-lg bg-black/[0.05] dark:bg-black/25 border-l-4 px-3 py-1.5" style={{ borderColor: "#00a884" }}>
        <div className="flex-1 min-w-0">
          <div className="text-[12.5px] font-semibold text-[#00a884]">{quote.name}</div>
          <div className="text-[13px] opacity-70 truncate">{quote.text}</div>
        </div>
        <button onClick={() => setQuote(null)} className="opacity-60 hover:opacity-100"><X size={17} /></button>
      </div>
    </div>
  );

  const composer = (mobile) => (
    <form onSubmit={(e) => { e.preventDefault(); send(); }}
      className={`shrink-0 bg-[#f0f2f5] dark:bg-[#202c33] flex items-end gap-1.5 ${mobile ? "px-2 pt-2 pb-[max(0.625rem,env(safe-area-inset-bottom))]" : "px-3 py-2"}`}>
      <span className="w-10 h-10 grid place-items-center rounded-full text-black/55 dark:text-white/65 hover:bg-black/[0.05] dark:hover:bg-white/10 shrink-0"><Smile size={23} /></span>
      <span className="w-10 h-10 grid place-items-center rounded-full text-black/55 dark:text-white/65 hover:bg-black/[0.05] dark:hover:bg-white/10 shrink-0"><Plus size={24} /></span>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("whatsapp.messagePlaceholder")}
        className="flex-1 min-w-0 bg-white dark:bg-[#2a3942] rounded-full px-4 py-[10px] outline-none text-[14.5px] placeholder:text-black/40 dark:placeholder:text-white/40" />
      {draft.trim() ? (
        <button type="submit" className="w-11 h-11 grid place-items-center rounded-full bg-[#00a884] text-white shrink-0 shadow hover:bg-[#06cf9c] transition-colors"><Send size={19} className="ml-0.5" /></button>
      ) : (
        <span className="w-11 h-11 grid place-items-center rounded-full text-black/55 dark:text-white/65 shrink-0"><Mic size={21} /></span>
      )}
    </form>
  );

  const presenceLine = (chat) => (
    <div className={`text-[12.5px] leading-tight ${typingId === chat.id ? "text-[#00a884]" : "opacity-55"}`}>
      {typingId === chat.id ? t("whatsapp.typing")
        : chat.group ? (chat.members?.length ? `Rizqi, ${chat.members.join(", ")}` : "")
        : t("whatsapp.online")}
    </div>
  );

  /* ================= Phone layout (WhatsApp for iOS) =================
     Rendered when the viewport is a phone (the iOS shell opens the app
     fullscreen): no icon rail, no side-by-side panes — a full-width list
     with a bottom tab bar, and the conversation pushed on top of it with
     its own back chevron. The shell's home bar lives below this app, so
     the tab bar / composer sit directly above it. */
  if (phone) {
    const mobileTab = (id, Icon, label, badge = 0) => (
      <button key={id} onClick={() => setView(id)}
        className={`relative flex-1 flex flex-col items-center gap-[1px] pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] ${view === id ? "text-[#00a884]" : "text-black/45 dark:text-white/45"}`}>
        <span className="relative">
          <Icon size={25} />
          {badge > 0 && (
            <span className="absolute -top-1.5 -right-3.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#25d366] text-white text-[10.5px] font-semibold grid place-items-center">{badge}</span>
          )}
        </span>
        <span className="text-[10.5px] font-medium leading-tight">{label}</span>
      </button>
    );

    return (
      <div className="flex flex-col h-full w-full min-w-0 text-sm bg-white dark:bg-[#111b21] text-[#111b21] dark:text-[#e9edef] overflow-hidden">
        {mobileOpen && active ? (
          <>
            <div className="shrink-0 bg-[#f0f2f5] dark:bg-[#202c33] flex items-center gap-1 px-1.5 py-1.5 z-10">
              <button onClick={() => setMobileOpen(false)} aria-label="Back"
                className="shrink-0 w-9 h-10 grid place-items-center rounded-full text-[#00a884] active:bg-black/[0.05] dark:active:bg-white/10">
                <ChevronLeft size={30} />
              </button>
              <ChatAvatar chat={active} size={36} />
              <div className="flex-1 min-w-0 ml-1.5">
                <div className="font-semibold text-[16px] truncate leading-tight">{active.name}</div>
                {presenceLine(active)}
              </div>
              <span className="flex items-center shrink-0 text-black/55 dark:text-white/65">
                <span className="w-9 h-10 grid place-items-center rounded-full active:bg-black/[0.05] dark:active:bg-white/10"><Video size={22} /></span>
                <span className="w-9 h-10 grid place-items-center rounded-full active:bg-black/[0.05] dark:active:bg-white/10"><Phone size={18} /></span>
              </span>
            </div>
            {messagesArea(true)}
            {quoteBar}
            {composer(true)}
          </>
        ) : (
          <>
            <div className="flex-1 flex flex-col min-h-0 min-w-0">
              {view === "chats" && (
                <>
                  <div className="px-4 pt-3 pb-1.5 flex items-center justify-between shrink-0">
                    <h2 className="text-[30px] font-bold tracking-tight leading-none">WhatsApp</h2>
                    <span className="flex items-center gap-2.5">
                      <span className="w-9 h-9 grid place-items-center rounded-full bg-[#f0f2f5] dark:bg-[#202c33] text-black/70 dark:text-white/80"><Camera size={19} /></span>
                      <span className="w-9 h-9 grid place-items-center rounded-full bg-[#00a884] text-white shadow"><Plus size={20} strokeWidth={2.5} /></span>
                    </span>
                  </div>
                  {searchChips}
                  <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-0">
                    {renderChatRows(true)}
                  </div>
                </>
              )}
              {view === "status" && (
                <div className="flex-1 overflow-y-auto min-h-0">{statusBody(true)}</div>
              )}
              {view === "calls" && (
                <div className="flex-1 overflow-y-auto min-h-0">{callsBody(true)}</div>
              )}
            </div>
            <div className="shrink-0 flex border-t border-black/[0.08] dark:border-white/[0.08] bg-[#f7f7f7]/95 dark:bg-[#202c33] px-4">
              {mobileTab("chats", MessageCircle, t("whatsapp.chats"), totalUnread)}
              {mobileTab("status", CircleDashed, t("whatsapp.status"))}
              {mobileTab("calls", Phone, t("whatsapp.calls"))}
            </div>
          </>
        )}
      </div>
    );
  }

  /* ================= Desktop layout (WhatsApp for Mac) — unchanged ================= */
  return (
    <div className="flex h-full text-sm bg-white dark:bg-[#111b21] text-[#111b21] dark:text-[#e9edef]">
      {/* ---------- Icon rail ---------- */}
      <div className="w-[64px] shrink-0 bg-[#f0f2f5] dark:bg-[#202c33] flex flex-col items-center py-3 gap-1.5 border-r border-black/[0.06] dark:border-white/[0.06]">
        {railBtn("chats", MessageCircle, t("whatsapp.chats"))}
        {railBtn("status", CircleDashed, t("whatsapp.status"))}
        {railBtn("calls", Phone, t("whatsapp.calls"))}
        <div className="mt-auto flex flex-col items-center gap-2.5">
          <span className="w-10 h-10 grid place-items-center rounded-full text-black/60 dark:text-white/70"><Settings size={21} /></span>
          <Avatar size={36} />
        </div>
      </div>

      {/* ---------- Middle column ---------- */}
      <div className="w-[330px] max-[760px]:w-[280px] shrink-0 border-r border-black/[0.08] dark:border-white/[0.08] flex flex-col bg-white dark:bg-[#111b21]">
        {view === "chats" && (
          <>
            <div className="px-4 pt-4 pb-2 flex items-center justify-between">
              <h2 className="text-[22px] font-bold">{t("whatsapp.chats")}</h2>
              <span className="flex gap-1 text-black/60 dark:text-white/70">
                <span className="w-9 h-9 grid place-items-center rounded-full hover:bg-black/[0.05] dark:hover:bg-white/10"><MessageSquarePlus size={19} /></span>
                <span className="w-9 h-9 grid place-items-center rounded-full hover:bg-black/[0.05] dark:hover:bg-white/10"><MoreVertical size={19} /></span>
              </span>
            </div>
            {searchChips}
            <div className="flex-1 overflow-y-auto px-2 pb-2">
              {renderChatRows(false)}
            </div>
          </>
        )}

        {view === "status" && (
          <div className="flex-1 overflow-y-auto">
            {statusBody(false)}
          </div>
        )}

        {view === "calls" && (
          <div className="flex-1 overflow-y-auto">
            {callsBody(false)}
          </div>
        )}
      </div>

      {/* ---------- Conversation pane ---------- */}
      {active ? (
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-[60px] shrink-0 bg-[#f0f2f5] dark:bg-[#202c33] flex items-center gap-3 px-4 z-10">
            <ChatAvatar chat={active} size={40} />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-[15.5px] truncate leading-tight">{active.name}</div>
              <div className={`text-[12.5px] leading-tight ${typingId === active.id ? "text-[#00a884]" : "opacity-55"}`}>
                {typingId === active.id ? t("whatsapp.typing")
                  : active.group ? (active.members?.length ? `Rizqi, ${active.members.join(", ")}` : "")
                  : t("whatsapp.online")}
              </div>
            </div>
            <span className="flex items-center gap-1 text-black/55 dark:text-white/65">
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.05] dark:hover:bg-white/10"><Video size={21} /></span>
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.05] dark:hover:bg-white/10"><Phone size={18} /></span>
              <span className="w-px h-6 bg-black/10 dark:bg-white/10 mx-1" />
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.05] dark:hover:bg-white/10"><Search size={19} /></span>
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.05] dark:hover:bg-white/10"><MoreVertical size={19} /></span>
            </span>
          </div>

          {messagesArea(false)}

          {quoteBar}
          {composer(false)}

        </div>
      ) : (
        <div className="flex-1 grid place-items-center bg-[#f8f9fa] dark:bg-[#222e35]">
          <div className="text-center px-8">
            <span className="mx-auto mb-4 w-16 h-16 rounded-full bg-[#25d366] grid place-items-center text-white"><MessageCircle size={32} /></span>
            <h3 className="text-xl font-light mb-1.5">{t("whatsapp.selectChat")}</h3>
            <p className="text-[13px] opacity-55">{t("whatsapp.selectChatHint")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
