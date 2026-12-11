"use client";
import {
  Printer,
} from "lucide-react";
import { ME, SOCIALS, PROJECTS, SKILLS } from "@/constants/data";
import { useT, useLang } from "@/lib/i18n";

/* ================= Resume / Trash ================= */
export function Resume() {
  const t = useT();
  const lang = useLang();
  return (<div className="h-full overflow-auto bg-white text-neutral-800 p-8 text-sm print:p-2">
    <div className="flex justify-between items-start"><div><h1 className="text-2xl font-bold">{ME.name}</h1>
      <p className="text-blue-600 font-medium">{ME.title}</p><p className="italic opacity-70">“{ME.tagline}”</p></div>
      <button onClick={() => window.print()} className="no-print flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs"><Printer size={13} /> {t("resume.print")}</button></div>
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Experience</h3>
    <p><b>Freelance Web Developer</b> — Self-employed (2024—Present)<br />Building marketing sites, dashboards and web apps for local and remote clients.</p>
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Selected Projects</h3>
    {PROJECTS.map((p) => <p key={p.id} className="mb-1"><b>{p.name}</b> ({p.year}) — {lang === "id" ? p.descId : p.desc} <a className="text-blue-600 underline" href={p.url} target="_blank" rel="noreferrer">{p.host}</a></p>)}
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Skills</h3>
    {SKILLS.map((g) => <p key={g.group}><b>{g.group}:</b> {g.items.join(", ")}</p>)}
    <h3 className="font-bold mt-5 mb-1 border-b pb-1">Contact</h3>
    <p>{SOCIALS.map((s, i) => <span key={s.name}>{i > 0 && " · "}<a className="text-blue-600 underline" href={s.url} target="_blank" rel="noreferrer">{s.name}</a></span>)}</p></div>);
}
