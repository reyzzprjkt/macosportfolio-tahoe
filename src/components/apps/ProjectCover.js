"use client";
/* Code-drawn project covers (inline SVG silhouettes) — no binary images,
   so the GitHub connector push stays text-only. `cover` comes from
   PROJECTS in constants/data.js: "x" = X-profile portfolio silhouette,
   "windows" = Windows 11 desktop silhouette. Fills its parent box. */
export default function ProjectCover({ project, className = "" }) {
  if (project.cover === "windows") {
    return (
      <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${project.name} cover`}>
        <defs>
          <linearGradient id="winbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#38bdf8" /><stop offset="0.55" stopColor="#2563eb" /><stop offset="1" stopColor="#1e3a8a" />
          </linearGradient>
          <radialGradient id="winbloom" cx="0.72" cy="0.38" r="0.55">
            <stop offset="0" stopColor="#bae6fd" stopOpacity="0.95" /><stop offset="0.6" stopColor="#60a5fa" stopOpacity="0.55" /><stop offset="1" stopColor="#2563eb" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="225" fill="url(#winbg)" />
        <rect width="400" height="225" fill="url(#winbloom)" />
        {/* desktop icons */}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity="0.9">
            <rect x="18" y={16 + i * 44} width="22" height="22" rx="5" fill="#ffffff" opacity="0.85" />
            <rect x="14" y={42 + i * 44} width="30" height="5" rx="2.5" fill="#ffffff" opacity="0.65" />
          </g>
        ))}
        {/* open window */}
        <g>
          <rect x="118" y="34" width="212" height="140" rx="10" fill="#f8fafc" opacity="0.96" />
          <rect x="118" y="34" width="212" height="26" rx="10" fill="#e2e8f0" />
          <circle cx="134" cy="47" r="4" fill="#94a3b8" /><rect x="146" y="43" width="70" height="8" rx="4" fill="#94a3b8" opacity="0.7" />
          <text x="310" y="52" fontSize="13" fill="#64748b" textAnchor="middle">— □ ✕</text>
          <rect x="132" y="72" width="84" height="88" rx="6" fill="#dbeafe" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x="142" y={84 + i * 18} width="64" height="8" rx="4" fill="#93c5fd" opacity={i ? 0.55 : 0.95} />)}
          <rect x="230" y="72" width="86" height="40" rx="6" fill="#eff6ff" />
          <rect x="230" y="120" width="86" height="40" rx="6" fill="#eff6ff" />
          <rect x="240" y="82" width="52" height="8" rx="4" fill="#60a5fa" /><rect x="240" y="96" width="66" height="6" rx="3" fill="#bfdbfe" />
          <rect x="240" y="130" width="44" height="8" rx="4" fill="#60a5fa" /><rect x="240" y="144" width="60" height="6" rx="3" fill="#bfdbfe" />
        </g>
        {/* taskbar */}
        <rect x="0" y="196" width="400" height="29" fill="#0f172a" opacity="0.55" />
        <g transform="translate(158 201)">
          <rect width="8" height="8" fill="#38bdf8" /><rect x="10" width="8" height="8" fill="#38bdf8" />
          <rect y="10" width="8" height="8" fill="#38bdf8" /><rect x="10" y="10" width="8" height="8" fill="#38bdf8" />
        </g>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={188 + i * 26} y="202" width="18" height="18" rx="5" fill="#ffffff" opacity={0.45 + i * 0.12} />)}
        <rect x="336" y="206" width="48" height="8" rx="4" fill="#ffffff" opacity="0.6" />
      </svg>
    );
  }
  /* X-profile silhouette: banner, overlapping avatar, name/bio lines, tabs, posts */
  return (
    <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${project.name} cover`}>
      <rect width="400" height="225" fill="#000000" />
      <rect x="70" y="0" width="260" height="225" fill="#ffffff" />
      <rect x="70" y="0" width="260" height="62" fill="#262626" />
      {/* banner doodle strokes */}
      <path d="M86 48 q22 -30 44 -8 t44 -14 t44 6 t44 -18 t44 10" fill="none" stroke="#737373" strokeWidth="3" strokeLinecap="round" />
      <path d="M86 58 l4 -14 l12 9 M122 58 l-4 -14 l-12 9" fill="#f97316" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="104" cy="74" r="24" fill="#f97316" stroke="#ffffff" strokeWidth="4" />
      <circle cx="97" cy="69" r="3.2" fill="#111111" /><circle cx="111" cy="69" r="3.2" fill="#111111" />
      <path d="M96 80 q8 6 16 0" fill="none" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="266" y="68" width="52" height="20" rx="10" fill="#111111" />
      <rect x="84" y="108" width="86" height="11" rx="5.5" fill="#111111" />
      <rect x="84" y="124" width="58" height="8" rx="4" fill="#a3a3a3" />
      <rect x="84" y="140" width="196" height="8" rx="4" fill="#d4d4d4" />
      <rect x="84" y="152" width="150" height="8" rx="4" fill="#d4d4d4" />
      {/* tabs */}
      <rect x="70" y="170" width="260" height="1.6" fill="#e5e5e5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={92 + i * 62} y="178" width="34" height="8" rx="4" fill={i === 0 ? "#111111" : "#a3a3a3"} />
          {i === 0 && <rect x="92" y="190" width="34" height="3.4" rx="1.7" fill="#111111" />}
        </g>
      ))}
      {/* pinned post */}
      <circle cx="94" cy="208" r="9" fill="#f97316" />
      <rect x="110" y="201" width="120" height="7" rx="3.5" fill="#d4d4d4" />
      <rect x="110" y="212" width="170" height="7" rx="3.5" fill="#e5e5e5" />
    </svg>
  );
}
