"use client";
/* General pane and its sub-views (About, Software Update, Storage, ...). */
import { useState } from "react";
import { Settings as Gear, Monitor, ChevronRight, Info, RefreshCw, HardDrive, Heart, Airplay, KeyRound, CalendarClock, Languages } from "lucide-react";
import { MAC } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Card, Note } from "../ui";

/* ================= General ================= */

export const GENERAL_ROWS = [
  { id: "about", labelKey: "set.gen.about", color: "#8e8e93", Icon: Info },
  { id: "software", labelKey: "set.gen.software", color: "#8e8e93", Icon: RefreshCw },
  { id: "storage", labelKey: "set.gen.storage", color: "#8e8e93", Icon: HardDrive },
  { id: "applecare", labelKey: "set.gen.applecare", color: "#ff3b30", Icon: Heart },
  { id: "airdrop", labelKey: "set.gen.airdrop", color: "#0a84ff", Icon: Airplay },
  { id: "autofill", labelKey: "set.gen.autofill", color: "#8e8e93", Icon: KeyRound },
  { id: "datetime", labelKey: "set.gen.datetime", color: "#0a84ff", Icon: CalendarClock },
  { id: "language", labelKey: "set.gen.language", color: "#0a84ff", Icon: Languages },
];

export function GeneralList({ go }) {
  const t = useT();
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-2 pb-5">
        <span className="w-[54px] h-[54px] rounded-[13px] bg-gradient-to-b from-neutral-400 to-neutral-500 grid place-items-center text-white shadow">
          <Gear size={30} />
        </span>
        <h2 className="text-xl font-semibold mt-2.5">{t("set.sb.general")}</h2>
        <p className="text-xs text-neutral-500 dark:text-white/55 max-w-[350px] mt-1 leading-relaxed">
          {t("set.general.blurb")}
        </p>
      </div>
      <Card>
        {GENERAL_ROWS.map((r) => (
          <button key={r.id} onClick={() => go({ pane: "general", view: r.id })}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
            <span className="w-5 h-5 rounded-[5px] grid place-items-center text-white shrink-0" style={{ background: r.color }}>
              <r.Icon size={12} />
            </span>
            <span className="flex-1">{t(r.labelKey)}</span>
            <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
          </button>
        ))}
      </Card>
    </div>
  );
}

export function GeneralSub({ view, go }) {
  switch (view) {
    case "about": return <AboutView go={go} />;
    case "software": return <SoftwareUpdateView />;
    case "storage": return <StorageView />;
    case "applecare": return <AppleCareView />;
    case "airdrop": return <AirDropView />;
    case "autofill": return <AutoFillView />;
    case "datetime": return <DateTimeView />;
    case "language": return <LanguageView />;
    default: return null;
  }
}

/* Small macOS Tahoe swirl glyph (abstract conic-gradient disc). */
export function TahoeGlyph({ size = 20 }) {
  return (
    <span aria-hidden className="rounded-[5px] shrink-0 ring-1 ring-black/10 dark:ring-white/15"
      style={{
        width: size, height: size,
        background: "conic-gradient(from 215deg, #f7b733, #fc4a1a, #b24592, #4a90d9, #38b2ac, #a8e063, #f7b733)",
      }} />
  );
}

/* Pill button like the reference About page ("Details…", "System Report…"). */
export const AboutPill = ({ children, onClick }) => (
  <button onClick={onClick}
    className="px-2.5 py-[3px] rounded-md bg-black/[0.07] dark:bg-white/[0.12] hover:bg-black/[0.12] dark:hover:bg-white/[0.18] text-xs font-medium transition-colors shrink-0">
    {children}
  </button>
);

/* Settings → General → About, laid out after the real macOS Tahoe About
   page (Rizqi's reference photo): centered product photo + model name,
   right-aligned spec rows with hairlines, then the macOS / Displays /
   Storage groups with their Settings shortcuts and a System Report…
   button. This page is also what the Apple menu's "About This Mac"
   opens now, exactly like real Tahoe. */
