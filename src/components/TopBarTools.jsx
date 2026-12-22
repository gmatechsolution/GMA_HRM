import React, { useState } from "react";
import { Logo, Name } from "./Brand.jsx";

export function Tools({ pending, onOut, go, me }) {
  const [open, setOpen] = useState("");
  const [dark, setDark] = useState(() => matchMedia("(prefers-color-scheme:dark)").matches);
  const theme = () => { document.documentElement.dataset.theme = dark ? "light" : "dark"; setDark(!dark); };
  const flip = (x) => setOpen(open === x ? "" : x);
  return (
    <>
      <button onClick={theme} aria-label={dark ? "Use light theme" : "Use dark theme"}>{dark ? "☀️" : "🌙"}</button>
      <div className="pop">
        <button className={pending.length ? "shake" : ""} aria-label={"Notifications, " + pending.length} aria-expanded={open === "n"} onClick={() => flip("n")}>🔔 <b className="bad">{pending.length}</b></button>
        {open === "n" && (
          <div className="panel"><b>Leave approvals</b>
            {pending.map((l) => <p key={l.id}>{l.Employee}: {l["Leave type"]}, {l.Days} day(s)</p>)}
            {!pending.length && <p>No pending requests.</p>}
            <button onClick={() => { setOpen(""); go("Leave requests"); }}>Open leave requests</button>
          </div>
        )}
      </div>
      <div className="pop">
        <button className="user" aria-expanded={open === "u"} onClick={() => flip("u")}><Logo size={26} />{me.Name.split(" ")[0]} ▾</button>
        {open === "u" && (
          <div className="panel"><b><Name /></b><p>{me.Name}<br /><small>{me.Role} · {me.Email}</small></p>
            <button onClick={onOut}>Sign out</button>{" "}
            <button onClick={() => { try { localStorage.removeItem("gma-hrm-v3"); } catch (e) {} location.reload(); }}>Reset demo data</button>
          </div>
        )}
      </div>
    </>
  );
}
