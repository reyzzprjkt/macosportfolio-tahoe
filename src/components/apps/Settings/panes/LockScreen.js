"use client";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Toggle, Card, Row, PaneTitle, Note, Segmented } from "../ui";

export function LockScreenPane() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  return (
    <div>
      <PaneTitle>{t("set.sb.lockscreen")}</PaneTitle>
      <Card>
        <Row>
          <span className="flex-1">{t("set.lock.require")}</span>
          <Segmented value={prefs.lockRequireAfterSleep} onChange={(v) => setPref({ lockRequireAfterSleep: v })} options={[
            { value: "immediately", label: t("set.lock.immediately") },
            { value: "5min", label: t("set.lock.after5") },
            { value: "1hr", label: t("set.lock.after1hr") },
            { value: "never", label: t("set.lock.never") },
          ]} />
        </Row>
        <Row>
          <span className="flex-1">{t("set.lock.hints")}</span>
          <Toggle on={prefs.lockShowHints} onClick={() => setPref({ lockShowHints: !prefs.lockShowHints })} />
        </Row>
        <Row>
          <span className="flex-1">{t("set.lock.userPhoto")}</span>
          <Toggle on={prefs.lockShowUser} onClick={() => setPref({ lockShowUser: !prefs.lockShowUser })} />
        </Row>
      </Card>
      <Note>{t("set.lock.note")}</Note>
    </div>
  );
}
