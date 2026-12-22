import React, { useState } from "react";
import { Pick } from "../components/SearchSelect.jsx";
import { Table } from "../components/DataTable.jsx";
import { payslipPdf } from "../utils/exports.js";
import { months, calcPay } from "../utils/payroll.js";
import { rs } from "../utils/format.js";
import { useFeedback } from "../components/Feedback.jsx";

export function Payroll({ db, setDb }) {
  const [m, setM] = useState(months()[0]);
  const [msg, setMsg] = useState("");
  const fb = useFeedback();
  const generate = () => {
    const emps = db.Employees.filter((e) => e.Status === "Active");
    setDb({ ...db, Payroll: [...db.Payroll.filter((p) => p.Month !== m), ...emps.map((e, i) => ({ id: Date.now() + i, ...calcPay(db.Attendance, e, m) }))] });
    setMsg("Payroll generated for " + m + ".");
    fb.pop("done", "Payroll generated", emps.length + " payslips are ready for " + m + ".");
  };
  const list = db.Payroll.filter((p) => p.Month === m);
  return (
    <div>
      <div className="box">
        <div className="form">
          <label>Month<Pick value={m} options={months()} onPick={(v) => { setM(v); setMsg(""); }} /></label>
          <div><button className="primary" onClick={generate}>{list.length ? "Regenerate" : "Generate"} payroll</button></div>
        </div>
        <p role="status">{msg}</p>
        <p>Employees: <b>{list.length}</b> | Gross: <b>{rs(list.reduce((a, p) => a + p.Gross, 0))}</b> | Net pay: <b>{rs(list.reduce((a, p) => a + p.Net, 0))}</b></p>
        <small>Sample formula: basic is 50% of gross, PF is 12% of basic, professional tax is Rs 200 above Rs 15,000, and loss of pay comes from absent and half days. Confirm the rules with your accountant before real use.</small>
      </div>
      <Table title={"Payroll " + m} cols={["Employee", "Gross", "LOP days", "Deduction", "PF", "PT", "Net"]} data={list}
        actions={(p) => <button onClick={() => payslipPdf(p, db.Employees.find((e) => e.Name === p.Employee))}>Payslip PDF</button>} />
    </div>
  );
}

export function MyPayslips({ db, me }) {
  const mine = db.Payroll.filter((p) => p.Employee === me.Name).sort((a, b) => b.Month.localeCompare(a.Month));
  return (
    <div>
      <div className="box"><b>{mine.length ? "Your payslips" : "No payslips yet. HR will generate them after month end."}</b></div>
      <Table title="My payslips" cols={["Month", "Gross", "LOP days", "PF", "PT", "Net"]} data={mine} actions={(p) => <button onClick={() => payslipPdf(p, me)}>Download PDF</button>} />
    </div>
  );
}
