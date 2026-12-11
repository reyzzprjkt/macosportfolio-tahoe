"use client";
/* Appearance pane. */
import { Sun } from "lucide-react";
import { ACCENT_COLORS, accentHex, accentName } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Toggle, Card, Row, PaneTitle, SectionLabel, Note, Popup } from "../ui";

/* Mini window mock used by the Auto / Light / Dark previews. */
export function AppearanceMock({ mode, selected }) {
  const win = (darkWin) => (
    <div className={`w-full h-full ${darkWin ? "bg-neutral-800" : "bg-white"}`}>
      <div className={`h-[13px] flex items-center gap-[3px] px-1.5 ${darkWin ? "bg-neutral-700" : "bg-neutral-100"}`}>
        <span className="w-[5px] h-[5px] rounded-full bg-[#ff5f57]" />
        <span className="w-[5px] h-[5px] rounded-full bg-[#febc2e]" />
        <span className="w-[5px] h-[5px] rounded-full bg-[#28c840]" />
      </div>
      <div className="flex" style={{ height: "calc(100% - 13px)" }}>
        <div className={`w-[30%] ${darkWin ? "bg-neutral-700/70" : "bg-[#bcd8f5]"}`} />
        <div className="flex-1 p-1.5 space-y-1">
          <div className={`h-1.5 rounded-full w-4/5 ${darkWin ? "bg-white/30" : "bg-black/20"}`} />
          <div className={`h-1.5 rounded-full w-3/5 ${darkWin ? "bg-white/20" : "bg-black/10"}`} />
          <div className={`h-1.5 rounded-full w-2/3 ${darkWin ? "bg-white/15" : "bg-black/[0.07]"}`} />
        </div>
      </div>
    </div>
  );
  return (
    <div className="relative w-[86px] h-[56px] rounded-lg overflow-hidden"
      style={{ boxShadow: selected ? "0 0 0 2px var(--accent, #0A84FF)" : "0 0 0 1px rgba(0,0,0,0.15)" }}>
      {win(mode === "dark")}
      {mode === "auto" && (
        <div className="absolute inset-0" style={{ clipPath: "polygon(58% 0, 100% 0, 100% 100%, 32% 100%)" }}>{win(true)}</div>
      )}
    </div>
  );
}

/* Tiny widget mock for the "Icon & widget style" choices. */
export function WidgetStyleMock({ styleId, accent, selected }) {
  const base = {
    default: "bg-white/85 text-neutral-600",
    dark: "bg-neutral-800 text-white",
    clear: "bg-sky-300/60 text-white",
    tinted: "text-white",
  }[styleId];
  const style = {
    boxShadow: selected ? "0 0 0 2px var(--accent, #0A84FF)" : "0 0 0 1px rgba(0,0,0,0.12)",
    ...(styleId === "tinted" ? { background: `color-mix(in srgb, ${accent} 45%, #ffffff)` } : {}),
  };
  return (
    <div className={`w-11 h-11 rounded-[11px] flex flex-col items-center justify-center gap-[3px] ${base}`} style={style}>
      <Sun size={15} />
      <span className="block w-5 h-[3px] rounded-full bg-current opacity-50" />
      <span className="block w-3.5 h-[3px] rounded-full bg-current opacity-30" />
    </div>
  );
}

export const MULTICOLOR_BG = "conic-gradient(#FF3B30, #FF9500, #FFCC00, #28CD41, #0A84FF, #AF52DE, #FF3B30)";

