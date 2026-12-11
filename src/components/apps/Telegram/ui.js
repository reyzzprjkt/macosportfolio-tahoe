"use client";
/* Telegram small building blocks: avatar, verified badge, ticks, formatters. */
import dayjs from "dayjs";
import { BadgeCheck, Bookmark, Check, CheckCheck } from "lucide-react";
import { ACCENT, SENDER_COLORS } from "./data";

export const senderColor = (name) => SENDER_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % SENDER_COLORS.length];

export const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const initials = (name) => name.replace(/[()—-]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

export const fmtViews = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1).replace(/\.0$/, "")}K` : `${v}`);

export const ChatAvatar = ({ chat, size = 48 }) => (
  <span className="relative shrink-0">
    <span className="rounded-full grid place-items-center text-white font-semibold select-none"
      style={{ width: size, height: size, background: chat.kind === "saved" ? `linear-gradient(180deg,#37aee2,#1e96c8)` : chat.color, fontSize: Math.round(size * 0.36) }}>
      {chat.kind === "saved" ? <Bookmark style={{ width: size * 0.48, height: size * 0.48 }} fill="white" /> : initials(chat.name)}
    </span>
    {chat.kind === "user" && chat.online && (
      <span className="absolute bottom-0 right-0 w-[13px] h-[13px] rounded-full bg-[#0acb5b] ring-2 ring-white dark:ring-[#17212b]" />
    )}
  </span>
);

export const Verified = () => <BadgeCheck size={17} className="shrink-0" style={{ color: "#fff", fill: ACCENT }} />;

export function Ticks({ status, size = 16 }) {
  if (status === "sent") return <Check size={size} className="text-black/35 dark:text-white/45 shrink-0" />;
  return <CheckCheck size={size} className={`shrink-0 ${status === "read" ? "text-[#4bb34b]" : "text-black/35 dark:text-white/45"}`} />;
}

export const fmtListTime = (ts, t) => {
  const d = dayjs(ts);
  if (d.isSame(dayjs(), "day")) return d.format("HH:mm");
  if (d.isSame(dayjs().subtract(1, "day"), "day")) return t("telegram.yesterday");
  return d.format("DD/MM/YYYY");
};

export const dayLabel = (ts, t) => {
  const d = dayjs(ts);
  if (d.isSame(dayjs(), "day")) return t("telegram.today");
  if (d.isSame(dayjs().subtract(1, "day"), "day")) return t("telegram.yesterday");
  return d.format("D MMMM YYYY");
};
