"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, SectionLabel, Note, CToggle, Segmented, ChevRow } from "../ui";

export function PrivacyPane() {
  const t = useT();
  const [source, setSource] = useState("identified");
  return (
    <div>
      <PaneTitle>{t("set.sb.privacy")}</PaneTitle>
      <SectionLabel>{t("set.priv.privacy")}</SectionLabel>
      <Card>
        <ChevRow label={t("set.priv.location")} right={t("set.priv.appsCount", { count: 3 })} />
        <ChevRow label={t("set.priv.contacts")} right={t("set.priv.appsCount", { count: 2 })} />
        <ChevRow label={t("set.priv.calendars")} right={t("set.priv.appCount")} />
        <ChevRow label={t("set.priv.fullDisk")} right={t("set.priv.appCount")} />
      </Card>
      <SectionLabel>{t("set.priv.security")}</SectionLabel>
      <Card>
        <Row>
          <span className="flex-1">{t("set.priv.allowFrom")}</span>
          <Segmented value={source} onChange={setSource} options={[
            { value: "appstore", label: t("set.priv.appStore") },
            { value: "identified", label: t("set.priv.knownDevs") },
          ]} />
        </Row>
        <CToggle label={t("set.priv.accessories")} sub={t("set.priv.accessoriesSub")} defaultOn />
      </Card>
      <Note>{t("set.priv.note")}</Note>
    </div>
  );
}
