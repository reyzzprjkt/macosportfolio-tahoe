"use client";
/* WhatsApp canned data: auto-replies, call log seeds, sender colours. */

/* ================= WhatsApp — a simulation of WhatsApp for Mac =================
   Chats live in the shared store (`whatsapp` slice, persisted.js) and
   survive reloads. Sending works: your message lands with a single tick,
   flips to delivered, then read (blue), the contact shows "typing…" and
   answers with a canned reply. All people are the portfolio's dummy cast —
   nobody real, nothing leaves this Mac. */

export const REPLIES = [
  "Siap, ditampung dulu ya 👍",
  "Oke, noted!",
  "Haha iya, bener banget 😄",
  "Nanti aku kabarin lagi ya",
  "Mantap, makasih Rizqi!",
  "Boleh, kirim aja detailnya 🙏",
  "Siap, aman!",
  "Okee, aku cek dulu ya",
  "Sounds good! Let's do it 🚀",
];

export const SENDER_COLORS = ["#e91e63", "#9c27b0", "#3f51b5", "#009688", "#ff5722", "#795548", "#607d8b"];

/* Static call history for the Calls rail panel (names/colours resolve
   against the live chats, so renames in the seed stay consistent). */
export const CALLS = [
  { chatId: "wa-sinta", kind: "video", dir: "out", mins: 400 },
  { chatId: "wa-lapangan", kind: "voice", dir: "in", mins: 1500 },
  { chatId: "wa-bima", kind: "voice", dir: "missed", mins: 2900 },
  { chatId: "wa-rina", kind: "video", dir: "in", mins: 4500 },
  { chatId: "wa-dimas", kind: "voice", dir: "out", mins: 7400 },
];
