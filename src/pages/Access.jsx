import React from "react";
import { ALL } from "../data/mockData.js";

export function AccessControl({ db, setDb }) {
  const roles = ["Manager", "Team Lead", "Employee"];
  const toggle = (r, s) => {
    const cur = db.Access[r] || [];
    setDb({ ...db, Access: { ...db.Access, [r]: cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s] } });
  };
  return (
    <div className="box scroll">
      <p>Choose which screens each role can open. HR always has full access. Team leads and managers see only their own team’s data, and employees see only their own.</p>
      <table>
        <thead><tr><th>Screen</th><th>HR</th>{roles.map((r) => <th key={r}>{r}</th>)}</tr></thead>
        <tbody>
          {ALL.map((s) => (
            <tr key={s}><td>{s}</td><td>✔</td>
              {roles.map((r) => (
                <td key={r}><input type="checkbox" aria-label={s + " for " + r} disabled={s === "Access control" || s === "Dashboard"} checked={s === "Dashboard" || (db.Access[r] || []).includes(s)} onChange={() => toggle(r, s)} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
