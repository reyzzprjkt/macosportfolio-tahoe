"use client";
/* Apple Account pane and its sub-views. */
import { ChevronRight, KeyRound, IdCard, CreditCard, Cloud, Users, Laptop } from "lucide-react";
import { ME, MAC, ACCOUNT_EMAIL } from "@/constants/data";
import { useT } from "@/lib/i18n";
import AppleLogo from "@/components/AppleLogo";
import Avatar from "@/components/Avatar";
import { Card, Row, SubTitle, SectionLabel, Note, Muted, CToggle, MacBookArt } from "../ui";

/* ================= Apple Account ================= */

/* Small neutral icon tile used by the account cards (light-gray in light
   mode, like the real Apple Account pane). */
export const GrayTile = ({ Icon }) => (
  <span className="w-[22px] h-[22px] rounded-[6px] bg-neutral-200 dark:bg-white/10 grid place-items-center text-neutral-500 dark:text-white/70">
    <Icon size={13} />
  </span>
);

export function AccountRow({ tile, label, onClick }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 min-h-[40px] text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
      <span className="w-[22px] flex justify-center shrink-0">{tile}</span>
      <span className="flex-1">{label}</span>
      <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
    </button>
  );
}

export function AppleAccountPane({ go }) {
  const t = useT();
  const to = (view) => () => go({ pane: "account", view });
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-3 pb-5">
        <Avatar size={110} />
        <h2 className="text-[20px] font-bold mt-3 leading-tight">{ME.name}</h2>
        <p className="text-[13px] text-neutral-500 dark:text-white/55 mt-0.5">{ACCOUNT_EMAIL}</p>
      </div>
      <Card>
        <AccountRow tile={<GrayTile Icon={IdCard} />} label={t("set.acct.personal")} onClick={to("personal")} />
        <AccountRow tile={<GrayTile Icon={KeyRound} />} label={t("set.acct.security")} onClick={to("security")} />
        <AccountRow tile={<GrayTile Icon={CreditCard} />} label={t("set.acct.payment")} onClick={to("payment")} />
      </Card>
      <Card className="mt-4">
        <AccountRow tile={<Cloud size={22} className="text-sky-500" fill="rgba(125,211,252,0.45)" />} label="iCloud" onClick={to("icloud")} />
        <AccountRow tile={<Users size={20} className="text-[#6e6ee8]" />} label={t("set.acct.family")} onClick={to("family")} />
        <AccountRow tile={<span className="w-[22px] h-[22px] rounded-[6px] bg-gradient-to-b from-[#1ac8fb] to-[#1d62f0] grid place-items-center text-white text-[13px] font-bold">A</span>} label={t("set.acct.media")} onClick={to("media")} />
        <AccountRow tile={<span className="w-[22px] h-[22px] rounded-[6px] bg-black grid place-items-center text-white ring-1 ring-black/10 dark:ring-white/20"><AppleLogo size={13} /></span>} label={t("set.acct.signinapple")} onClick={to("signinapple")} />
      </Card>
      <SectionLabel>{t("set.acct.devices")}</SectionLabel>
      <Card>
        <button onClick={to("device")} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors">
          <span className="w-9 h-9 rounded-lg bg-neutral-200 dark:bg-white/10 grid place-items-center text-neutral-500 dark:text-white/70 shrink-0"><Laptop size={19} /></span>
          <span className="flex-1 min-w-0">
            <span className="block font-medium leading-tight">Rizqi&rsquo;s MacBook Pro</span>
            <span className="block text-xs text-neutral-500 dark:text-white/50 leading-tight">{t("set.acct.thisMac")}</span>
          </span>
          <ChevronRight size={14} className="text-neutral-400 dark:text-white/35" />
        </button>
      </Card>
    </div>
  );
}

export function AccountSub({ view }) {
  switch (view) {
    case "personal": return <AccountPersonalView />;
    case "security": return <AccountSecurityView />;
    case "payment": return <AccountPaymentView />;
    case "icloud": return <AccountICloudView />;
    case "family": return <AccountFamilyView />;
    case "media": return <AccountMediaView />;
    case "signinapple": return <AccountSignInAppleView />;
    case "device": return <AccountDeviceView />;
    default: return null;
  }
}

export function AccountPersonalView() {
  const t = useT();
  const rows = [
    [t("set.acct.name"), ME.name],
    [t("set.acct.email"), ACCOUNT_EMAIL],
    [t("set.acct.dob"), t("set.acct.notSet")],
    [t("set.acct.country"), "Indonesia"],
  ];
  return (
    <div>
      <SubTitle>{t("set.acct.personal")}</SubTitle>
      <Card>
        {rows.map(([k, v]) => (
          <Row key={k}><span className="w-32 shrink-0"><Muted>{k}</Muted></span><span>{v}</span></Row>
        ))}
      </Card>
      <Note>{t("set.acct.personalNote")}</Note>
    </div>
  );
}

