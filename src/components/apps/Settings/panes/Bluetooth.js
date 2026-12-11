"use client";
import { useState } from "react";
import { Bluetooth } from "lucide-react";
import { MAC } from "@/constants/data";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Toggle, Card, Row, PaneTitle, SectionLabel, Note, Muted } from "../ui";

export function BluetoothPane() {
  const t = useT();
  const bluetooth = useStore((s) => s.bluetooth);
  const set = useStore((s) => s.set);
  const [devices, setDevices] = useState([
    { name: "Magic Keyboard", connected: true },
    { name: "AirPods Pro", connected: true },
    { name: "Magic Mouse", connected: false },
  ]);
  const flip = (name) => setDevices((d) => d.map((x) => (x.name === name ? { ...x, connected: !x.connected } : x)));
  return (
    <div>
      <PaneTitle>{t("set.sb.bluetooth")}</PaneTitle>
      <Card>
        <Row><span className="flex-1">Bluetooth</span><Toggle on={bluetooth} onClick={() => set({ bluetooth: !bluetooth })} /></Row>
        {bluetooth && <Row><span className="flex-1"><Muted>{t("set.bt.discoverable")}</Muted></span><span>“{MAC.name}”</span></Row>}
      </Card>
      <SectionLabel>{t("set.bt.myDevices")}</SectionLabel>
      <Card>
        {devices.map((d) => (
          <button key={d.name} disabled={!bluetooth} onClick={() => flip(d.name)}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[38px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors disabled:opacity-50 disabled:hover:bg-transparent">
            <Bluetooth size={14} className="opacity-60 shrink-0" />
            <span className="flex-1">{d.name}</span>
            <Muted>{bluetooth ? (d.connected ? t("set.wifi.connected") : t("set.bt.notConnected")) : "—"}</Muted>
          </button>
        ))}
      </Card>
      <Note>{t("set.bt.note")}</Note>
    </div>
  );
}
