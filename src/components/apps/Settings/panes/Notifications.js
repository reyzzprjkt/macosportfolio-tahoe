"use client";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Toggle, Card, Row, PaneTitle, SectionLabel, Note, CToggle } from "../ui";

export function NotificationsPane() {
  const t = useT();
  const prefs = useStore((s) => s.prefs);
  const setPref = useStore((s) => s.setPref);
  const allow = prefs.notifAllow || {};
  /* The four apps that actually post to Notification Center — their
     switches are live (persisted prefs.notifAllow, read by Desktop's
     NotificationCenter): off means the app's group never appears there.
     Icons are the apps' real MacTahoe icons (same files AppIcon uses).
     App titles stay (app names); the sub-lines are chrome. */
  const apps = [
    { id: "calendar", title: "Calendar", icon: "/icons/calendar.svg", sub: t("set.notif.calSub") },
    { id: "mail", title: "Mail", icon: "/icons/mail.svg", sub: t("set.notif.bannersSounds") },
    { id: "messages", title: "Messages", icon: "/icons/messages.svg", sub: t("set.notif.bannersSounds") },
    { id: "photos", title: "Photos", icon: "/icons/photos.svg", sub: t("set.notif.banners") },
  ];
  const toggleApp = (id) => setPref({ notifAllow: { ...allow, [id]: allow[id] === false } });
  return (
    <div>
      <PaneTitle>{t("set.sb.notifications")}</PaneTitle>
      <Card>
        <CToggle label={t("set.notif.sleeping")} defaultOn />
        <CToggle label={t("set.notif.mirroring")} />
      </Card>
      <SectionLabel>{t("set.notif.appNotifs")}</SectionLabel>
      <Card>
        {apps.map((a) => (
          <Row key={a.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.icon} alt="" draggable={false} className="w-7 h-7 shrink-0" />
            <div className="flex-1 min-w-0">
              <div>{a.title}</div>
              <div className="text-xs text-neutral-500 dark:text-white/50">{a.sub}</div>
            </div>
            <Toggle on={allow[a.id] !== false} onClick={() => toggleApp(a.id)} />
          </Row>
        ))}
        <CToggle label={t("set.notif.reminders")} sub={t("set.notif.badgesOnly")} />
      </Card>
      <Note>{t("set.notif.note")}</Note>
    </div>
  );
}
