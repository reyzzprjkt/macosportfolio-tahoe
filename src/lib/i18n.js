"use client";
/* Bilingual UI strings (English / Bahasa Indonesia).
   The UI language is the persisted pref `prefs.lang` ("en" default, "id"),
   switched in Settings → General → Language & Region. Scope: system +
   app CHROME only — user content (emails, notes, chats, file names,
   project data) never translates, exactly like a real Mac.
   The dictionary is assembled from per-area fragments in ./i18n/ so
   areas can be edited independently; keys are flat dotted ids and the
   English text is the original UI wording. Lookup falls back to
   English, then to the key itself, so a missing translation degrades
   gracefully instead of crashing. */
import "dayjs/locale/id";
import { useStore } from "@/store/useStore";
import { core } from "./i18n/frag-core";
import { settings } from "./i18n/frag-settings";
import { shell } from "./i18n/frag-shell";
import { fragA } from "./i18n/frag-a";
import { fragB } from "./i18n/frag-b";
import { fragC } from "./i18n/frag-c";

export const STRINGS = { en: {}, id: {} };
for (const frag of [core, settings, shell, fragA, fragB, fragC]) {
  if (!frag) continue;
  Object.assign(STRINGS.en, frag.en || {});
  Object.assign(STRINGS.id, frag.id || {});
}

export function translate(lang, key, vars) {
  let s = (lang && STRINGS[lang] && STRINGS[lang][key]) ?? STRINGS.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/* Current UI language (reactive). */
export function useLang() {
  return useStore((s) => s.prefs.lang) || "en";
}

/* Hook: returns t(key, vars?) bound to the current language. Components
   re-render on language change because the hook subscribes to the pref. */
export function useT() {
  const lang = useLang();
  return (key, vars) => translate(lang, key, vars);
}

/* Non-reactive lookup for module-level helpers / event handlers. */
export function tNow(key, vars) {
  const lang = (typeof window !== "undefined" && useStore.getState().prefs.lang) || "en";
  return translate(lang, key, vars);
}
