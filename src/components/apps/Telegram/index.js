"use client";
/* Telegram app shell: chat list + conversation (desktop and phone layouts). */
import { useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { Bell, BellOff, Bookmark, ChevronLeft, Database, Eye, Image as ImageIcon, Lock, MessageCircle, Mic, MoreVertical, Paperclip, Phone, Pin, Reply, Search, Send, Settings, Smile, SquarePen, Sun, Users, Video, X } from "lucide-react";
import { useStore } from "@/store/useStore";
import Avatar from "@/components/Avatar";
import { ME } from "@/constants/data";
import { useT } from "@/lib/i18n";
import { usePhone } from "@/lib/usePhone";
import { REPLIES, ACCENT, FOLDERS, inFolder } from "./data";
import { senderColor, uid, fmtViews, ChatAvatar, Verified, Ticks, fmtListTime, dayLabel } from "./ui";

export function Telegram() {
  const t = useT();
  const phone = usePhone();
  const data = useStore((s) => s.telegram);
  const [folder, setFolder] = useState("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [draft, setDraft] = useState("");
  const [quote, setQuote] = useState(null);
  const [typingId, setTypingId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, setTab] = useState("chats"); // phone bottom tabs: chats | contacts | settings
  const swipeX = useRef(null);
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
  const totalUnread = chats.reduce((a, c) => a + (c.muted ? 0 : c.unread), 0);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active?.id, active?.messages.length, typingId, mobileOpen, tab]);

  const patchChat = (id, fn) => {
    const st = useStore.getState();
    st.setTelegram({ chats: st.telegram.chats.map((c) => (c.id === id ? fn(c) : c)) });
  };

  const pick = (id) => {
    setActiveId(id);
    setQuote(null);
    setTab("chats");
    setMobileOpen(true); // only consumed by the phone layout; a no-op on desktop
    patchChat(id, (c) => ({ ...c, unread: 0 }));
  };

  const send = () => {
    const text = draft.trim();
    if (!text || !active || active.kind === "channel") return;
    const chatId = active.id;
    const saved = active.kind === "saved";
    const msgId = uid("tg");
    const msg = { id: msgId, me: true, text, ts: new Date().toISOString(), status: saved ? "read" : "sent", ...(quote ? { quote } : {}) };
    setDraft("");
    setQuote(null);
    patchChat(chatId, (c) => ({ ...c, messages: [...c.messages, msg] }));
    if (saved) return; /* Saved Messages: it just saves — nobody answers. */
    timers.current.push(setTimeout(() => patchChat(chatId, (c) => ({
      ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, status: "delivered" } : m)),
    })), 700));
    timers.current.push(setTimeout(() => patchChat(chatId, (c) => ({
      ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, status: "read" } : m)),
    })), 1600));
    timers.current.push(setTimeout(() => setTypingId(chatId), 2100));
    timers.current.push(setTimeout(() => {
      setTypingId(null);
      const st = useStore.getState();
      const chat = st.telegram.chats.find((c) => c.id === chatId);
      if (!chat) return;
      const reply = {
        id: uid("tg"), me: false, text: REPLIES[chat.messages.length % REPLIES.length],
        ts: new Date().toISOString(),
        ...(chat.kind === "group" && chat.members?.length ? { sender: chat.members[chat.messages.length % chat.members.length] } : {}),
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
    if (!inFolder(c, folder)) return false;
    if (query.trim() && !c.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
    return true;
  });

  const presenceLine = (chat) => {
    if (typingId === chat.id) return <span style={{ color: ACCENT }}>{t("telegram.typing")}</span>;
    if (chat.kind === "channel" || chat.kind === "group") return chat.sub || "";
    if (chat.kind === "saved") return "";
    return chat.online ? <span style={{ color: ACCENT }}>{t("telegram.online")}</span> : t("telegram.lastSeen");
  };

  /* ================= Shared pieces =================
     One state, one behaviour — desktop (Mac window) and phone (iOS shell)
     render these same fragments with different chrome, so sending / ticks
     / typing / auto-replies can never fork. */

  const searchField = (
    <div className="px-3 pt-3 pb-1.5 shrink-0">
      <label className="flex items-center gap-2 bg-black/[0.06] dark:bg-white/[0.08] rounded-full px-3.5 py-[7px] text-black/45 dark:text-white/45">
        <Search size={16} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("telegram.searchPlaceholder")}
          className="bg-transparent outline-none flex-1 min-w-0 text-[13.5px] text-[#222] dark:text-white placeholder:text-black/40 dark:placeholder:text-white/40" />
        {query && <button onClick={() => setQuery("")}><X size={15} /></button>}
      </label>
    </div>
  );

  const folderTabs = (
    <div className="flex gap-1 px-3 pt-1 pb-0 overflow-x-auto shrink-0 border-b border-black/[0.06] dark:border-white/[0.06]" style={{ scrollbarWidth: "none" }}>
      {FOLDERS.map(([id, key]) => (
        <button key={id} onClick={() => setFolder(id)}
          className={`relative whitespace-nowrap px-3 pt-1.5 pb-2 text-[13.5px] transition-colors ${folder === id ? "font-semibold" : "text-black/55 dark:text-white/55"}`}
          style={folder === id ? { color: ACCENT } : undefined}>
          {t(key)}
          {folder === id && <span className="absolute left-2 right-2 -bottom-px h-[3px] rounded-full" style={{ background: ACCENT }} />}
        </button>
      ))}
    </div>
  );

  const renderChatRows = (mobile) => (
    <>
      {shownChats.length === 0 && <p className="text-center text-[13px] opacity-50 py-8">{t("telegram.noResults")}</p>}
      {shownChats.map((c) => {
        const last = c.messages[c.messages.length - 1];
        const isActive = !mobile && active?.id === c.id;
        return (
          <button key={c.id} onClick={() => pick(c.id)}
            className={`w-full flex gap-3 px-3 py-2 text-left transition-colors ${isActive ? "bg-[#f1f1f1] dark:bg-[#242f3d]" : "hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"}`}>
            <ChatAvatar chat={c} size={mobile ? 52 : 48} />
            <span className="flex-1 min-w-0 py-0.5">
              <span className="flex items-center gap-1.5">
                <span className="font-semibold text-[14.5px] truncate">{c.name}</span>
                {c.verified && <Verified />}
                <span className="flex-1" />
                {last?.me && <Ticks status={last.status} size={15} />}
                {last && <span className={`text-[12px] shrink-0 ${c.unread && !c.muted ? "font-medium" : "opacity-45"}`} style={c.unread && !c.muted ? { color: ACCENT } : undefined}>{fmtListTime(last.ts, t)}</span>}
              </span>
              <span className="flex items-center gap-1.5 mt-[1px]">
                <span className={`flex-1 text-[13.5px] truncate ${c.unread ? "font-medium" : "opacity-55"}`}>
                  {last ? (
                    <>
                      {last.me && <span style={{ color: ACCENT }}>{t("telegram.you")}: </span>}
                      {!last.me && c.kind === "group" && last.sender && <span style={{ color: senderColor(last.sender) }}>{last.sender}: </span>}
                      {last.photoCss ? "🖼 " : ""}{last.text}
                    </>
                  ) : ""}
                </span>
                {c.muted && c.unread > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-black/25 dark:bg-white/25 text-white text-[11.5px] font-semibold grid place-items-center shrink-0">{c.unread}</span>
                )}
                {!c.muted && c.unread > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#00c853] text-white text-[11.5px] font-semibold grid place-items-center shrink-0">{c.unread}</span>
                )}
                {c.unread === 0 && c.pinned && <Pin size={14} className="opacity-35 shrink-0 rotate-45" />}
              </span>
            </span>
          </button>
        );
      })}
    </>
  );

  const messagesArea = (mobile) => (
    <div ref={scrollRef} className={`flex-1 overflow-y-auto bg-[#dfe8d2] dark:bg-[#0e1621] ${mobile ? "px-3 py-3" : "px-[6%] max-[900px]:px-4 py-4"}`}
      style={{
        backgroundImage: "radial-gradient(rgba(127,127,127,0.13) 1px, transparent 1.1px), linear-gradient(160deg, rgba(255,255,255,0.30), rgba(0,0,0,0.03))",
        backgroundSize: "22px 22px, 100% 100%",
      }}>
      <div className={`${mobile ? "" : "max-w-[780px] mx-auto "}flex flex-col`}>
        {active.messages.map((m, i) => {
          const prev = active.messages[i - 1];
          const newDay = !prev || !dayjs(prev.ts).isSame(dayjs(m.ts), "day");
          const isChannel = active.kind === "channel";
          return (
            <div key={m.id} className="flex flex-col">
              {newDay && (
                <span className="self-center bg-black/[0.18] text-white text-[12px] font-medium rounded-full px-3 py-[3px] my-2">
                  {dayLabel(m.ts, t)}
                </span>
              )}
              <div
                {...(mobile ? {
                  onPointerDown: (e) => { swipeX.current = e.clientX; },
                  onPointerUp: (e) => {
                    if (swipeX.current !== null && e.clientX - swipeX.current > 48 && !isChannel) {
                      setQuote({ name: m.me ? "You" : (m.sender || active.name), text: m.text });
                    }
                    swipeX.current = null;
                  },
                } : {})}
                className={`group relative ${isChannel ? (mobile ? "max-w-[92%]" : "max-w-[75%]") : mobile ? "max-w-[82%]" : "max-w-[65%] max-[900px]:max-w-[80%]"} px-3 pt-2 pb-1.5 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.12)] mb-[3px] ${m.me ? "self-end bg-[#effdde] dark:bg-[#2b5278] rounded-br-md" : "self-start bg-white dark:bg-[#182233] rounded-bl-md"}`}>
                {active.kind === "group" && !m.me && m.sender && (
                  <div className="text-[13px] font-semibold leading-tight" style={{ color: senderColor(m.sender) }}>{m.sender}</div>
                )}
                {isChannel && (
                  <div className="flex items-center gap-1 text-[13px] font-semibold leading-tight mb-0.5">
                    {active.name}{active.verified && <Verified />}
                  </div>
                )}
                {m.photoCss && (
                  <div className="h-44 -mx-1 mt-0.5 mb-1.5 rounded-lg grid place-items-center text-white/50" style={{ background: m.photoCss }}>
                    <ImageIcon size={34} />
                  </div>
                )}
                {m.link && (
                  <div className="rounded-md bg-black/[0.04] dark:bg-white/[0.06] border-l-[3px] px-2.5 py-1.5 mb-1" style={{ borderColor: ACCENT }}>
                    <div className="text-[12px] font-medium" style={{ color: ACCENT }}>{m.link.site}</div>
                    <div className="text-[13.5px] font-semibold leading-snug">{m.link.title}</div>
                    <div className="text-[12.5px] opacity-65 leading-snug line-clamp-2">{m.link.desc}</div>
                  </div>
                )}
                {m.quote && (
                  <div className="rounded-md bg-black/[0.04] dark:bg-black/25 border-l-[3px] px-2 py-1 mb-1 overflow-hidden" style={{ borderColor: ACCENT }}>
                    <div className="text-[12px] font-semibold" style={{ color: ACCENT }}>{m.quote.name}</div>
                    <div className="text-[12.5px] opacity-70 truncate">{m.quote.text}</div>
                  </div>
                )}
                <span className="text-[14.5px] leading-[1.35] whitespace-pre-wrap break-words">{m.text}</span>
                <span className="float-right flex items-center gap-1 ml-3 mt-[8px] select-none">
                  {Number.isFinite(m.views) && (
                    <span className="flex items-center gap-1 text-[11.5px] text-black/45 dark:text-white/50"><Eye size={14} />{fmtViews(m.views)}</span>
                  )}
                  <span className="text-[11.5px] text-black/45 dark:text-white/50">{dayjs(m.ts).format("HH:mm")}</span>
                  {m.me && <Ticks status={m.status} />}
                </span>
                {!isChannel && (
                  <button onClick={() => setQuote({ name: m.me ? "You" : (m.sender || active.name), text: m.text })}
                    title="Reply"
                    className="absolute -left-9 top-1 w-7 h-7 hidden group-hover:grid place-items-center rounded-full bg-white dark:bg-[#242f3d] shadow text-black/50 dark:text-white/60">
                    <Reply size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {typingId === active.id && (
          <div className="self-start bg-white dark:bg-[#182233] rounded-xl rounded-bl-md px-3.5 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.12)] flex gap-1">
            {[0, 1, 2].map((d) => (
              <span key={d} className="w-[7px] h-[7px] rounded-full bg-black/35 dark:bg-white/50 animate-bounce" style={{ animationDelay: `${d * 0.18}s` }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const quoteBar = quote && (
    <div className="shrink-0 bg-white dark:bg-[#17212b] px-4 pt-2 border-t border-black/[0.05] dark:border-white/[0.05]">
      <div className="flex items-center gap-2 rounded-lg bg-black/[0.04] dark:bg-black/25 border-l-[3px] px-3 py-1.5" style={{ borderColor: ACCENT }}>
        <div className="flex-1 min-w-0">
          <div className="text-[12.5px] font-semibold" style={{ color: ACCENT }}>{quote.name}</div>
          <div className="text-[13px] opacity-70 truncate">{quote.text}</div>
        </div>
        <button onClick={() => setQuote(null)} className="opacity-60 hover:opacity-100"><X size={17} /></button>
      </div>
    </div>
  );

  const composer = (mobile) => (
    <form onSubmit={(e) => { e.preventDefault(); send(); }}
      className={`shrink-0 bg-white dark:bg-[#17212b] flex items-end gap-1 ${mobile ? "px-2 pt-2 pb-[max(0.625rem,env(safe-area-inset-bottom))]" : "px-3 py-2.5"}`}>
      <span className="w-10 h-10 grid place-items-center rounded-full text-black/45 dark:text-white/55 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] shrink-0"><Smile size={23} /></span>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("telegram.messagePlaceholder")}
        className="flex-1 min-w-0 bg-transparent rounded-full px-2 py-[10px] outline-none text-[14.5px] placeholder:text-black/40 dark:placeholder:text-white/40" />
      <span className="w-10 h-10 grid place-items-center rounded-full text-black/45 dark:text-white/55 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] shrink-0"><Paperclip size={21} /></span>
      {draft.trim() ? (
        <button type="submit" className="w-11 h-11 grid place-items-center rounded-full text-white shrink-0 shadow transition-opacity hover:opacity-90" style={{ background: ACCENT }}><Send size={19} className="ml-0.5" /></button>
      ) : (
        <span className="w-11 h-11 grid place-items-center rounded-full text-black/45 dark:text-white/55 shrink-0"><Mic size={21} /></span>
      )}
    </form>
  );

  /* Channels are broadcasts: no composer, just a Mute / Unmute bar. */
  const channelBar = (mobile) => (
    <div className={`shrink-0 bg-white dark:bg-[#17212b] border-t border-black/[0.06] dark:border-white/[0.06] flex justify-center ${mobile ? "pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]" : "py-3"}`}>
      <button onClick={() => patchChat(active.id, (c) => ({ ...c, muted: !c.muted }))}
        className="flex items-center gap-2 font-semibold text-[14px] tracking-wide hover:opacity-80" style={{ color: ACCENT }}>
        {active.muted ? <Bell size={17} /> : <BellOff size={17} />}
        {active.muted ? t("telegram.unmute") : t("telegram.mute")}
      </button>
    </div>
  );

  const conversationBottom = (mobile) => (active.kind === "channel" ? channelBar(mobile) : <>{quoteBar}{composer(mobile)}</>);

  const headerPresence = presenceLine(active);

  /* ================= Phone layout (Telegram for iOS) ================= */
  if (phone) {
    const savedChat = chats.find((c) => c.kind === "saved");
    const mobileTab = (id, Icon, label, badge = 0) => (
      <button key={id} onClick={() => setTab(id)}
        className="relative flex-1 flex flex-col items-center gap-[1px] pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
        style={{ color: tab === id ? ACCENT : undefined }}>
        <span className={`relative ${tab === id ? "" : "text-black/45 dark:text-white/45"}`}>
          <Icon size={25} />
          {badge > 0 && (
            <span className="absolute -top-1.5 -right-3.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00c853] text-white text-[10.5px] font-semibold grid place-items-center">{badge}</span>
          )}
        </span>
        <span className={`text-[10.5px] font-medium leading-tight ${tab === id ? "" : "text-black/45 dark:text-white/45"}`}>{label}</span>
      </button>
    );

    return (
      <div className="flex flex-col h-full w-full min-w-0 text-sm bg-white dark:bg-[#17212b] text-[#222] dark:text-white overflow-hidden">
        {mobileOpen && active ? (
          <>
            <div className="shrink-0 bg-white dark:bg-[#17212b] border-b border-black/[0.06] dark:border-white/[0.06] flex items-center gap-1 px-1.5 py-1.5 z-10">
              <button onClick={() => setMobileOpen(false)} aria-label="Back"
                className="shrink-0 w-9 h-10 grid place-items-center rounded-full active:bg-black/[0.05] dark:active:bg-white/10" style={{ color: ACCENT }}>
                <ChevronLeft size={30} />
              </button>
              <ChatAvatar chat={active} size={36} />
              <div className="flex-1 min-w-0 ml-1.5">
                <div className="flex items-center gap-1 font-semibold text-[16px] leading-tight">
                  <span className="truncate">{active.name}</span>{active.verified && <Verified />}
                </div>
                {headerPresence !== "" && <div className="text-[12.5px] leading-tight opacity-55">{headerPresence}</div>}
              </div>
              <span className="flex items-center shrink-0 text-black/50 dark:text-white/60">
                <span className="w-9 h-10 grid place-items-center rounded-full active:bg-black/[0.05] dark:active:bg-white/10"><Phone size={18} /></span>
                <span className="w-9 h-10 grid place-items-center rounded-full active:bg-black/[0.05] dark:active:bg-white/10"><MoreVertical size={19} /></span>
              </span>
            </div>
            {messagesArea(true)}
            {conversationBottom(true)}
          </>
        ) : (
          <>
            <div className="flex-1 flex flex-col min-h-0 min-w-0">
              {tab === "chats" && (
                <>
                  <div className="px-4 pt-3 pb-0.5 flex items-center justify-between shrink-0">
                    <h2 className="text-[30px] font-bold tracking-tight leading-none">{t("telegram.chats")}</h2>
                    <span className="w-9 h-9 grid place-items-center rounded-full bg-black/[0.05] dark:bg-white/[0.08]" style={{ color: ACCENT }}><SquarePen size={18} /></span>
                  </div>
                  {searchField}
                  {folderTabs}
                  <div className="flex-1 overflow-y-auto py-1.5 min-h-0">
                    {renderChatRows(true)}
                  </div>
                </>
              )}
              {tab === "contacts" && (
                <>
                  <h2 className="text-[30px] font-bold tracking-tight leading-none px-4 pt-3 pb-2 shrink-0">{t("telegram.contacts")}</h2>
                  <div className="flex-1 overflow-y-auto min-h-0 py-1">
                    {sorted.filter((c) => c.kind === "user").map((c) => (
                      <button key={c.id} onClick={() => pick(c.id)} className="w-full flex items-center gap-3 px-4 py-2 text-left">
                        <ChatAvatar chat={c} size={44} />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 font-semibold text-[14.5px]"><span className="truncate">{c.name}</span>{c.verified && <Verified />}</span>
                          <span className="block text-[12.5px] opacity-55">{c.online ? t("telegram.online") : t("telegram.lastSeen")}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {tab === "settings" && (
                <>
                  <h2 className="text-[30px] font-bold tracking-tight leading-none px-4 pt-3 pb-2 shrink-0">{t("telegram.settings")}</h2>
                  <div className="flex-1 overflow-y-auto min-h-0">
                    <div className="flex flex-col items-center pt-3 pb-5">
                      <Avatar size={72} />
                      <div className="mt-2 font-semibold text-[19px]">{ME.name}</div>
                    </div>
                    {savedChat && (
                      <button onClick={() => pick(savedChat.id)} className="w-full flex items-center gap-3 px-4 py-2.5 text-left border-t border-black/[0.05] dark:border-white/[0.05]">
                        <span className="w-8 h-8 rounded-full grid place-items-center text-white" style={{ background: ACCENT }}><Bookmark size={16} fill="white" /></span>
                        <span className="text-[14.5px]">{savedChat.name}</span>
                      </button>
                    )}
                    {[[Sun, t("telegram.appearance")], [Bell, t("telegram.notifications")], [Lock, t("telegram.privacy")], [Database, t("telegram.dataStorage")]].map(([Icon, label]) => (
                      <div key={label} className="flex items-center gap-3 px-4 py-2.5 border-t border-black/[0.05] dark:border-white/[0.05]">
                        <span className="w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.08] grid place-items-center opacity-70"><Icon size={16} /></span>
                        <span className="text-[14.5px]">{label}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="shrink-0 flex border-t border-black/[0.08] dark:border-white/[0.08] bg-[#f7f7f7]/95 dark:bg-[#1c2733] px-4">
              {mobileTab("contacts", Users, t("telegram.contacts"))}
              {mobileTab("chats", MessageCircle, t("telegram.chats"), totalUnread)}
              {mobileTab("settings", Settings, t("telegram.settings"))}
            </div>
          </>
        )}
      </div>
    );
  }

  /* ================= Desktop layout (Telegram for Mac) ================= */
  return (
    <div className="flex h-full text-sm bg-white dark:bg-[#17212b] text-[#222] dark:text-white">
      {/* ---------- Chat list column ---------- */}
      <div className="w-[330px] max-[760px]:w-[280px] shrink-0 border-r border-black/[0.08] dark:border-white/[0.08] flex flex-col bg-white dark:bg-[#17212b]">
        {searchField}
        {folderTabs}
        <div className="flex-1 overflow-y-auto py-1.5">
          {renderChatRows(false)}
        </div>
      </div>

      {/* ---------- Conversation pane ---------- */}
      {active ? (
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-[56px] shrink-0 bg-white dark:bg-[#17212b] border-b border-black/[0.06] dark:border-white/[0.06] flex items-center gap-3 px-4 z-10">
            <ChatAvatar chat={active} size={40} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 font-semibold text-[15px] leading-tight">
                <span className="truncate">{active.name}</span>{active.verified && <Verified />}
              </div>
              {headerPresence !== "" && <div className="text-[12.5px] leading-tight opacity-55">{headerPresence}</div>}
            </div>
            <span className="flex items-center gap-1 text-black/50 dark:text-white/60">
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.07]"><Phone size={18} /></span>
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.07]"><Search size={19} /></span>
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.07]"><Video size={20} /></span>
              <span className="w-10 h-10 grid place-items-center rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.07]"><MoreVertical size={19} /></span>
            </span>
          </div>

          {messagesArea(false)}
          {conversationBottom(false)}

        </div>
      ) : (
        <div className="flex-1 grid place-items-center bg-[#f4f4f5] dark:bg-[#0e1621]">
          <div className="text-center px-8">
            <span className="mx-auto mb-4 w-16 h-16 rounded-full grid place-items-center text-white" style={{ background: `linear-gradient(180deg,#37aee2,#1e96c8)` }}><Send size={30} className="ml-0.5" /></span>
            <h3 className="text-xl font-light mb-1.5">{t("telegram.selectChat")}</h3>
            <p className="text-[13px] opacity-55">{t("telegram.selectChatHint")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
