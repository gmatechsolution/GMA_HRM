import { Pie, Line, Bars } from "../components/Charts.jsx";
import { Table } from "../components/DataTable.jsx";
import { Punch, Heatmap, Ring, CountUp } from "../components/Widgets.jsx";
import { usedDays } from "../utils/leave.js";
import { LeaveCalendar } from "../components/LeaveCalendar.jsx";
import { useFeedback } from "../components/Feedback.jsx";
import React, { useState } from "react";
import { COL, today, rs, addDays } from "../utils/format.js";
import { roleColor, descendants } from "../utils/access.js";

const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const List = ({ title, items, empty }) => (
  <div className="box"><h3>{title}</h3>{items.length ? items.map((x, i) => <div className="row2" key={i}><span>{x[0]}</span><small>{x[1]}</small></div>) : <small>{empty}</small>}</div>
);

export function Dashboard({ db, setDb, go, me, names }) {
  const fb = useFeedback();
  const [cal, setCal] = useState(false);
  const role = me.Role, mine = role === "Employee";
  const setStatus = (r, Status) => {
    setDb({ ...db, "Leave requests": db["Leave requests"].map((x) => (x.id === r.id ? { ...x, Status } : x)) });
    Status === "Approved" ? fb.pop("approve", "Leave approved", r.Employee + "’s " + r["Leave type"] + " (" + r.Days + " day" + (r.Days > 1 ? "s" : "") + ") was approved.") : fb.pop("reject", "Leave rejected", r.Employee + "’s request was rejected.");
  };
  const direct = db.Employees.filter((e) => e["Reports to"] === me.Name);
  const scoped = db.Employees.filter((e) => names.includes(e.Name) && e.Status === "Active");
  const att = db.Attendance.filter((a) => names.includes(a.Employee));
  const dayAtt = att.filter((a) => a.Date === today);
  const present = dayAtt.filter((a) => a.Status === "Present" || a.Status === "Half day").length;
  const reqs = db["Leave requests"].filter((l) => names.includes(l.Employee));
  const pending = reqs.filter((l) => l.Status === "Pending" && l.Employee !== me.Name);
  const outToday = db["Leave requests"].filter((l) => l.Status === "Approved" && l.From <= today && today <= l.To);
  const goals = db.Goals.filter((g) => names.includes(g.Employee));
  const avgGoal = goals.length ? Math.round(goals.reduce((a, g) => a + g.Progress, 0) / goals.length) : 0;
  const open = db.Candidates.filter((c) => c.Stage !== "Hired" && c.Stage !== "Rejected").length;
  const latest = db.Payroll.filter((p) => p.Employee === me.Name).sort((a, b) => b.Month.localeCompare(a.Month))[0];
  const left = db["Leave types"].reduce((a, t) => a + t["Days per year"] - usedDays(db, me.Name, t.Name), 0);
  const monthPresent = db.Attendance.filter((a) => a.Employee === me.Name && a.Date.startsWith(today.slice(0, 7)) && a.Status !== "Absent").length;
  const dates = [...new Set(att.map((a) => a.Date))].sort().slice(-7);
  const mmdd = (d) => d.slice(5, 7);
  const bdays = db.Employees.filter((e) => e.DOB && mmdd(e.DOB) === today.slice(5, 7)).sort((a, b) => a.DOB.slice(8).localeCompare(b.DOB.slice(8))).map((e) => [e.Name, e.DOB.slice(8) + " " + new Date(e.DOB + "T00:00:00").toLocaleDateString("en-IN", { month: "short" })]);
  const annis = db.Employees.filter((e) => mmdd(e.Joining) === today.slice(5, 7) && e.Joining.slice(0, 4) < today.slice(0, 4)).map((e) => [e.Name, today.slice(0, 4) - e.Joining.slice(0, 4) + " yr"]);
  const kpis = role === "HR"
    ? [["👥", "Employees", scoped.length], ["✔", "Present today", dayAtt.length ? present : "Not marked"], ["🌴", "On leave today", outToday.length], ["⏳", "Pending approvals", pending.length], ["🎯", "Open positions", open], ["🆕", "Joined (90 days)", scoped.filter((e) => e.Joining >= addDays(today, -90)).length]]
    : mine
    ? [["🌴", "Leave days left", left], ["✔", "Days present (month)", monthPresent], ["🎯", "Goal progress", avgGoal + "%"], ["₹", "Last net pay", latest ? rs(latest.Net) : "-"]]
    : [["👥", "Team size", scoped.length - 1], ["✔", "Present today", dayAtt.length ? present : "Not marked"], ["⏳", "Pending approvals", pending.length], ["🎯", "Team goals", avgGoal + "%"]];
  const ic = [COL[1], COL[0], COL[2], COL[3], COL[4], COL[1]];
  const hour = new Date().getHours();
  return (
    <div>
      {cal && <LeaveCalendar db={db} setDb={setDb} me={me} onClose={() => setCal(false)} />}
      <div className="hero2">
        <div><small>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</small>
          <h2>{hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}, {me.Name.split(" ")[0]}</h2>
          <span className="badge" style={{ background: roleColor[role] }}>{role}</span> <span>{me.Designation}, {me.Department}</span><br /><button className="go cta" onClick={() => setCal(true)}>🗓 Apply leave</button></div>
        <Punch db={db} setDb={setDb} me={me} />
      </div>
      <div className="kpis">
        {kpis.map(([i, a, b], k) => (<div className="box" key={a}><span className="ico" style={{ background: ic[k] }} aria-hidden="true">{i}</span><span>{a}</span><b><CountUp value={b} /></b></div>))}
      </div>
      {mine && <div className="grid"><Heatmap db={db} me={me} /><div className="box"><h3>Your goals</h3>{goals.map((g) => <div className="bars" key={g.id}><span style={{ width: 150 }}>{g.Goal}</span><i style={{ width: g.Progress * 0.5 + "%" }} /> {g.Progress}%</div>)}</div></div>}
      {mine && <div className="grid">{db["Leave types"].map((t) => <Ring key={t.id} label={t.Name} value={t["Days per year"] - usedDays(db, me.Name, t.Name)} total={t["Days per year"]} />)}</div>}
      {role === "HR" && <div className="grid"><Pie title="Employees by department" data={db.Departments.map((d) => [d.Name, scoped.filter((e) => e.Department === d.Name).length]).filter((x) => x[1])} /><Line title="Present per day (last 7 days)" data={dates.map((d) => [d, att.filter((a) => a.Date === d && a.Status === "Present").length])} /></div>}
      {!mine && role !== "HR" && <div className="grid"><Line title="Team present per day" data={dates.map((d) => [d, att.filter((a) => a.Date === d && a.Status === "Present").length])} /><Bars title="Team goal progress" data={direct.map((e) => { const g = db.Goals.filter((x) => descendants(db, e.Name).includes(x.Employee)); return [e.Name.split(" ")[0], g.length ? Math.round(g.reduce((a, x) => a + x.Progress, 0) / g.length) : 0]; })} /></div>}
      {!mine && (
        <><h3>Waiting for your approval</h3>
          <Table title="Pending approvals" cols={["Employee", "Leave type", "From", "To", "Days"]} data={pending}
            actions={(r) => (<><button onClick={() => setStatus(r, "Approved")}>Approve</button> <button onClick={() => setStatus(r, "Rejected")}>Reject</button></>)} /></>
      )}
      <div className="grid">
        <List title="🎂 Birthdays this month" items={bdays} empty="No birthdays this month." />
        <List title="🏅 Work anniversaries" items={annis} empty="None this month." />
        <List title="🌴 Who is out today" items={outToday.map((l) => [l.Employee, l["Leave type"]])} empty="Everyone is in." />
        <List title="📅 Upcoming holidays" items={db.Holidays.filter((h) => h.Date >= today).sort((a, b) => a.Date.localeCompare(b.Date)).slice(0, 4).map((h) => [h.Name, fmt(h.Date)])} empty="None." />
        <List title="📢 Latest announcements" items={db.Posts.filter((p) => p.Type === "Announcement").slice(0, 3).map((p) => [p.Title, fmt(p.Date)])} empty="None." />
      </div>
    </div>
  );
}
