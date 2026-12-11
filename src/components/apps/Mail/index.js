"use client";
import { useState } from "react";
import dayjs from "dayjs";
import {
  Send, Plus, Search, X,
} from "lucide-react";
import { ME } from "@/constants/data";
import { useT } from "@/lib/i18n";

/* ================= Mail — three panes, working compose → Sent ================= */
/* Exported: Notification Center (Desktop.js) shows the top inbox messages
   from this same seed data. */
export const INITIAL_MAIL = {
  inbox: [
    { id: 1, from: "Sinta", subject: "Your X-style portfolio!", body: "Hi Rizqi,\n\nJust opened reyzzprjkt.vercel.app — the X-profile layout is such a fun idea, and the pinned project posts make it feel alive.\n\nThanks for sharing!\nSinta", date: "2026-12-11", unread: true },
    { id: 2, from: "Bima", subject: "Windows in the browser?!", body: "Hi Rizqi,\n\nThe Windows Portfolio is wild — boot screen, Start menu, even Settings works. Can we schedule a call next week? I want to hear how you built it.\n\n— Bima", date: "2026-12-11", unread: true },
    { id: 3, from: "Vercel", subject: "Your deployment is ready", body: "Project macos-portfolio was deployed successfully.\n\n(This is a dummy message inside this macOS demo — no real email was sent or received.)", date: "2026-11-26", unread: false },
    { id: 4, from: "Bu Rina", subject: "Portfolio-nya bagus!", body: "Rizqi, portfolio macOS-nya bagus sekali, seperti komputer beneran. Terima kasih sudah dikasih lihat!\n\n— Bu Rina", date: "2026-12-10", unread: false },
    { id: 5, from: "GitHub", subject: "[reyzzprjkt] Your weekly digest", body: "Here's what happened in your repositories this week… (dummy notification)", date: "2026-11-22", unread: false },
  ],
  sent: [
    { id: 101, from: "Rizqi", subject: "Re: Portfolio collaboration", body: "Thanks for reaching out! I'd be happy to help — sending over a few ideas tomorrow.\n\n— Rizqi", date: "2026-11-25", unread: false },
  ],
  drafts: [
    { id: 201, from: "Rizqi", subject: "Ideas for v2", body: "Draft: Finder realism pass, guestbook app…", date: "2026-11-27", unread: false },
  ],
  junk: [
    { id: 301, from: "Totally Legit SEO", subject: "GUARANTEED #1 ON GOOGLE!!!", body: "Buy our miracle SEO package now!!! (Definitely junk.)", date: "2026-11-20", unread: false },
  ],
  trash: [],
};
const MAILBOXES = [["inbox", "mail.inbox"], ["sent", "mail.sent"], ["drafts", "mail.drafts"], ["junk", "mail.junk"], ["trash", "mail.trash"]];
export function MailApp() {
  const t = useT();
  const [boxes, setBoxes] = useState(INITIAL_MAIL);
  const [box, setBox] = useState("inbox");
  const [selId, setSelId] = useState(1);
  const [q, setQ] = useState("");
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState({ to: "", subject: "", body: "" });
  const list = (boxes[box] || []).filter((m) => (m.from + m.subject + m.body).toLowerCase().includes(q.toLowerCase()));
  const sel = (boxes[box] || []).find((m) => m.id === selId) || list[0];
  const unread = (b) => boxes[b].filter((m) => m.unread).length;
  const pick = (m) => { setSelId(m.id); if (m.unread) setBoxes((bs) => ({ ...bs, [box]: bs[box].map((x) => (x.id === m.id ? { ...x, unread: false } : x)) })); };
  const send = () => {
    const msg = { id: Date.now(), from: "Rizqi", subject: draft.subject || t("mail.noSubject"), body: draft.body, date: dayjs().format("YYYY-MM-DD"), unread: false };
    setBoxes((bs) => ({ ...bs, sent: [msg, ...bs.sent] }));
    setComposing(false); setDraft({ to: "", subject: "", body: "" }); setBox("sent"); setSelId(msg.id);
  };
  return (
    <div className="relative flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Mailboxes — floating rounded sidebar card, same as Photos/Finder. */}
      <aside className="w-44 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
        <div className="px-2 pt-1 pb-1 text-[11px] font-semibold opacity-50">{t("mail.mailboxes")}</div>
        {MAILBOXES.map(([id, label]) => (
          <button key={id} onClick={() => { setBox(id); setSelId((boxes[id] || [])[0]?.id); }} className={`flex items-center w-full text-left px-2 py-[6px] rounded-md text-[13px] ${box === id ? "bg-black/10 dark:bg-white/15 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <span className="flex-1">{t(label)}</span>
            {unread(id) > 0 && <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-neutral-400/40 font-semibold">{unread(id)}</span>}
            {id !== "inbox" && boxes[id].length > 0 && unread(id) === 0 && <span className="text-[11px] opacity-40">{boxes[id].length}</span>}
          </button>
        ))}
        <button onClick={() => setComposing(true)} className="mt-4 flex items-center gap-1.5 px-2 py-1.5 text-blue-500 text-[13px] font-medium"><Plus size={14} /> {t("mail.newMessage")}</button>
        <p className="px-2 pt-3 text-[10px] opacity-40 leading-relaxed">{t("mail.demoNote", { email: ME.email })}</p>
        </div>
      </aside>
      <div className="w-64 shrink-0 border-r border-black/[0.07] dark:border-white/[0.07] flex flex-col">
        <label className="flex items-center gap-1.5 m-2 bg-black/[0.05] dark:bg-white/10 rounded-lg px-2.5 py-1.5">
          <Search size={13} className="opacity-50" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("common.search")} className="bg-transparent outline-none w-full text-[13px]" />
        </label>
        <div className="flex-1 overflow-auto">
          {list.length === 0 && <div className="p-4 text-center opacity-50">{t("mail.noMessages")}</div>}
          {list.map((m) => (
            <button key={m.id} onClick={() => pick(m)} className={`block w-full text-left px-3 py-2.5 border-b border-black/[0.05] dark:border-white/[0.05] ${sel?.id === m.id ? "bg-blue-500 text-white" : ""}`}>
              <div className="flex items-center gap-1.5">
                {m.unread && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                <span className="font-semibold text-[13px] truncate flex-1">{m.from}</span>
                <span className={`text-[11px] ${sel?.id === m.id ? "text-white/70" : "opacity-50"}`}>{dayjs(m.date).format("M/D/YY")}</span>
              </div>
              <div className="text-[13px] truncate">{m.subject}</div>
              <div className={`text-xs line-clamp-2 ${sel?.id === m.id ? "text-white/75" : "opacity-60"}`}>{m.body.split("\n")[0]}</div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 min-w-0 overflow-auto p-5">
        {sel ? (<>
          <div className="text-xs opacity-50">{dayjs(sel.date).format("MMMM D, YYYY [at] h:mm A")}</div>
          <h3 className="text-lg font-semibold mt-0.5">{sel.subject}</h3>
          <div className="flex items-center gap-2.5 mt-2 pb-3 border-b border-black/[0.07] dark:border-white/[0.07]">
            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 text-white grid place-items-center font-bold">{sel.from[0]}</span>
            <div><div className="font-medium text-[13px]">{sel.from}</div><div className="text-xs opacity-55">{t("mail.to")} {box === "sent" || box === "drafts" ? t("mail.clientDummy") : "Rizqi"}</div></div>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[13.5px] leading-relaxed mt-4">{sel.body}</pre>
        </>) : <div className="h-full grid place-items-center opacity-40">{t("mail.noMessageSelected")}</div>}
      </div>
      {composing && (
        <div className="absolute inset-0 z-40 bg-black/30 grid place-items-center p-6" onClick={() => setComposing(false)}>
          <div className="bg-white dark:bg-neutral-900 text-neutral-800 dark:text-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center px-4 py-2.5 bg-black/[0.04] dark:bg-white/[0.05] border-b border-black/[0.06] dark:border-white/[0.06]">
              <span className="font-medium text-[13px] flex-1">{t("mail.newMessage")}</span>
              <button onClick={() => setComposing(false)} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"><X size={14} /></button>
            </div>
            <div className="p-4 flex flex-col gap-2">
              <label className="flex gap-2 items-center border-b border-black/10 dark:border-white/10 pb-2 text-[13px]">{t("mail.to")}<input value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} className="flex-1 bg-transparent outline-none" placeholder="client@example.com (dummy)" /></label>
              <label className="flex gap-2 items-center border-b border-black/10 dark:border-white/10 pb-2 text-[13px]">{t("mail.subject")}<input value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} className="flex-1 bg-transparent outline-none" /></label>
              <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={7} className="bg-transparent outline-none resize-none text-[13.5px]" placeholder={t("mail.writePlaceholder")} />
              <div className="flex items-center justify-between">
                <span className="text-[11px] opacity-50">{t("mail.sendNote")}</span>
                <button onClick={send} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-500 text-white text-[13px]"><Send size={13} /> {t("mail.send")}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
