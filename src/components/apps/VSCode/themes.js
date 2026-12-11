"use client";
/* Themes: syntax palettes, One Dark Pro / Light Modern chrome, extensions list, editor font. */

export const PALETTES = {
  dark: { kw: "#c678dd", ctl: "#c678dd", str: "#98c379", com: "#7f848e", num: "#d19a66", fn: "#61afef", type: "#e5c07b", tag: "#e06c75", attr: "#d19a66", plain: "#abb2bf", punct: "#abb2bf", prop: "#56b6c2", head: "#61afef" },
  light: { kw: "#0000ff", ctl: "#af00db", str: "#a31515", com: "#008000", num: "#098658", fn: "#795e26", type: "#267f99", tag: "#0000ff", attr: "#e50000", plain: "#3b3b3b", punct: "#3b3b3b", prop: "#001080", head: "#0000ff" },
};

/* ---------------- Themes -------------------------------------------------- */
export const THEMES = {
  dark: {
    // One Dark Pro chrome: editor #282c34, sidebar/panel #21252b,
    // activity bar #333842, foreground #abb2bf. Status bar stays VS Code blue.
    bg: "#282c34", side: "#21252b", activity: "#333842", titlebar: "#282c34",
    tabbar: "#21252b", tabActive: "#282c34", tabInactive: "#21252b", panel: "#21252b",
    border: "#181a1f", text: "#abb2bf", dim: "#7f848e", hover: "#2c313a",
    selected: "#2c313a", input: "#1e2228", lineHi: "rgba(255,255,255,0.045)",
    gutter: "#495162", pal: PALETTES.dark,
  },
  light: {
    bg: "#ffffff", side: "#f3f3f3", activity: "#f3f3f3", titlebar: "#e8e8e8",
    tabbar: "#f3f3f3", tabActive: "#ffffff", tabInactive: "#ececec", panel: "#f3f3f3",
    border: "#e0e0e0", text: "#3b3b3b", dim: "#717171", hover: "#e8e8e8",
    selected: "#e4e6f1", input: "#ffffff", lineHi: "rgba(0,0,0,0.05)",
    gutter: "#237893", pal: PALETTES.light,
  },
};

export const EXTENSIONS = [
  { letter: "P", color: "#6d28d9", name: "Prettier — Code formatter", pub: "Prettier", ver: "v11.0.0", desc: "Code formatter using prettier" },
  { letter: "E", color: "#4b32c3", name: "ESLint", pub: "Microsoft", ver: "v3.0.10", desc: "Integrates ESLint JavaScript into VS Code" },
  { letter: "G", color: "#7c3aed", name: "GitLens — Git supercharged", pub: "GitKraken", ver: "v16.0.0", desc: "Supercharge Git within VS Code" },
  { letter: "T", color: "#0ea5e9", name: "Tailwind CSS IntelliSense", pub: "Tailwind Labs", ver: "v0.12.0", desc: "Intelligent Tailwind CSS tooling" },
  { letter: "!", color: "#ef4444", name: "Error Lens", pub: "Alexander", ver: "v3.20.0", desc: "Improve highlighting of errors and warnings" },
];

export const FONT = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: 13, lineHeight: "20px" };
