import React, { useState } from "react";
import { Pick } from "../components/SearchSelect.jsx";
import { Table } from "../components/DataTable.jsx";
import { Pie, Bars } from "../components/Charts.jsx";
import { months } from "../utils/payroll.js";
import { STATUS } from "../data/mockData.js";

const LIST = ["Employee directory", "Department headcount", "Attendance summary", "Leave summary", "Payroll summary"];

export function Reports({ db: full, names }) {
  const db = { ...full, Employees: full.Employees.filter((e) => names.includes(e.Name)), Attendance: full.Attendance.filter((a) => names.includes(a.Employee)), "Leave requests": full["Leave requests"].filter((l) => names.includes(l.Employee)), Payroll: full.Payroll.filter((p) => names.includes(p.Employee)) };
  const [r, setR] = useState(LIST[0]);
  const [m, setM] = useState(months()[0]);
  const act = db.Employees.filter((e) => e.Status === "Active");
  const idx = (a) => a.map((x, i) => ({ id: i, ...x }));
  const depts = db.Departments.map((d) => ({ Department: d.Name, Employees: act.filter((e) => e.Department === d.Name).length, "Monthly salary": act.filter((e) => e.Department === d.Name).reduce((a, e) => a + e.Salary, 0) }));
  const rep = {
    "Employee directory": [["Code", "Name", "Department", "Designation", "Joining", "Salary", "Status"], db.Employees],
    "Department headcount": [["Department", "Employees", "Monthly salary"], idx(depts)],
    "Attendance summary": [["Employee", ...STATUS], idx(act.map((e) => ({ Employee: e.Name, ...Object.fromEntries(STATUS.map((s) => [s, db.Attendance.filter((a) => a.Employee === e.Name && a.Date.startsWith(m) && a.Status === s).length])) })))],
    "Leave summary": [["Employee", ...db["Leave types"].map((t) => t.Name)], idx(act.map((e) => ({ Employee: e.Name, ...Object.fromEntries(db["Leave types"].map((t) => [t.Name, db["Leave requests"].filter((l) => l.Employee === e.Name && l["Leave type"] === t.Name && l.Status === "Approved").reduce((a, l) => a + l.Days, 0)])) })))],
    "Payroll summary": [["Employee", "Gross", "LOP days", "Deduction", "PF", "PT", "Net"], db.Payroll.filter((p) => p.Month === m)],
  }[r];
  const monthly = r === "Attendance summary" || r === "Payroll summary";
  return (
    <div>
      <div className="box"><div className="form">
        <label>Report<Pick value={r} options={LIST} onPick={setR} /></label>
        {monthly && <label>Month<Pick value={m} options={months()} onPick={setM} /></label>}
      </div></div>
      {r === "Department headcount" && (
        <div className="grid"><Pie title="Employees by department" data={depts.map((d) => [d.Department, d.Employees])} /><Bars title="Salary cost by department" data={depts.map((d) => [d.Department, d["Monthly salary"]])} /></div>
      )}
      <Table title={r + (monthly ? " " + m : "")} cols={rep[0]} data={rep[1]} />
    </div>
  );
}
