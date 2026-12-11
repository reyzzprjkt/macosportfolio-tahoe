"use client";
import { Sun } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, Note, Muted, CToggle } from "../ui";

export function DisplaysPane() {
  const t = useT();
  const brightness = useStore((s) => s.brightness);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.displays")}</PaneTitle>
      <Card>
        <Row>
          <Sun size={15} className="opacity-50 shrink-0" />
          <span className="w-20 shrink-0">{t("set.disp.brightness")}</span>
          <input type="range" min={25} max={100} value={brightness} onChange={(e) => set({ brightness: Number(e.target.value) })}
            className="flex-1 accent-neutral-500" aria-label={t("set.disp.brightness")} />
        </Row>
        <CToggle label={t("set.disp.trueTone")} sub={t("set.disp.trueToneSub")} defaultOn />
        <Row><span className="flex-1"><Muted>{t("set.disp.resolution")}</Muted></span><span>2560 × 1664 (Default)</span></Row>
        <Row><span className="flex-1"><Muted>{t("set.disp.refresh")}</Muted></span><span>ProMotion</span></Row>
      </Card>
      <Note>{t("set.disp.note")}</Note>
    </div>
  );
}