export function AboutView({ go }) {
  const t = useT();
  const resetDemoData = useStore((s) => s.resetDemoData);
  const [resetDone, setResetDone] = useState(false);
  const [report, setReport] = useState(false);
  const used = STORAGE_SEGMENTS.reduce((a, s) => a + s.gb, 0);
  const free = STORAGE_TOTAL - used;
  const specs = [
    [t("set.about.name"), `${MAC.owner}'s ${MAC.name}`],
    [t("set.about.chip"), MAC.chip],
    [t("set.about.graphics"), "20-core GPU"],
    [t("set.about.memory"), MAC.memory],
    [t("set.about.serial"), MAC.serial],
  ];
  const reportRows = [
    [t("set.about.modelName"), `${MAC.name} (${MAC.sub})`],
    [t("set.about.chip"), MAC.chip],
    [t("set.about.totalCores"), "12 (8 Performance and 4 Efficiency)"],
    [t("set.about.graphics"), MAC.graphics],
    [t("set.about.memory"), MAC.memory],
    [t("set.about.startupDisk"), MAC.startupDisk],
    [t("set.about.serialSystem"), MAC.serial],
    ["macOS", `${MAC.osName} ${MAC.osVersion} (25A354)`],
  ];
  const label = "text-neutral-500 dark:text-white/50";
  const hairline = "border-black/[0.07] dark:border-white/[0.08]";
  return (
    <div className="max-w-[520px] mx-auto">
      <div className="flex flex-col items-center text-center pt-2">
        {/* Official Apple MacBook Pro product render (Apple Store CDN),
            tile backdrop removed: public/images/macbook-pro.png */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/macbook-pro.png" alt={MAC.name} draggable={false} className="h-[118px] w-auto select-none" />
        <h2 className="text-[26px] font-bold mt-2 leading-tight">{MAC.name}</h2>
      </div>

      <div className={`divide-y divide-black/[0.07] dark:divide-white/[0.08] text-[13px] mt-2`}>
        {specs.map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-3 py-[7px]">
            <span className={`shrink-0 ${label}`}>{k}</span>
            <span className="flex-1 text-right">{v}</span>
          </div>
        ))}
        <div className="flex items-center gap-3 py-[7px]">
          <span className={`shrink-0 ${label}`}>{t("set.about.coverage")}</span>
          <span className="flex-1 text-right">AppleCare+</span>
          <AboutPill onClick={() => go && go({ pane: "general", view: "applecare" })}>{t("set.about.details")}</AboutPill>
        </div>
      </div>

      <div className="mt-5">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>macOS</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          <TahoeGlyph />
          <span className="flex-1">{MAC.osName}</span>
          <span className={label}>{t("set.about.version", { v: MAC.osVersion })}</span>
        </div>
      </div>

      <div className="mt-4">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>{t("set.about.displays")}</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          <Monitor size={18} className="shrink-0 text-neutral-500 dark:text-white/55" />
          <span className="flex-1">{t("set.about.builtin")}</span>
          <span className={label}>14-inch (3024 × 1964)</span>
        </div>
        <div className="flex justify-end pt-1">
          <AboutPill onClick={() => go && go({ pane: "displays", view: null })}>{t("set.about.displaySettings")}</AboutPill>
        </div>
      </div>

      <div className="mt-4">
        <div className={`text-[13px] font-medium ${label} mb-0.5`}>{t("set.gen.storage")}</div>
        <div className={`flex items-center gap-2.5 py-[7px] border-t ${hairline} text-[13px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/harddisk.svg" alt="" draggable={false} className="w-[18px] h-[18px] shrink-0" />
          <span className="flex-1">{MAC.startupDisk}</span>
          <span className={label}>{t("set.about.availableOf", { free, total: STORAGE_TOTAL })}</span>
        </div>
        <div className="flex justify-end pt-1">
          <AboutPill onClick={() => go && go({ pane: "general", view: "storage" })}>{t("set.about.storageSettings")}</AboutPill>
        </div>
      </div>

      <div className="flex justify-center mt-6">
        <AboutPill onClick={() => setReport(!report)}>{t("set.about.systemReport")}</AboutPill>
      </div>
      {report && (
        <Card className="mt-4 px-4 py-3">
          <div className="font-semibold text-[13px] mb-1.5">{t("set.about.hardwareOverview")}</div>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07] text-[12.5px]">
            {reportRows.map(([k, v]) => (
              <div key={k} className="flex gap-3 py-[5px]">
                <span className={`w-[150px] shrink-0 text-right font-medium ${label}`}>{k}:</span>
                <span className="flex-1">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-2.5">
            <AboutPill onClick={() => setReport(false)}>{t("common.close")}</AboutPill>
          </div>
        </Card>
      )}

      <Note>
        {t("set.about.creditPre")}{" "}
        <a href="https://github.com/vinceliuice/MacTahoe-icon-theme" target="_blank" rel="noreferrer" className="underline">MacTahoe icon theme</a>{" "}
        {t("set.about.creditPost")}
      </Note>
      <Card className="mt-4">
        <Row>
          <div className="flex-1 min-w-0">
            <div className="font-medium">{t("set.about.demoTitle")}</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">{t("set.about.demoBody")}</div>
          </div>
          <button onClick={() => { resetDemoData(); setResetDone(true); }} className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs shrink-0">{t("set.about.resetBtn")}</button>
        </Row>
      </Card>
      {resetDone && <p className="text-xs text-green-600 dark:text-green-400 mt-2">{t("set.about.resetDone")}</p>}
    </div>
  );
}

export function SoftwareUpdateView() {
  const t = useT();
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState(null);
  const check = () => {
    if (checking) return;
    setChecking(true);
    setTimeout(() => { setChecking(false); setCheckedAt(dayjs().format("h:mm A")); }, 1200);
  };
  return (
    <div>
      <SubTitle>{t("set.gen.software")}</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-11 h-11 rounded-[10px] bg-gradient-to-b from-neutral-400 to-neutral-600 grid place-items-center text-white shrink-0">
            <AppleLogo size={24} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-medium">{t("set.sw.upToDate")}</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">{MAC.osName} {MAC.osVersion}{checkedAt ? t("set.sw.lastChecked", { time: checkedAt }) : ""}</div>
          </div>
          <button onClick={check} disabled={checking} className="px-3 py-1.5 rounded-lg bg-black/[0.06] dark:bg-white/10 text-xs font-medium shrink-0 flex items-center gap-1.5 disabled:opacity-60">
            {checking && <RefreshCw size={12} className="animate-spin" />}{checking ? t("set.sw.checking") : t("set.sw.checkNow")}
          </button>
        </Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.sw.auto")} defaultOn />
      </Card>
      <Note>{t("set.sw.note")}</Note>
    </div>
  );
}

export const STORAGE_SEGMENTS = [
  { nameKey: "set.storage.system", gb: 68, color: "#8e8e93" },
  { nameKey: "common.applications", gb: 92, color: "#0a84ff" },
  { nameKey: "common.documents", gb: 124, color: "#ffd60a" },
  { nameKey: "set.storage.other", gb: 38, color: "#48484a" },
];

export const STORAGE_TOTAL = 512;

export function StorageView() {
  const t = useT();
  const used = STORAGE_SEGMENTS.reduce((a, s) => a + s.gb, 0);
  const free = STORAGE_TOTAL - used;
  return (
    <div>
      <SubTitle>{t("set.gen.storage")}</SubTitle>
      <div className="flex items-baseline justify-between mb-2">
        <span className="font-medium">{MAC.startupDisk}</span>
        <Muted>{t("set.storage.usedOf", { used, total: STORAGE_TOTAL })}</Muted>
      </div>
      <div className="flex h-6 rounded-md overflow-hidden ring-1 ring-black/10 dark:ring-white/10">
        {STORAGE_SEGMENTS.map((s) => (
          <div key={s.nameKey} style={{ width: `${(s.gb / STORAGE_TOTAL) * 100}%`, background: s.color }} />
        ))}
        <div className="flex-1 bg-black/[0.04] dark:bg-white/[0.06]" />
      </div>
      <Card className="mt-4">
        {STORAGE_SEGMENTS.map((s) => (
          <Row key={s.nameKey}>
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
            <span className="flex-1">{t(s.nameKey)}</span>
            <Muted>{s.gb} GB</Muted>
          </Row>
        ))}
        <Row>
          <span className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-black/20 dark:ring-white/25" />
          <span className="flex-1">{t("set.storage.available")}</span>
          <Muted>{free} GB</Muted>
        </Row>
      </Card>
      <Note>{t("set.storage.note")}</Note>
    </div>
  );
}

export function AppleCareView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.gen.applecare")}</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-11 h-11 rounded-[10px] bg-gradient-to-b from-red-400 to-red-600 grid place-items-center text-white shrink-0">
            <Heart size={22} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-medium">AppleCare+ for Mac</div>
            <div className="text-xs text-neutral-500 dark:text-white/55">{t("set.care.sub")}</div>
          </div>
          <span className="text-green-600 dark:text-green-400 text-xs font-semibold shrink-0">{t("set.active")}</span>
        </Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.care.coverage")}</Muted></span><span>{t("set.care.coverageVal")}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.care.device")}</Muted></span><span>{MAC.name} ({MAC.sub})</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.about.serial")}</Muted></span><span>{MAC.serial}</span></Row>
      </Card>
      <Note>{t("set.care.note")}</Note>
    </div>
  );
}

export function AirDropView() {
  const t = useT();
  const [receiving, setReceiving] = useState("contacts");
  return (
    <div>
      <SubTitle>{t("set.gen.airdrop")}</SubTitle>
      <Card>
        <Row>
          <div className="flex-1 min-w-0">
            <div>AirDrop</div>
            <div className="text-xs text-neutral-500 dark:text-white/50">{t("set.airdrop.sub")}</div>
          </div>
          <Segmented value={receiving} onChange={setReceiving} options={[
            { value: "off", label: t("set.off") },
            { value: "contacts", label: t("set.airdrop.contactsOnly") },
            { value: "everyone", label: t("set.airdrop.everyone") },
          ]} />
        </Row>
      </Card>
      <SectionLabel>{t("set.continuity")}</SectionLabel>
      <Card>
        <CToggle label={t("set.airdrop.handoff")} defaultOn />
        <CToggle label={t("set.airdrop.receiver")} sub={t("set.airdrop.receiverSub")} />
      </Card>
    </div>
  );
}

export function AutoFillView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.gen.autofill")}</SubTitle>
      <Card>
        <CToggle label={t("set.autofill.userPass")} defaultOn />
        <CToggle label={t("set.autofill.cards")} defaultOn />
        <CToggle label={t("set.autofill.contact")} />
      </Card>
      <Card className="mt-4">
        <ChevRow label={t("set.autofill.passwords")} right={t("set.items", { count: 12 })} />
        <ChevRow label={t("set.autofill.codes")} right={t("set.setUp")} />
      </Card>
      <Note>{t("set.autofill.note")}</Note>
    </div>
  );
}

export function DateTimeView() {
  const t = useT();
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => {
    const iv = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(iv);
  }, []);
  return (
    <div>
      <SubTitle>{t("set.gen.datetime")}</SubTitle>
      <Card>
        <Row><span className="flex-1"><Muted>{t("set.dt.date")}</Muted></span><span>{now.format("dddd, MMMM D, YYYY")}</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.dt.time")}</Muted></span><span className="tabular-nums">{now.format("h:mm:ss A")}</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.dt.zone")}</Muted></span><span>Jakarta, Indonesia (WIB)</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.dt.auto")} defaultOn />
      </Card>
    </div>
  );
}

/* Language & Region — FUNCTIONAL: the two rows are radio choices wired
   to the persisted prefs.lang pref. Picking one re-renders the whole UI
   in that language immediately (every component reads strings through
   useT) and the choice survives reloads via the prefs slice. */
export function LanguageView() {
  const t = useT();
  const lang = useLang();
  const setPref = useStore((s) => s.setPref);
  const langs = [
    { id: "en", name: "English (US)" },
    { id: "id", name: "Bahasa Indonesia" },
  ];
  return (
    <div>
      <SubTitle>{t("set.gen.language")}</SubTitle>
      <SectionLabel>{t("set.lang.preferred")}</SectionLabel>
      <Card>
        {langs.map((l) => {
          const active = lang === l.id;
          return (
            <button key={l.id} onClick={() => setPref({ lang: l.id })} aria-pressed={active}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
              <span className={`w-[18px] h-[18px] rounded-full grid place-items-center shrink-0 ${active ? "" : "ring-1 ring-black/30 dark:ring-white/35"}`}
                style={active ? { background: "var(--accent, #0A84FF)" } : undefined}>
                {active && <span className="w-2 h-2 rounded-full bg-white" />}
              </span>
              <span className="flex-1">{l.name}</span>
              {active && <Muted>{t("set.lang.primary")}</Muted>}
            </button>
          );
        })}
      </Card>
      <SectionLabel>{t("set.lang.region")}</SectionLabel>
      <Card>
        <Row><span className="flex-1"><Muted>{t("set.lang.region")}</Muted></span><span>Indonesia</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.lang.firstDay")}</Muted></span><span>{t("set.lang.monday")}</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.lang.measurement")}</Muted></span><span>{t("set.lang.metric")}</span></Row>
      </Card>
      <Note>{t("set.lang.note")}</Note>
    </div>
  );
}
