"use client";
import { useState } from "react";
import { AVATAR_URL } from "@/constants/data";

/* Rizqi's profile photo (his GitHub avatar, loaded live from AVATAR_URL so
   it stays in sync with GitHub). The gradient initial sits underneath as a
   fallback: the <img> covers it once loaded, and hides itself on error. */
export default function Avatar({ size = 44, className = "" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={`relative rounded-full overflow-hidden shrink-0 grid place-items-center bg-gradient-to-br from-sky-400 to-purple-500 text-white font-semibold select-none ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.42)) }}
      aria-hidden
    >
      R
      {!failed && (
        <img
          src={AVATAR_URL}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
    </span>
  );
}
