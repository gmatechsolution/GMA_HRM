import React from "react";
import { Punch, Heatmap } from "../components/Widgets.jsx";
import { Table } from "../components/DataTable.jsx";

export function MyAttendance({ db, setDb, me }) {
  return (
    <div>
      <div className="hero2"><div><h2>Your attendance</h2><small>Check in when you start and check out when you finish.</small></div><Punch db={db} setDb={setDb} me={me} /></div>
      <Heatmap db={db} me={me} />
      <Table title="My attendance" cols={["Date", "Status", "In", "Out"]} data={db.Attendance.filter((a) => a.Employee === me.Name).sort((a, b) => b.Date.localeCompare(a.Date))} />
    </div>
  );
}
