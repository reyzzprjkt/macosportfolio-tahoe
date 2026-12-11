"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, CToggle } from "../ui";

export function KeyboardPane() {
  const t = useT();
  const [repeat, setRepeat] = useState(70);
  const [delay, setDelay] = useState(50);
  return (
    <div>
      <PaneTitle>{t("set.sb.keyboard")}</PaneTitle>
      <Card>
        <Row>
          <span className="w-36 shrink-0">{t("set.kb.repeatRate")}</span>
          <input type="range" min={0} max={100} value={repeat} onChange={(e) => setRepeat(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.kb.repeatRate")} />
        </Row>
        <Row>
          <span className="w-36 shrink-0">{t("set.kb.delay")}</span>
          <input type="range" min={0} max={100} value={delay} onChange={(e) => setDelay(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.kb.delay")} />
        </Row>
        <CToggle label={t("set.kb.brightness")} defaultOn />
        <CToggle label={t("set.kb.fnKeys")} />
      </Card>
    </div>
  );
}
