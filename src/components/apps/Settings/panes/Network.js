"use client";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Card, Row, PaneTitle, Muted, CToggle, ChevRow } from "../ui";

export function NetworkPane() {
  const t = useT();
  const wifi = useStore((s) => s.wifi);
  const wifiNetwork = useStore((s) => s.wifiNetwork);
  return (
    <div>
      <PaneTitle>{t("set.sb.network")}</PaneTitle>
      <Card>
        <Row>
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${wifi ? "bg-green-500" : "bg-neutral-400"}`} />
          <span className="flex-1">Wi-Fi</span>
          <Muted>{wifi ? wifiNetwork : t("set.bt.notConnected")}</Muted>
        </Row>
        <Row>
          <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-neutral-400" />
          <span className="flex-1">{t("set.net.ethernet")}</span>
          <Muted>{t("set.bt.notConnected")}</Muted>
        </Row>
        <ChevRow label={t("set.net.firewall")} right={t("set.off")} />
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.net.limitIp")} sub={t("set.net.limitIpSub")} defaultOn />
      </Card>
    </div>
  );
}
