"use client";
import { useState } from "react";

/* ================= Calculator (unchanged) ================= */
export function Calculator() {
  const [disp, setDisp] = useState("0"); const [acc, setAcc] = useState(null); const [op, setOp] = useState(null); const [fresh, setFresh] = useState(true);
  const num = (d) => { setDisp(fresh ? String(d) : disp === "0" ? String(d) : disp + d); setFresh(false); };
  const calc = (a, b, o) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : o === "÷" ? (b === 0 ? NaN : a / b) : b;
  const doOp = (o) => { const cur = parseFloat(disp); if (acc !== null && op && !fresh) { const r = calc(acc, cur, op); setAcc(r); setDisp(String(Math.round(r * 1e10) / 1e10)); } else setAcc(cur); setOp(o); setFresh(true); };
  const eq = () => { if (acc !== null && op) { const r = calc(acc, parseFloat(disp), op); setDisp(isNaN(r) ? "Error" : String(Math.round(r * 1e10) / 1e10)); setAcc(null); setOp(null); setFresh(true); } };
  const Btn = ({ c, fn, cls = "bg-neutral-700 text-white" }) => <button onClick={fn} className={`h-14 rounded-full text-lg font-medium active:brightness-125 ${cls}`}>{c}</button>;
  return (<div className="h-full bg-black text-white p-4 flex flex-col"><div className="flex-1 flex items-end justify-end text-5xl font-light px-2 pb-3 overflow-hidden">{disp}</div>
    <div className="grid grid-cols-4 gap-2">
      <Btn c="AC" fn={() => { setDisp("0"); setAcc(null); setOp(null); }} cls="bg-neutral-400 text-black" /><Btn c="+/−" fn={() => setDisp(String(-parseFloat(disp)))} cls="bg-neutral-400 text-black" /><Btn c="%" fn={() => setDisp(String(parseFloat(disp) / 100))} cls="bg-neutral-400 text-black" /><Btn c="÷" fn={() => doOp("÷")} cls="bg-orange-500 text-white" />
      {["7", "8", "9"].map((d) => <Btn key={d} c={d} fn={() => num(d)} />)}<Btn c="×" fn={() => doOp("×")} cls="bg-orange-500 text-white" />
      {["4", "5", "6"].map((d) => <Btn key={d} c={d} fn={() => num(d)} />)}<Btn c="−" fn={() => doOp("−")} cls="bg-orange-500 text-white" />
      {["1", "2", "3"].map((d) => <Btn key={d} c={d} fn={() => num(d)} />)}<Btn c="+" fn={() => doOp("+")} cls="bg-orange-500 text-white" />
      <button onClick={() => num(0)} className="col-span-2 h-14 rounded-full bg-neutral-700 text-lg font-medium text-left pl-6">0</button>
      <Btn c="." fn={() => { if (!disp.includes(".")) { setDisp(fresh ? "0." : disp + "."); setFresh(false); } }} /><Btn c="=" fn={eq} cls="bg-orange-500 text-white" />
    </div></div>);
}
