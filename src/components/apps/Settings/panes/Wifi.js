"use client";
import { Wifi, Lock, Check } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Toggle, Card, Row, PaneTitle, SectionLabel, Note, Muted, CToggle } from "../ui";

export const NETWORKS = [
  { name: "Home Network", locked: true },
  { name: "Coffee Shop 5G", locked: true },
  { name: "iPhone (Rizqi)", locked: true },
  { name: "Airport Free WiFi", locked: false },
];

export function WifiPane() {
  const t = useT();
  const wifi = useStore((s) => s.wifi);
  const wifiNetwork = useStore((s) => s.wifiNetwork);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.wifi")}</PaneTitle>
      <Card>
        <Row><span className="flex-1">Wi-Fi</span><Toggle on={wifi} onClick={() => set({ wifi: !wifi })} /></Row>
        {wifi && (
          <Row>
            <span className="flex-1"><Muted>{t("set.wifi.status")}</Muted></span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500" />{t("set.wifi.connected")}</span>
          </Row>
        )}
      </Card>
      {wifi ? (
        <>
          <SectionLabel>{t("set.wifi.known")}</SectionLabel>
          <Card>
            {NETWORKS.map((n) => {
              const conn = wifiNetwork === n.name;
              return (
                <button key={n.name} onClick={() => set({ wifiNetwork: n.name })}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
                  <span className="w-4 shrink-0">{conn && <Check size={14} style={{ color: "var(--accent, #0A84FF)" }} />}</span>
                  <Wifi size={14} className="opacity-60 shrink-0" />
                  <span className="flex-1">{n.name}</span>
                  {conn && <span className="text-xs font-medium" style={{ color: "var(--accent, #0A84FF)" }}>{t("set.wifi.connected")}</span>}
                  {n.locked && <Lock size={12} className="opacity-40 shrink-0" />}
                </button>
              );
            })}
          </Card>
        </>
      ) : <Note>{t("set.wifi.offNote")}</Note>}
      <Card className="mt-4">
        <CToggle label={t("set.wifi.askJoin")} sub={t("set.wifi.askJoinSub")} defaultOn />
      </Card>
      <Note>{t("set.wifi.note")}</Note>
    </div>
  );
}
