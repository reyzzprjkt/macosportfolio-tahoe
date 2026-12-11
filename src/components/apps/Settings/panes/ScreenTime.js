"use client";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, Muted, CToggle, ChevRow } from "../ui";

export function ScreenTimePane() {
  const t = useT();
  return (
    <div>
      <PaneTitle>{t("set.sb.screentime")}</PaneTitle>
      <Card>
        <CToggle label={t("set.sb.screentime")} sub={t("set.st.sub")} defaultOn />
        <Row><span className="flex-1"><Muted>{t("set.st.usage")}</Muted></span><span>3h 42m</span></Row>
      </Card>
      <Card className="mt-4">
        <ChevRow label={t("set.st.appLimits")} right={t("set.st.limitsVal")} />
        <ChevRow label={t("set.st.downtime")} right={t("set.off")} />
        <ChevRow label={t("set.st.commLimits")} />
      </Card>
    </div>
  );
}
