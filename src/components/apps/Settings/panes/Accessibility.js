"use client";
import { useT } from "@/lib/i18n";
import { Card, PaneTitle, SectionLabel, Note, CToggle } from "../ui";

export function AccessibilityPane() {
  const t = useT();
  return (
    <div>
      <PaneTitle>{t("set.sb.accessibility")}</PaneTitle>
      <SectionLabel>{t("set.acc.vision")}</SectionLabel>
      <Card>
        <CToggle label={t("set.acc.voiceover")} sub={t("set.acc.voiceoverSub")} />
        <CToggle label={t("set.acc.zoom")} sub={t("set.acc.zoomSub")} />
      </Card>
      <SectionLabel>{t("set.acc.display")}</SectionLabel>
      <Card>
        <CToggle label={t("set.acc.reduceMotion")} sub={t("set.acc.reduceMotionSub")} />
        <CToggle label={t("set.acc.contrast")} sub={t("set.acc.contrastSub")} />
        <CToggle label={t("set.acc.diffColour")} />
      </Card>
      <Note>{t("set.decorativeNote")}</Note>
    </div>
  );
}
