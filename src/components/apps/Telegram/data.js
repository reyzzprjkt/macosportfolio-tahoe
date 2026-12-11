"use client";
/* Telegram canned data: auto-replies, folders, sender colours. */

/* ================= Telegram — a simulation of Telegram for Mac =================
   Chats live in the shared store (`telegram` slice, persisted.js) and
   survive reloads. Sending works like WhatsApp: ticks progress, the other
   side shows "typing…" and answers with a canned reply — except Saved
   Messages, Rizqi's cloud notebook, where messages just save, and the
   channels, which are read-only broadcasts with view counts. All people
   are the portfolio's dummy cast; nothing leaves this Mac. */

export const REPLIES = [
  "Siap, aman 👍",
  "Oke, noted!",
  "Haha iya juga ya 😄",
  "Nanti aku kabarin lagi",
  "Mantap, makasih Rizqi!",
  "Boleh, kirim aja detailnya",
  "Gas 🔥",
  "Okee, aku cek dulu ya",
  "Deal. Let's ship it 🚀",
];

export const ACCENT = "#2aabee";

export const SENDER_COLORS = ["#e91e63", "#9c27b0", "#3f51b5", "#009688", "#ff5722", "#795548", "#607d8b"];

export const FOLDERS = [
  ["all", "telegram.allChats"],
  ["personal", "telegram.personal"],
  ["groups", "telegram.groups"],
  ["channels", "telegram.channels"],
];

export const inFolder = (c, folder) =>
  folder === "all" ? true
  : folder === "personal" ? c.kind === "user" || c.kind === "saved"
  : folder === "groups" ? c.kind === "group"
  : c.kind === "channel";
