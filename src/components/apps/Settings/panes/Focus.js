"use client";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Toggle, Card, Row, PaneTitle, Note, CToggle } from "../ui";

export function FocusPane() {
  const t = useT();
  const focus = useStore((s) => s.focus);
  const set = useStore((s) => s.set);
  return (
    <div>
      <PaneTitle>{t("set.sb.focus")}</PaneTitle>
      <Card>
        <Row>
          <div className="flex-1 min-w-0">
            <div>{t("set.focus.dnd")}</div>
            <div className="text-xs text-neutral-500 dark:text-white/50">{t("set.focus.dndSub")}</div>
          </div>
          <Toggle on={focus} onClick={() => set({ focus: !focus })} />
        </Row>
        <CToggle label={t("set.focus.share")} sub={t("set.focus.shareSub")} defaultOn />
      </Card>
      <Note>{t("set.focus.note")}</Note>
    </div>
  );
}
