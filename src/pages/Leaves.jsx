import React from "react";
import { Crud } from "./Crud.jsx";
import { Table } from "../components/DataTable.jsx";
import { Ring } from "../components/Widgets.jsx";
import { today, daysBetween } from "../utils/format.js";
import { usedDays, leaveDays } from "../utils/leave.js";
import { LeaveCalendar } from "../components/LeaveCalendar.jsx";
import { useFeedback } from "../components/Feedback.jsx";


export function LeaveRequests({ db, setDb, names, me }) {
  const fb = useFeedback();
  const setStatus = (r, Status) => {
    setDb({ ...db, "Leave requests": db["Leave requests"].map((x) => (x.id === r.id ? { ...x, Status } : x)) });
    Status === "Approved" ? fb.pop("approve", "Leave approved", r.Employee + "’s " + r["Leave type"] + " (" + r.Days + " day" + (r.Days > 1 ? "s" : "") + ") was approved.") : fb.pop("reject", "Leave rejected", r.Employee + "’s request was rejected.");
  };
  return (
    <div>
      <div className="box"><b>Requests from {me.Role === "HR" ? "all employees" : "your team"}</b><p>You can approve or reject pending requests. You can’t approve your own.</p></div>
      <Table title="Leave requests" cols={["Employee", "Leave type", "From", "To", "Days", "Reason", "Status"]}
        data={db["Leave requests"].filter((l) => names.includes(l.Employee)).sort((a, b) => b.From.localeCompare(a.From))}
        actions={(r) => r.Status === "Pending" && r.Employee !== me.Name && (<><button onClick={() => setStatus(r, "Approved")}>Approve</button> <button onClick={() => setStatus(r, "Rejected")}>Reject</button></>)} />
    </div>
  );
}

export function MyLeave({ db, setDb, me }) {
  const types = db["Leave types"];
  const [cal, setCal] = React.useState(false);
  const check = (r, _d, old) => {
    if (r.To < r.From) return "To date must be on or after the From date.";
    const t = types.find((x) => x.Name === r["Leave type"]);
    const same = old && old.Status !== "Rejected" && old["Leave type"] === r["Leave type"];
    const left = t ? t["Days per year"] - usedDays(db, me.Name, r["Leave type"]) + (same ? old.Days : 0) : 0;
    const need = leaveDays(r.From, r.To, db.Holidays);
    if (need === 0) return "Those dates are Sundays or holidays, so no leave is needed.";
    if (need > left) return "Only " + left + " days left for this leave type.";
  };
  return (
    <div>
      {cal && <LeaveCalendar db={db} setDb={setDb} me={me} onClose={() => setCal(false)} />}
      <div className="head"><button className="primary" onClick={() => setCal(true)}>🗓 Open calendar and apply</button></div>
      <div className="grid">
        {types.map((t) => <Ring key={t.id} label={t.Name} value={t["Days per year"] - usedDays(db, me.Name, t.Name)} total={t["Days per year"]} />)}
      </div>
      <Crud page="Leave requests" db={db} setDb={setDb} empOnly={[me.Name]} rows={db["Leave requests"].filter((l) => l.Employee === me.Name)}
        blank={{ Employee: me.Name, From: today, To: today }} extraCols={["Days", "Status"]} check={check}
        post={(r, _d, old) => ({ Days: leaveDays(r.From, r.To, db.Holidays), Status: old ? old.Status : "Pending" })} />
    </div>
  );
}
