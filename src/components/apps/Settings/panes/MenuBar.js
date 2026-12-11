"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, Note, CToggle, Segmented } from "../ui";

export function MenuBarPane() {
  const t = useT();
  const [autoHide, setAutoHide] = useState("never");
  return (
    <div>
      <PaneTitle>{t("set.sb.menubar")}</PaneTitle>
      <Card>
        <Row>
          <span className="flex-1">{t("set.mb.autoHide")}</span>
          <Segmented value={autoHide} onChange={setAutoHide} options={[
            { value: "never", label: t("set.mb.never") },
            { value: "fullscreen", label: t("set.mb.fullscreen") },
            { value: "always", label: t("set.mb.always") },
          ]} />
        </Row>
        <CToggle label={t("set.mb.showCc")} defaultOn />
      </Card>
      <Note>{t("set.mb.note")}</Note>
    </div>
  );
}
