import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Pick } from "./SearchSelect.jsx";
import { useFeedback } from "./Feedback.jsx";
import { today, holidayIcon } from "../utils/format.js";
import { usedDays, leaveDays } from "../utils/leave.js";

const mark = { Approved: "✔", Pending: "⏳", Rejected: "✖" };

export function LeaveCalendar({ db, setDb, me, onClose }) {
  const fb = useFeedback();
  const [m, setM] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [type, setType] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, []);
  const y = m.getFullYear(), mo = m.getMonth(), dim = new Date(y, mo + 1, 0).getDate(), pad = new Date(y, mo, 1).getDay();
  const ds = (d) => y + "-" + String(mo + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  const isSun = (s) => new Date(s + "T00:00:00").getDay() === 0;
  const hol = Object.fromEntries(db.Holidays.map((h) => [h.Date, h.Name]));
  const mine = db["Leave requests"].filter((l) => l.Employee === me.Name);
  const leaveOn = (d) => mine.find((l) => l.From <= d && d <= l.To && l.Status !== "Rejected") || mine.find((l) => l.From <= d && d <= l.To);
  const end = to || from;
  const days = from ? leaveDays(from, end, db.Holidays) : 0;
  const types = db["Leave types"].map((t) => ({ ...t, left: t["Days per year"] - usedDays(db, me.Name, t.Name) }));
  const chosen = types.find((t) => t.Name === type);
  const pick = (s) => {
    if (s < today || isSun(s) || hol[s]) return;
    setMsg("");
    if (!from || to) { setFrom(s); setTo(""); } else if (s < from) setFrom(s); else setTo(s);
  };
  const send = () => {
    if (!from) return setMsg("Tap a start date on the calendar.");
    if (!type) return setMsg("Choose a leave type.");
    if (mine.some((l) => l.Status !== "Rejected" && l.From <= end && from <= l.To)) return setMsg("You already have leave on some of these dates.");
    if (days > chosen.left) return setMsg("Only " + chosen.left + " days left for " + type + ".");
    setSending(true);
    setTimeout(() => {
      setDb({ ...db, "Leave requests": [...db["Leave requests"], { id: Date.now(), Employee: me.Name, "Leave type": type, From: from, To: end, Reason: reason.trim(), Days: days, Status: "Pending" }] });
      fb.pop("sent", "Leave request sent", days + " working day" + (days > 1 ? "s" : "") + " of " + type + " sent for approval.");
      onClose();
    }, 1000);
  };
  const cells = [];
  for (let i = 0; i < pad; i++) cells.push(<span key={"p" + i} />);
  for (let d = 1; d <= dim; d++) {
    const s = ds(d), lv = leaveOn(s), h = hol[s], sun = isSun(s), past = s < today, sel = from && s >= from && s <= end && !sun && !h;
    cells.push(
      <button key={s} type="button" aria-disabled={past || sun || !!h} onClick={() => pick(s)}
        title={sun ? "Sunday is a weekly holiday" : (h ? h + ". " : "") + (lv ? lv["Leave type"] + " (" + lv.Status + ")" : "")}
        className={"day" + (s === today ? " tod" : "") + (sel ? " sel" : "") + (past ? " past" : "") + (h ? " hol" : "") + (sun ? " sun" : "") + (lv ? " lv-" + lv.Status : "")}>
        <i>{d}</i><em>{h ? holidayIcon(h) : lv ? mark[lv.Status] : ""}</em>
      </button>,
    );
  }
  const monthPrefix = ds(1).slice(0, 7);
  const hols = db.Holidays.filter((h) => h.Date.startsWith(monthPrefix));
  const node = (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal wide" role="dialog" aria-modal="true" aria-label="Apply leave" onClick={(e) => e.stopPropagation()}>
        {sending && <span className="plane" aria-hidden="true">✈️</span>}
        <div className="cal-head">
          <button type="button" aria-label="Previous month" onClick={() => setM(new Date(y, mo - 1, 1))}>‹</button>
          <b>{m.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</b>
          <button type="button" aria-label="Next month" onClick={() => setM(new Date(y, mo + 1, 1))}>›</button>
          <button type="button" aria-label="Close" onClick={onClose}>✕</button>
        </div>
        <div className="mbody">
          <div>
            <div className="cal">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => <span className="wd" key={w}>{w}</span>)}
              {cells}
            </div>
            <small className="legend">Sunday is a weekly off · 🎄 Holiday · ✔ Approved · ⏳ Pending · ✖ Rejected</small>
          </div>
          <div className="side">
            <h4>Your leave balance</h4>
            <div className="bal">
              {types.map((t) => (
                <div key={t.id}><span>{t.Name}</span><b>{t.left} of {t["Days per year"]} left</b>
                  <div className="track"><i style={{ width: (t.left / t["Days per year"]) * 100 + "%" }} /></div></div>
              ))}
            </div>
            {hols.length > 0 && <div className="mrow">{hols.map((h) => <span className="chip" key={h.id}>{holidayIcon(h.Name)} {h.Name} · {h.Date.slice(8)}</span>)}</div>}
            <div className="mrow">
              {mine.slice(-3).reverse().map((l) => <span className={"chip lv-" + l.Status} key={l.id}>{mark[l.Status]} {l["Leave type"]} · {l.From.slice(5)} to {l.To.slice(5)}</span>)}
            </div>
            <div className="form one">
              <b>{from ? (end !== from ? from + " to " + end : from) + " · " + days + " working day" + (days === 1 ? "" : "s") : "Select your dates"}</b>
              <label>Leave type<Pick value={type} options={types.map((t) => t.Name)} onPick={setType} /></label>
              {chosen && from && <small>{chosen.left - days >= 0 ? "After this request you will have " + (chosen.left - days) + " day(s) left." : "Not enough leave left."}</small>}
              <label>Reason (optional)<input value={reason} onChange={(e) => setReason(e.target.value)} /></label>
              <div><button className="primary" disabled={sending} onClick={send}>{sending ? "Sending…" : "Send request"}</button></div>
            </div>
            <p role="alert" className="bad">{msg}</p>
          </div>
        </div>
      </div>
    </div>
  );
  return typeof document === "undefined" ? node : createPortal(node, document.body);
}
