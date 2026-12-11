"use client";
import Desktop from "./shell/Desktop";
import IOSShell from "./ios/IOSShell";
import AppleLogo from "./AppleLogo";
import { usePhone } from "@/lib/usePhone";

/* Top-level shell chooser (iOS 26 mobile mode, stage 1).
   On a phone viewport the site becomes an iPhone (IOSShell); everywhere
   else it renders the macOS Desktop exactly as before. Until the viewport
   is known (prerender / first paint) we show the same black boot screen
   both shells start from, so there is never a flash of the wrong shell. */
export default function RootShell() {
  const phone = usePhone();
  if (phone === null) {
    return (
      <div className="flex h-screen items-center justify-center bg-black text-white">
        <AppleLogo size={88} className="text-white" />
      </div>
    );
  }
  return phone ? <IOSShell /> : <Desktop />;
}
