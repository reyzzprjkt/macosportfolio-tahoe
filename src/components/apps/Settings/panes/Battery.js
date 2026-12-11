"use client";
import { useEffect, useState } from "react";
import { BatteryFull, BatteryCharging } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, SectionLabel, Note, Muted } from "../ui";

export function useBattery() {
  const [b, setB] = useState(null);
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.getBattery) return;
    let bat = null;
    const upd = () => { if (bat) setB({ level: Math.round(bat.level * 100), charging: bat.charging }); };
    navigator.getBattery().then((x) => {
      bat = x; upd();
      x.addEventListener("levelchange", upd);
      x.addEventListener("chargingchange", upd);
    }).catch(() => {});
    return () => { if (bat) { bat.removeEventListener("levelchange", upd); bat.removeEventListener("chargingchange", upd); } };
  }, []);
  return b;
}

export function BatteryPane() {
  const t = useT();
  const b = useBattery();
  const level = b ? b.level : 100;
  const charging = b ? b.charging : false;
  return (
    <div>
      <PaneTitle>{t("set.sb.battery")}</PaneTitle>
      <Card>
        <Row className="py-3.5">
          {charging ? <BatteryCharging size={22} className="text-green-500 shrink-0" /> : <BatteryFull size={22} className="opacity-70 shrink-0" />}
          <span className="text-2xl font-semibold tabular-nums">{level}%</span>
          <span className="flex-1" />
          <Muted>{charging ? t("set.batt.charging") : t("set.batt.onBattery")}</Muted>
        </Row>
        <Row>
          <div className="flex-1 h-2.5 rounded-full bg-black/[0.08] dark:bg-white/10 overflow-hidden">
            <div className={`h-full rounded-full ${level <= 20 ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${level}%` }} />
          </div>
        </Row>
        <Row><span className="flex-1"><Muted>{t("set.batt.powerSource")}</Muted></span><span>{charging ? t("set.batt.powerAdapter") : t("set.batt.battery")}</span></Row>
      </Card>
      <SectionLabel>{t("set.batt.health")}</SectionLabel>
      <Card>
        <Row><span className="flex-1">{t("set.batt.maxCapacity")}</span><span>100%</span></Row>
        <Row><span className="flex-1">{t("set.batt.condition")}</span><span className="text-green-600 dark:text-green-400">{t("set.batt.normal")}</span></Row>
        <Row><span className="flex-1">{t("set.batt.cycle")}</span><Muted>{t("set.batt.cycleVal")}</Muted></Row>
      </Card>
      <Note>{t("set.batt.note")}</Note>
    </div>
  );
}
