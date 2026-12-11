"use client";
import { useState } from "react";
import { Bell, Volume2 } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, Muted, CToggle } from "../ui";

export function SoundPane() {
  const t = useT();
  const [out, setOut] = useState(60);
  const [alert, setAlert] = useState(40);
  return (
    <div>
      <PaneTitle>{t("set.sb.sound")}</PaneTitle>
      <Card>
        <Row>
          <span className="w-32 shrink-0">{t("set.sound.outputVol")}</span>
          <Volume2 size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={out} onChange={(e) => setOut(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.sound.outputVol")} />
        </Row>
        <Row>
          <span className="w-32 shrink-0">{t("set.sound.alertVol")}</span>
          <Bell size={15} className="opacity-50 shrink-0" />
          <input type="range" min={0} max={100} value={alert} onChange={(e) => setAlert(Number(e.target.value))} className="flex-1 accent-neutral-500" aria-label={t("set.sound.alertVol")} />
        </Row>
        <Row><span className="flex-1"><Muted>{t("set.sound.outputDevice")}</Muted></span><span>{t("set.sound.speakers")}</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.sound.uiSounds")} defaultOn />
        <CToggle label={t("set.sound.volFeedback")} />
      </Card>
    </div>
  );
}
