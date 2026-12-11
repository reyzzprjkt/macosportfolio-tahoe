/* Seed defaults for the persisted demo state, computed once and shared
   by the system/apps slices for their initial field values. */
import { defaultPersistedState } from "./persisted";

export const defaults = defaultPersistedState();
