import React, { useState, useEffect } from "react";
import { today } from "../utils/format.js";
import { useFeedback } from "./Feedback.jsx";

export function CountUp({ value }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (typeof value !== "number") return;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return setV(value);
    let id, s;
    const step = (t) => { s = s || t; const k = Math.min(1, (t - s) / 800); setV(Math.round(value * (1 - Math.pow(1 - k, 3)))); if (k < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return typeof value === "number" ? v : value;
}

export const Ring = ({ label, value, total, unit = "days left" }) => {
  const pct = total ? Math.max(0, Math.min(1, value / total)) : 0, r = 40, c = 2 * Math.PI * r;
  return (
    <div className="box ring">
      <svg viewBox="0 0 100 100" width="96" height="96" role="img" aria-label={label + " " + value + " of " + total}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--line)" strokeWidth="10" />
        <circle className="rc" style={{ "--c": c }} cx="50" cy="50" r={r} fill="none" stroke="url(#g)" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 50 50)" />
        <defs><linearGradient id="g"><stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#84cc16" /></linearGradient></defs>
        <text x="50" y="56" textAnchor="middle" style={{ fontSize: 22, fontWeight: 700, fill: "var(--ink)" }}>{value}</text>
      </svg>
      <div><b>{label}</b><br />{unit} of {total}</div>
    </div>
  );
};

export function Punch({ db, setDb, me }) {
  const fb = useFeedback();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const rec = db.Attendance.find((a) => a.Date === today && a.Employee === me.Name);
  const hm = () => new Date().toTimeString().slice(0, 5);
  const write = (r) => setDb({ ...db, Attendance: [...db.Attendance.filter((a) => a !== rec), r] });
  const inn = () => { write({ id: Date.now(), Date: today, Employee: me.Name, Status: "Present", In: hm(), Out: "" }); fb.pop("done", "Checked in", "Have a great day! You checked in at " + hm() + "."); };
  const out = () => { write({ ...rec, Out: hm() }); fb.pop("done", "Checked out", "Thank you for today. Worked " + worked + "."); };
  const worked = rec && rec.In && (() => { const [h, m] = rec.In.split(":").map(Number), e = rec.Out ? rec.Out.split(":").map(Number) : [now.getHours(), now.getMinutes()]; const t = e[0] * 60 + e[1] - h * 60 - m; return Math.floor(Math.max(0, t) / 60) + "h " + (Math.max(0, t) % 60) + "m"; })();
  return (
    <div className="punch">
      <div className="clock">{now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</div>
      {!rec || !rec.In ? <button className="go" onClick={inn}>Check in</button>
        : !rec.Out ? <><div>In at {rec.In} · {worked} so far</div><button className="go stop" onClick={out}>Check out</button></>
        : <div>Day done: {rec.In} to {rec.Out} ({worked})</div>}
    </div>
  );
}

export function Heatmap({ db, me }) {
  const days = Array.from({ length: 28 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 27 + i); return d.toLocaleDateString("en-CA"); });
  const color = { Present: "#12b5a5", "Half day": "#f7a928", Absent: "#ef5d6c", "On leave": "#5b4be1" };
  return (
    <div className="box"><h3>Attendance, last 28 days</h3>
      <div className="heat">
        {days.map((d) => { const a = db.Attendance.find((x) => x.Date === d && x.Employee === me.Name); return <span className="cell" key={d} style={{ animationDelay: days.indexOf(d) * 20 + "ms" }} title={d + ": " + (a ? a.Status : "No record")} style={{ background: a ? color[a.Status] : "var(--line)" }} />; })}
      </div>
      <small>{Object.entries(color).map(([k, c]) => <span key={k} style={{ color: c }}>● {k}  </span>)}</small>
    </div>
  );
}
