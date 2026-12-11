"use client";
import { useT } from "@/lib/i18n";
import { Card, PaneTitle, Note, CCheck } from "../ui";

export function SpotlightPane() {
  const t = useT();
  return (
    <div>
      <PaneTitle>{t("set.sb.spotlight")}</PaneTitle>
      <p className="text-xs text-neutral-500 dark:text-white/55 mb-3 -mt-2">{t("set.spot.intro")}</p>
      <Card>
        <CCheck label={t("common.applications")} />
        <CCheck label={t("set.spot.calculator")} />
        <CCheck label={t("set.spot.contacts")} />
        <CCheck label={t("set.spot.documents")} />
        <CCheck label={t("set.spot.folders")} />
        <CCheck label={t("set.spot.music")} />
        <CCheck label={t("set.spot.systemSettings")} />
      </Card>
      <Note>{t("set.spot.note")}</Note>
    </div>
  );
}