export function AppearancePane() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  const accent = accentHex(prefs.accent);
  const accentLabel = prefs.accent === "multicolor" ? t("set.app.multicolor") : accentName(prefs.accent);
  const highlightHex = prefs.highlight === "accent" ? accent : prefs.highlight;
  const highlightLabel = prefs.highlight === "accent" ? t("set.app.accentColor") : accentName(prefs.highlight);
  const folderLabel = prefs.folderColor === "automatic" ? t("set.app.automatic") : accentName(prefs.folderColor);
  const sidebarSizeLabels = { small: t("set.app.sizeSmall"), medium: t("set.app.sizeMedium"), large: t("set.app.sizeLarge") };
  const colorOpts = (current) => ACCENT_COLORS.filter((c) => c.id !== "multicolor")
    .map((c) => ({ key: c.id, label: c.name, dot: c.hex, value: c.hex, checked: current === c.hex }));

  return (
    <div>
      <PaneTitle>{t("set.sb.appearance")}</PaneTitle>
      <Card>
        <Row className="py-3">
          <span className="flex-1">{t("set.app.appearance")}</span>
          <div className="flex gap-4">
            {[["auto", t("set.app.auto")], ["light", t("set.app.light")], ["dark", t("set.app.dark")]].map(([mode, label]) => (
              <button key={mode} onClick={() => setPref({ appearanceMode: mode })} className="flex flex-col items-center gap-1.5">
                <AppearanceMock mode={mode} selected={prefs.appearanceMode === mode} />
                <span className={`text-xs ${prefs.appearanceMode === mode ? "font-medium" : "opacity-70"}`}>{label}</span>
              </button>
            ))}
          </div>
        </Row>
      </Card>

      <SectionLabel>{t("set.app.theme")}</SectionLabel>
      <Card>
        <Row className="py-3">
          <span className="flex-1">{t("set.app.color")}</span>
          <div className="flex flex-col items-start gap-1">
            <div className="flex gap-1.5">
              {ACCENT_COLORS.map((c) => {
                const val = c.id === "multicolor" ? "multicolor" : c.hex;
                const sel = prefs.accent === val;
                return (
                  <button key={c.id} title={c.name} aria-label={`Accent colour: ${c.name}`} onClick={() => setPref({ accent: val })}
                    className="w-[26px] h-[26px] rounded-full grid place-items-center transition-transform hover:scale-110"
                    style={sel ? { boxShadow: "0 0 0 2px #aeaeb2" } : undefined}>
                    <span className="w-5 h-5 rounded-full ring-1 ring-black/10 block"
                      style={{ background: c.id === "multicolor" ? MULTICOLOR_BG : c.hex }} />
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-white/50 pl-[5px]">{accentLabel}</div>
          </div>
        </Row>
        <Row>
          <span className="flex-1">{t("set.app.highlight")}</span>
          <Popup
            button={<><span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 shrink-0" style={{ background: highlightHex }} /><span>{highlightLabel}</span></>}
            options={[
              { key: "accent", label: t("set.app.accentColor"), dot: accent, value: "accent", checked: prefs.highlight === "accent" },
              ...colorOpts(prefs.highlight),
            ]}
            onPick={(v) => setPref({ highlight: v })}
          />
        </Row>
        <Row className="py-3">
          <span className="flex-1">{t("set.app.widgetStyle")}</span>
          <div className="flex gap-3">
            {[["default", t("set.app.styleDefault")], ["dark", t("set.app.dark")], ["clear", t("set.app.styleClear")], ["tinted", t("set.app.styleTinted")]].map(([id, label]) => (
              <button key={id} onClick={() => setPref({ widgetStyle: id })} className="flex flex-col items-center gap-1">
                <WidgetStyleMock styleId={id} accent={accent} selected={prefs.widgetStyle === id} />
                <span className={`text-[10px] ${prefs.widgetStyle === id ? "font-medium" : "opacity-70"}`}>{label}</span>
              </button>
            ))}
          </div>
        </Row>
        <Row>
          <span className="flex-1">{t("set.app.folderColor")}</span>
          <Popup
            button={<><span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 shrink-0" style={{ background: prefs.folderColor === "automatic" ? "#5EB1EF" : prefs.folderColor }} /><span>{folderLabel}</span></>}
            options={[
              { key: "automatic", label: t("set.app.automatic"), dot: "#5EB1EF", value: "automatic", checked: prefs.folderColor === "automatic" },
              ...colorOpts(prefs.folderColor),
            ]}
            onPick={(v) => setPref({ folderColor: v })}
          />
        </Row>
      </Card>

      <SectionLabel>{t("set.app.windows")}</SectionLabel>
      <Card>
        <Row>
          <span className="flex-1">{t("set.app.sidebarSize")}</span>
          <Popup
            button={<span>{sidebarSizeLabels[prefs.sidebarSize]}</span>}
            options={["small", "medium", "large"].map((v) => ({ key: v, label: sidebarSizeLabels[v], value: v, checked: prefs.sidebarSize === v }))}
            onPick={(v) => setPref({ sidebarSize: v })}
            width="w-40"
          />
        </Row>
        <Row>
          <span className="flex-1">{t("set.app.tint")}</span>
          <Toggle on={prefs.tintWindows} onClick={() => setPref({ tintWindows: !prefs.tintWindows })} />
        </Row>
        <Row>
          <span className="flex-1">{t("set.app.menuBarBorder")}</span>
          <Toggle on={prefs.menuBarBorder} onClick={() => setPref({ menuBarBorder: !prefs.menuBarBorder })} />
        </Row>
        <Row className="pb-1"><span>{t("set.app.showScroll")}</span></Row>
        {[["auto", t("set.app.scrollAuto")], ["scrolling", t("set.app.scrollScrolling")], ["always", t("set.app.scrollAlways")]].map(([v, label]) => (
          <button key={v} onClick={() => setPref({ scrollBars: v })}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 min-h-[34px] text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors">
            <span className={`w-[18px] h-[18px] rounded-full grid place-items-center shrink-0 ${prefs.scrollBars === v ? "" : "ring-1 ring-black/30 dark:ring-white/35"}`}
              style={prefs.scrollBars === v ? { background: "var(--accent, #0A84FF)" } : undefined}>
              {prefs.scrollBars === v && <span className="w-2 h-2 rounded-full bg-white" />}
            </span>
            <span>{label}</span>
          </button>
        ))}
      </Card>
      <Note>{t("set.app.note")}</Note>
    </div>
  );
}
