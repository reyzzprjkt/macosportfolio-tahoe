"use client";
import { useEffect, useState } from "react";

/* Phone detection for the iOS 26 mobile mode (stage 1).
   A viewport counts as a phone when it is narrow AND portrait (any phone
   held upright, incl. large Pro Max models at 430 CSS px and small tablets
   in split view stay out), or a short landscape viewport (a phone rotated
   sideways: height is the giveaway — laptops/desktops are never ≤480px
   tall at these widths in practice). Everything else gets the macOS
   desktop, byte-for-byte the experience it has always been.
   Returns null until mounted (prerender/first paint), then a boolean, and
   keeps tracking resize / orientation changes via the media query. */
export const PHONE_QUERY =
  "(max-width: 820px) and (orientation: portrait), (max-height: 480px) and (max-width: 950px) and (orientation: landscape)";

export function usePhone() {
  const [phone, setPhone] = useState(null);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const fn = () => setPhone(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return phone;
}
