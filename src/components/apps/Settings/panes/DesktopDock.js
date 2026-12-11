"use client";
import { useState } from "react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Toggle, Card, Row, PaneTitle, SectionLabel, Note, Muted, CToggle, Segmented } from "../ui";

export function DesktopDockPane() {
  const t = useT();
  const [mag, setMag] = useState("on");
  const stageManager = useStore((s) => s.prefs.stageManager);
  const setStageManager = useStore((s) => s.setStageManager);
  return (
    <div>
      <PaneTitle>{t("set.sb.desktopdock")}</PaneTitle>
      {/* Stage Manager (live, persisted — same switch as the Control
          Center tile, like a real Mac). */}
      <SectionLabel>{t("set.dd.stageManager")}</SectionLabel>
      <Card>
        <Row>
          <div className="flex-1 min-w-0">
            <div>{t("set.dd.stageManager")}</div>
            <div className="text-xs text-neutral-500 dark:text-white/50">{t("set.dd.stageManagerSub")}</div>
          </div>
          <Toggle on={stageManager} onClick={() => setStageManager(!stageManager)} />
        </Row>
      </Card>
      <SectionLabel>{t("set.dd.dockSection")}</SectionLabel>
      <Card>
        <CToggle label={t("set.dd.recent")} defaultOn />
        <CToggle label={t("set.dd.animate")} defaultOn />
        <Row>
          <span className="flex-1">{t("set.dd.magnification")}</span>
          <Segmented value={mag} onChange={setMag} options={[{ value: "off", label: t("set.off") }, { value: "on", label: t("set.on") }]} />
        </Row>
        <Row><span className="flex-1">{t("set.dd.minimise")}</span><Muted>{t("set.dd.genie")}</Muted></Row>
        <Row><span className="flex-1">{t("set.dd.position")}</span><Muted>{t("set.dd.bottom")}</Muted></Row>
      </Card>
      <Note>{t("set.dd.note")}</Note>
    </div>
  );
}
