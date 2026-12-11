"use client";
import clsx from "clsx";

/* Designed album artwork for the demo tracks — pure inline SVG (no image
   files) so it stays crisp at 40×40 in Control Center and full-size in
   the Music app. Keyed by track index in TRACKS (src/constants/data.js):
     0 "Midnight Drive"  — night-city drive scene
     1 "Vibe Coding"     — code editor at night
     2 "Sunset Compile"  — retro sunset over build bars
     3 "Deploy on Friday"— rocket launch, shipped it
   viewBox is 100×100 and slices to fill whatever box it is given. */

function MidnightDrive() {
  return (
    <>
      <defs>
        <linearGradient id="ta0-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#171238" />
          <stop offset="0.55" stopColor="#3b1470" />
          <stop offset="1" stopColor="#8e2a63" />
        </linearGradient>
        <linearGradient id="ta0-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#241b4d" />
          <stop offset="1" stopColor="#0b0724" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ta0-sky)" />
      {/* stars */}
      <g fill="#fff">
        <circle cx="12" cy="14" r="1.3" opacity="0.9" /><circle cx="28" cy="8" r="0.9" opacity="0.6" />
        <circle cx="44" cy="18" r="1.1" opacity="0.8" /><circle cx="58" cy="7" r="0.8" opacity="0.5" />
        <circle cx="88" cy="12" r="1" opacity="0.7" /><circle cx="20" cy="30" r="0.8" opacity="0.5" />
        <circle cx="38" cy="34" r="0.7" opacity="0.45" /><circle cx="93" cy="30" r="0.8" opacity="0.5" />
      </g>
      {/* moon */}
      <circle cx="74" cy="24" r="10" fill="#fde9c8" />
      <circle cx="74" cy="24" r="13" fill="none" stroke="#fde9c8" strokeOpacity="0.25" strokeWidth="3" />
      {/* skyline silhouette */}
      <path fill="#120b31" d="M0 100 V62 h9 V50 h7 v12 h6 V44 h8 v18 h7 V54 h8 v8 h6 V47 h9 v15 h7 V57 h8 v5 h6 V42 h8 v20 h11 V100 Z" />
      {/* lit windows */}
      <g fill="#ffd166">
        <rect x="12" y="54" width="2.4" height="3" opacity="0.9" /><rect x="33" y="49" width="2.4" height="3" opacity="0.8" />
        <rect x="52" y="52" width="2.4" height="3" opacity="0.9" /><rect x="64" y="47" width="2.4" height="3" opacity="0.7" />
        <rect x="82" y="57" width="2.4" height="3" opacity="0.85" /><rect x="24" y="66" width="2.4" height="3" opacity="0.6" />
      </g>
      {/* road with centre dashes */}
      <path fill="url(#ta0-road)" d="M0 100 L38 74 h24 L100 100 Z" opacity="0.92" />
      <g stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" opacity="0.95">
        <line x1="49" y1="79" x2="50" y2="83" /><line x1="48" y1="88" x2="49.4" y2="94" />
      </g>
      {/* headlight glows */}
      <circle cx="30" cy="86" r="3.4" fill="#fef3c7" opacity="0.9" />
      <circle cx="70" cy="86" r="3.4" fill="#fef3c7" opacity="0.9" />
    </>
  );
}

function VibeCoding() {
  return (
    <>
      <defs>
        <linearGradient id="ta1-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1226" />
          <stop offset="0.6" stopColor="#1e1b4b" />
          <stop offset="1" stopColor="#0e3a5d" />
        </linearGradient>
        <linearGradient id="ta1-prompt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ta1-bg)" />
      {/* editor chrome dots */}
      <circle cx="12" cy="11" r="3" fill="#f87171" /><circle cx="22" cy="11" r="3" fill="#fbbf24" /><circle cx="32" cy="11" r="3" fill="#34d399" />
      {/* code lines */}
      <g rx="2">
        <rect x="10" y="26" width="34" height="5" rx="2.5" fill="#f472b6" opacity="0.9" />
        <rect x="48" y="26" width="18" height="5" rx="2.5" fill="#64748b" opacity="0.8" />
        <rect x="18" y="37" width="26" height="5" rx="2.5" fill="#22d3ee" opacity="0.9" />
        <rect x="48" y="37" width="30" height="5" rx="2.5" fill="#a3e635" opacity="0.75" />
        <rect x="18" y="48" width="14" height="5" rx="2.5" fill="#64748b" opacity="0.8" />
        <rect x="10" y="59" width="22" height="5" rx="2.5" fill="#fbbf24" opacity="0.9" />
        <rect x="36" y="59" width="26" height="5" rx="2.5" fill="#818cf8" opacity="0.85" />
      </g>
      {/* prompt mark */}
      <text x="66" y="90" fontFamily="ui-monospace, Menlo, monospace" fontSize="30" fontWeight="700" fill="url(#ta1-prompt)">&gt;_</text>
      <rect x="10" y="76" width="9" height="14" fill="#22d3ee" opacity="0.9" />
    </>
  );
}

