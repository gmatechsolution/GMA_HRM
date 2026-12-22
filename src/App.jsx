import React, { useState, useEffect, useRef } from "react";
import { Pick } from "./components/SearchSelect.jsx";
import { Logo, Name } from "./components/Brand.jsx";
import { Tools } from "./components/TopBarTools.jsx";
import { Table } from "./components/DataTable.jsx";
import { Login } from "./pages/Login.jsx";
import { Crud } from "./pages/Crud.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { Attendance } from "./pages/Attendance.jsx";
import { MyAttendance } from "./pages/MyAttendance.jsx";
import { LeaveRequests, MyLeave } from "./pages/Leaves.jsx";
import { Payroll, MyPayslips } from "./pages/Payroll.jsx";
import { Recruitment } from "./pages/Recruitment.jsx";
import { Reports } from "./pages/Reports.jsx";
import { Announcements, OrgChart } from "./pages/Social.jsx";
import { AccessControl } from "./pages/Access.jsx";
import { groups, load, ALL } from "./data/mockData.js";
import { scopeOf } from "./utils/access.js";
import { today, screen } from "./utils/format.js";
import { LOGO } from "./assets/logo.js";
import { FeedbackProvider } from "./components/Feedback.jsx";

const empBlank = (d) => ({ Code: "GMA" + String(d.Employees.length + 1).padStart(3, "0"), Joining: today, Status: "Active", Role: "Employee" });
const empCheck = (r, d, old) => (d.Employees.some((x) => x.id !== (old && old.id) && x.Code === r.Code) ? "That employee code already exists." : d.Employees.some((x) => x.id !== (old && old.id) && r.Email && x.Email.toLowerCase() === r.Email.toLowerCase()) ? "That email is already used." : "");
const goalCheck = (r) => (r.Progress > 100 ? "Progress can’t be more than 100." : "");
export const allowed = (db, me, page) => me.Role === "HR" || page === "Dashboard" || (db.Access[me.Role] || []).includes(page);

export function Screen({ page, db, setDb, go, me }) {
  const names = scopeOf(db, me);
  if (!allowed(db, me, page)) return <div className="box"><b>You don’t have access to this screen.</b><p>Ask HR to change your role’s access.</p></div>;
  const p = { db, setDb, go, me, names };
  const own = me.Role === "Employee";
  const goalRows = db.Goals.filter((g) => names.includes(g.Employee));
  switch (page) {
    case "Dashboard": return <Dashboard {...p} />;
    case "Attendance": return <Attendance {...p} />;
    case "My attendance": return <MyAttendance {...p} />;
    case "Leave requests": return <LeaveRequests {...p} />;
    case "My leave": return <MyLeave {...p} />;
    case "My payslips": return <MyPayslips {...p} />;
    case "Payroll": return <Payroll {...p} />;
    case "Recruitment": return <Recruitment {...p} />;
    case "Reports": return <Reports {...p} />;
    case "Announcements": return <Announcements {...p} />;
    case "Org chart": return <OrgChart {...p} />;
    case "Access control": return <AccessControl {...p} />;
    case "My team": return <Table title="My team" cols={["Code", "Name", "Designation", "Role", "Email", "Today"]}
      data={db.Employees.filter((e) => names.includes(e.Name) && e.Name !== me.Name).map((e) => ({ ...e, Today: (db.Attendance.find((a) => a.Date === today && a.Employee === e.Name) || {}).Status || "Not marked" }))} />;
    case "Goals": return <Crud page="Goals" db={db} setDb={setDb} rows={goalRows} empOnly={own ? [me.Name] : names} blank={{ Employee: own ? me.Name : "", Due: today, Progress: 0 }} check={goalCheck} />;
    case "Employees": return <Crud page="Employees" db={db} setDb={setDb} blank={empBlank} check={empCheck} hideCols={["Password"]} />;
    case "Holidays": return me.Role === "HR" ? <Crud page="Holidays" db={db} setDb={setDb} blank={{ Date: today }} /> : <Table title="Holidays" cols={["Date", "Name"]} data={db.Holidays} />;
    default: return <Crud page={page} db={db} setDb={setDb} />;
  }
}

function Main({ user, onOut }) {
  const [page, setPage] = useState("Dashboard");
  const [db, setDb] = useState(load);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(true);
  const timer = useRef();
  const me = db.Employees.find((e) => e.Name === user);
  screen.cur = page;
  useEffect(() => { try { localStorage.setItem("gma-hrm-v3", JSON.stringify(db)); } catch (e) {} }, [db]);
  useEffect(() => { timer.current = setTimeout(() => setBusy(false), 700); return () => clearTimeout(timer.current); }, []);
  useEffect(() => { if (!me) onOut(); }, [me]);
  if (!me) return null;
  const go = (p) => { clearTimeout(timer.current); setBusy(true); timer.current = setTimeout(() => setBusy(false), 600); setPage(p); setOpen(false); scrollTo(0, 0); };
  const menu = Object.entries(groups).map(([g, l]) => [g, l.filter((x) => allowed(db, me, x))]).filter(([, l]) => l.length);
  const names = scopeOf(db, me);
  return (
    <div className="app">
      <nav className={open ? "open" : ""}>
        <div className="brand"><Logo /><Name /></div>
        {menu.map(([g, l]) => (
          <details key={g} open><summary>{g}</summary>
            {l.map((x) => <button key={x} className={x === page ? "on" : ""} onClick={() => go(x)}>{x}</button>)}
          </details>
        ))}
      </nav>
      <main>
        <header className="tnav">
          <button className="burger" onClick={() => setOpen(!open)}>☰ Menu</button>
          <div className="find"><Pick hint="Search screens" value="" options={menu.flatMap(([, l]) => l)} onPick={go} /></div>
          <Tools me={me} go={go} onOut={onOut} pending={db["Leave requests"].filter((l) => l.Status === "Pending" && names.includes(l.Employee) && l.Employee !== me.Name && me.Role !== "Employee")} />
        </header>
        <div className="head"><h1>{page}</h1></div>
        {busy ? <div className="loading" role="status" aria-label="Loading"><div className="spin"><img src={LOGO} alt="" /></div></div> : <div key={page} className="page-in"><Screen page={page} db={db} setDb={setDb} go={go} me={me} /></div>}
      </main>
    </div>
  );
}

export function Root() {
  const [user, setUser] = useState(() => { try { return sessionStorage.getItem("gma-hrm-user") || ""; } catch (e) { return ""; } });
  const set = (v) => { try { sessionStorage.setItem("gma-hrm-user", v); } catch (e) {} setUser(v); };
  return <FeedbackProvider>{user ? <Main user={user} onOut={() => set("")} /> : <Login users={load().Employees} onIn={set} />}</FeedbackProvider>;
}