export function AccountSecurityView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.security")}</SubTitle>
      <Card>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.acct.email")}</Muted></span><span>{ACCOUNT_EMAIL}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.acct.password")}</Muted></span><span>••••••••</span></Row>
      </Card>
      <Card className="mt-4">
        <CToggle label={t("set.acct.tfa")} sub={t("set.acct.tfaSub")} defaultOn />
      </Card>
      <Note>{t("set.acct.securityNote")}</Note>
    </div>
  );
}

export function AccountPaymentView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.payment")}</SubTitle>
      <Card>
        <Row><span className="flex-1">{t("set.acct.payMethod")}</span><Muted>{t("set.none")}</Muted></Row>
        <Row><span className="flex-1">{t("set.acct.shipAddress")}</span><Muted>Indonesia</Muted></Row>
      </Card>
      <Note>{t("set.acct.paymentNote")}</Note>
    </div>
  );
}

export function AccountICloudView() {
  const t = useT();
  return (
    <div>
      <SubTitle>iCloud</SubTitle>
      <Card>
        <Row>
          <Cloud size={18} className="text-sky-500 shrink-0" fill="rgba(125,211,252,0.45)" />
          <span className="flex-1 font-medium">{t("set.acct.icloudStorage")}</span>
          <Muted>{t("set.storage.usedOf", { used: "32.4", total: 50 })}</Muted>
        </Row>
        <Row>
          <div className="flex h-2.5 w-full rounded-full overflow-hidden gap-[2px]">
            <span className="bg-sky-400" style={{ width: "38%" }} />
            <span className="bg-amber-400" style={{ width: "18%" }} />
            <span className="bg-emerald-400" style={{ width: "9%" }} />
            <span className="bg-neutral-200 dark:bg-white/10 flex-1" />
          </div>
        </Row>
      </Card>
      <SectionLabel>{t("set.acct.appsUsing")}</SectionLabel>
      <Card>
        <CToggle label="iCloud Drive" defaultOn />
        <CToggle label="Photos" defaultOn />
        <CToggle label="Mail" defaultOn />
        <CToggle label="Messages" />
      </Card>
    </div>
  );
}

export function AccountFamilyView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.family")}</SubTitle>
      <Card>
        <Row>
          <Avatar size={30} />
          <span className="flex-1">{ME.name}</span>
          <Muted>{t("set.acct.organizer")}</Muted>
        </Row>
      </Card>
      <Note>{t("set.acct.familyNote")}</Note>
    </div>
  );
}

export function AccountMediaView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.media")}</SubTitle>
      <Card>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.account")}</Muted></span><span>{ACCOUNT_EMAIL}</span></Row>
        <Row><span className="w-32 shrink-0"><Muted>{t("set.acct.country")}</Muted></span><span>Indonesia</span></Row>
        <Row><span className="flex-1">{t("set.acct.freeDownloads")}</span><Muted>{t("set.acct.requirePassword")}</Muted></Row>
      </Card>
      <Note>{t("set.acct.mediaNote")}</Note>
    </div>
  );
}

export function AccountSignInAppleView() {
  const t = useT();
  return (
    <div>
      <SubTitle>{t("set.acct.signinapple")}</SubTitle>
      <Card>
        <Row className="py-4">
          <span className="w-[22px] h-[22px] rounded-[6px] bg-black grid place-items-center text-white ring-1 ring-black/10 dark:ring-white/20 shrink-0"><AppleLogo size={13} /></span>
          <span className="flex-1">{t("set.acct.signinNote")}</span>
        </Row>
      </Card>
    </div>
  );
}

export function AccountDeviceView() {
  const t = useT();
  const rows = [
    [t("set.acct.model"), `${MAC.name} (${MAC.sub})`],
    [t("set.about.chip"), MAC.chip],
    [t("set.about.memory"), MAC.memory],
    [t("set.about.serial"), MAC.serial],
    ["macOS", `${MAC.osName} ${MAC.osVersion}`],
  ];
  return (
    <div>
      <div className="flex flex-col items-center text-center pt-1 pb-4">
        <MacBookArt width={130} />
        <h2 className="text-lg font-bold mt-3">Rizqi&rsquo;s MacBook Pro</h2>
        <p className="text-xs text-neutral-500 dark:text-white/50 mt-0.5">{t("set.acct.thisMac")}</p>
      </div>
      <Card>
        {rows.map(([k, v]) => (
          <Row key={k}><span className="w-32 shrink-0"><Muted>{k}</Muted></span><span>{v}</span></Row>
        ))}
      </Card>
    </div>
  );
}