function SunsetCompile() {
  return (
    <>
      <defs>
        <linearGradient id="ta2-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c2d12" />
          <stop offset="0.35" stopColor="#ea580c" />
          <stop offset="0.7" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
        <clipPath id="ta2-sunclip"><circle cx="50" cy="56" r="24" /></clipPath>
      </defs>
      <rect width="100" height="100" fill="url(#ta2-sky)" />
      {/* sun with retro slice lines */}
      <circle cx="50" cy="56" r="24" fill="#fff7ed" />
      <g clipPath="url(#ta2-sunclip)" fill="#ea580c" opacity="0.55">
        <rect x="24" y="62" width="52" height="2.6" /><rect x="24" y="68" width="52" height="3.2" /><rect x="24" y="75" width="52" height="4" />
      </g>
      {/* clouds */}
      <g fill="#fff7ed" opacity="0.5">
        <rect x="8" y="18" width="26" height="4" rx="2" /><rect x="62" y="12" width="30" height="4" rx="2" /><rect x="70" y="26" width="20" height="3.4" rx="1.7" />
      </g>
      {/* ground + compile progress bars */}
      <rect x="0" y="84" width="100" height="16" fill="#3b0764" />
      <g fill="#fbbf24">
        <rect x="10" y="89" width="52" height="3.4" rx="1.7" opacity="0.95" />
        <rect x="10" y="95" width="30" height="3" rx="1.5" opacity="0.6" />
      </g>
    </>
  );
}

function DeployFriday() {
  return (
    <>
      <defs>
        <linearGradient id="ta3-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#022c22" />
          <stop offset="0.55" stopColor="#065f46" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ta3-bg)" />
      {/* stars / confetti dots */}
      <g fill="#a7f3d0">
        <circle cx="14" cy="16" r="1.4" opacity="0.8" /><circle cx="86" cy="10" r="1.2" opacity="0.7" />
        <circle cx="70" cy="26" r="1" opacity="0.5" /><circle cx="24" cy="36" r="1" opacity="0.55" />
        <rect x="88" y="38" width="3" height="3" rx="1" fill="#fbbf24" opacity="0.9" />
        <rect x="8" y="58" width="3" height="3" rx="1" fill="#f472b6" opacity="0.8" />
      </g>
      {/* rocket, angled up-right */}
      <g transform="rotate(24 48 46)">
        <path d="M48 12 C58 22 60 36 56 50 L40 50 C36 36 38 22 48 12 Z" fill="#f8fafc" />
        <circle cx="48" cy="30" r="6" fill="#0ea5e9" stroke="#94a3b8" strokeWidth="1.6" />
        <path d="M40 44 C33 50 31 58 32 63 L41 54 Z" fill="#f43f5e" />
        <path d="M56 44 C63 50 65 58 64 63 L55 54 Z" fill="#f43f5e" />
        <path d="M44 52 C45 60 46 66 48 72 C50 66 51 60 52 52 Z" fill="#f59e0b" />
        <path d="M46 54 C46.6 59 47.2 62 48 65 C48.8 62 49.4 59 50 54 Z" fill="#fde68a" />
      </g>
      {/* shipped check badge */}
      <circle cx="78" cy="80" r="13" fill="#22c55e" stroke="#ecfdf5" strokeWidth="2.4" />
      <path d="M71.5 80.5 L76 85 L85 74.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* launch smoke */}
      <g fill="#ecfdf5" opacity="0.5">
        <circle cx="22" cy="88" r="6" /><circle cx="33" cy="92" r="7.5" /><circle cx="14" cy="94" r="5" />
      </g>
    </>
  );
}

const ART = [MidnightDrive, VibeCoding, SunsetCompile, DeployFriday];

export default function TrackArt({ index = 0, className }) {
  const Art = ART[((index % ART.length) + ART.length) % ART.length];
  return (
    <span data-track-art={index} className={clsx("block overflow-hidden bg-neutral-800", className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="block w-full h-full" aria-hidden="true">
        <Art />
      </svg>
    </span>
  );
}
