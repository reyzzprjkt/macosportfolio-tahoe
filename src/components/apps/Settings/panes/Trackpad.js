"use client";
import { useState } from "react";
import { MousePointer } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, CToggle } from "../ui";

export function TrackpadPane() {
  const t = useT();
  const [speed, setSpeed] = useState(55);
  return (
    <div>
      <PaneTitle>{t("set.sb.trackpad")}</PaneTitle>
      <Card>
        <CToggle label={t("set.tp.tap")} sub={t("set.tp.tapSub")} defaultOn />
        <CToggle label={t("set.tp.lookup")} sub={t("set.tp.lookupSub")} defaultOn />
        <Row>
          <span className="w-36 shrink-0">{t("set.tp.speed")}</span>
          <MousePointer size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.tp.speed")} />
        </Row>
        <CToggle label={t("set.tp.force")} defaultOn />
      </Card>
    </div>
  );
}
