"use client";
/* WhatsApp small building blocks: avatar, ticks, time formatters. */
import dayjs from "dayjs";
import { Check, CheckCheck, Users } from "lucide-react";
import { SENDER_COLORS } from "./data";

export const senderColor = (name) => SENDER_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % SENDER_COLORS.length];

export const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const initials = (name) => name.replace(/[()—-]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

export const ChatAvatar = ({ chat, size = 44 }) => (
  <span className="rounded-full shrink-0 grid place-items-center text-white font-semibold select-none"
    style={{ width: size, height: size, background: chat.color, fontSize: Math.round(size * 0.36) }}>
    {chat.group ? <Users style={{ width: size * 0.5, height: size * 0.5 }} /> : initials(chat.name)}
  </span>
);

export function Ticks({ status, size = 15 }) {
  if (status === "sent") return <Check size={size} className="text-black/40 dark:text-white/50 shrink-0" />;
  return <CheckCheck size={size} className={`shrink-0 ${status === "read" ? "text-[#53bdeb]" : "text-black/40 dark:text-white/50"}`} />;
}

export const fmtListTime = (ts, t) => {
  const d = dayjs(ts);
  if (d.isSame(dayjs(), "day")) return d.format("HH:mm");
  if (d.isSame(dayjs().subtract(1, "day"), "day")) return t("whatsapp.yesterday");
  return d.format("DD/MM/YYYY");
};

export const dayLabel = (ts, t) => {
  const d = dayjs(ts);
  if (d.isSame(dayjs(), "day")) return t("whatsapp.today");
  if (d.isSame(dayjs().subtract(1, "day"), "day")) return t("whatsapp.yesterday");
  return d.format("D MMMM YYYY");
};
