"use client";
/* The store, composed from domain slices (see windows.js / system.js /
   apps.js). Public surface unchanged: `useStore` + `smStageApps`. */
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { savePersistedState } from "./persisted";
import { createWindowsSlice } from "./windows";
import { createSystemSlice } from "./system";
import { createAppsSlice } from "./apps";

export { smStageApps } from "./windows";

export const useStore = create(immer((set, get) => ({
  ...createSystemSlice(set, get),
  ...createAppsSlice(set, get),
  ...createWindowsSlice(set, get),
})));

/* Persist the demo state to localStorage whenever one of its slices changes
   (debounced, client-only, and only after hydration so we never overwrite a
   saved state with the seed defaults before it has been loaded). */
if (typeof window !== "undefined") {
  let timer = null;
  let last = null;
  useStore.subscribe((state) => {
    if (!state.hydrated) return;
    const slices = [state.fsRoot, state.icloudRoot, state.notes, state.calendarEvents, state.reminders, state.contacts, state.whatsapp, state.telegram, state.vscode, state.tipsState, state.trashItems, state.prefs, state.photoFavs, state.storeState];
    if (last && slices.every((v, i) => v === last[i])) return;
    last = slices;
    clearTimeout(timer);
    timer = setTimeout(() => savePersistedState(useStore.getState()), 200);
  });
}
