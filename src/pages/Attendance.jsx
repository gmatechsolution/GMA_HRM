import React, { useState } from "react";
import { Table } from "../components/DataTable.jsx";
import { STATUS } from "../data/mockData.js";
import { today } from "../utils/format.js";

export function Attendance({ db, setDb, names }) {
  const [date, setDate] = useState(today);
  const [q, setQ] = useState("");
  const emps = db.Employees.filter((e) => e.Status === "Active" && names.includes(e.Name));
  const onLeave = (n) => db["Leave requests"].some((l) => l.Employee === n && l.Status === "Approved" && l.From <= date && date <= l.To);
  const cur = (n) => db.Attendance.find((a) => a.Date === date && a.Employee === n);
  const write = (list) => {
    const names = list.map((x) => x.Employee);
    const rest = db.Attendance.filter((a) => a.Date !== date || !names.includes(a.Employee));
    setDb({ ...db, Attendance: [...rest, ...list.map((x, i) => ({ id: Date.now() + i, Date: date, ...x }))] });
  };
  const count = (s) => emps.filter((e) => (cur(e.Name) || {}).Status === s).length;
  return (
    <div>
      <div className="box">
        <div className="form">
          <label>Find employee<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" /></label>
          <label>Date<input type="date" max={today} value={date} onChange={(e) => e.target.value && e.target.value <= today && setDate(e.target.value)} /></label>
          <div>
            <button className="primary" onClick={() => write(emps.map((e) => ({ Employee: e.Name, Status: onLeave(e.Name) ? "On leave" : "Present" })))}>Mark all present</button>
          </div>
        </div>
        <p>{STATUS.map((s) => s + ": " + count(s)).join("  |  ")}  |  Not marked: {emps.length - STATUS.reduce((a, s) => a + count(s), 0)}</p>
        <div className="scroll">
          <table>
            <thead><tr><th>Employee</th><th>Department</th><th>Status</th></tr></thead>
            <tbody>
              {emps.filter((e) => (e.Name + e.Department).toLowerCase().includes(q.toLowerCase())).map((e) => (
                <tr key={e.id}>
                  <td>{e.Name}</td><td>{e.Department}</td>
                  <td>
                    {STATUS.map((s) => (
                      <button key={s} className={(cur(e.Name) || {}).Status === s ? "primary" : ""} onClick={() => write([{ Employee: e.Name, Status: s }])}>{s}</button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <h3>Attendance history</h3>
      <Table title="Attendance" cols={["Date", "Employee", "Status", "In", "Out"]} data={db.Attendance.filter((a) => names.includes(a.Employee)).sort((a, b) => b.Date.localeCompare(a.Date))} />
    </div>
  );
}
